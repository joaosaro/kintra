-- Fix "Stop managing" for organization owners and let owners ask curators to
-- remove an organization they manage.
--
-- relinquish_organization_ownership clears owner_user_id while auth.uid() is
-- still the owner, so private.protect_owner_managed_fields rejected the update
-- unless kintrae.ownership_operation was set. Nothing set it, so ordinary owners
-- could never stop managing an organization.

CREATE OR REPLACE FUNCTION "public"."relinquish_organization_ownership"("org_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  current_owner uuid;
begin
  current_owner := (select auth.uid());

  if current_owner is null then
    raise exception 'Authentication required';
  end if;

  perform set_config('kintrae.ownership_operation', 'true', true);

  update public.spaces
  set owner_user_id = null
  where id = org_id
    and owner_user_id = current_owner;

  if not found then
    update public.initiatives
    set owner_user_id = null
    where id = org_id
      and owner_user_id = current_owner;
  end if;

  if not found then
    raise exception 'Entry not found or not owned by current user';
  end if;

  perform set_config('kintrae.ownership_operation', '', true);

  return;
end;
$$;


-- Owner removal requests. organization_id is not a foreign key because it can
-- point at either spaces or initiatives and must outlive the deleted record.
-- organization_name keeps a readable audit trail after deletion.

CREATE TABLE IF NOT EXISTS "public"."organization_removal_requests" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "organization_id" "uuid" NOT NULL,
    "organization_type" "text" NOT NULL,
    "organization_name" "text" NOT NULL,
    "organization_slug" "text" NOT NULL,
    "requester_user_id" "uuid",
    "reason" "text" NOT NULL,
    "status" "text" DEFAULT 'pending'::"text" NOT NULL,
    "review_note" "text",
    "reviewed_by_user_id" "uuid",
    "reviewed_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "organization_removal_requests_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "organization_removal_requests_type_check" CHECK (("organization_type" = ANY (ARRAY['space'::"text", 'initiative'::"text"]))),
    CONSTRAINT "organization_removal_requests_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'approved'::"text", 'rejected'::"text"]))),
    CONSTRAINT "organization_removal_requests_reason_check" CHECK ((("char_length"("btrim"("reason")) >= 1) AND ("char_length"("reason") <= 2000))),
    CONSTRAINT "organization_removal_requests_review_note_check" CHECK ((("review_note" IS NULL) OR ("char_length"("review_note") <= 2000))),
    CONSTRAINT "organization_removal_requests_requester_user_id_fkey" FOREIGN KEY ("requester_user_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL,
    CONSTRAINT "organization_removal_requests_reviewed_by_user_id_fkey" FOREIGN KEY ("reviewed_by_user_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL
);


ALTER TABLE "public"."organization_removal_requests" OWNER TO "postgres";


CREATE UNIQUE INDEX "organization_removal_requests_one_pending_idx" ON "public"."organization_removal_requests" USING "btree" ("organization_id") WHERE ("status" = 'pending'::"text");

CREATE INDEX "organization_removal_requests_requester_idx" ON "public"."organization_removal_requests" USING "btree" ("requester_user_id");

CREATE INDEX "organization_removal_requests_reviewed_by_idx" ON "public"."organization_removal_requests" USING "btree" ("reviewed_by_user_id");


CREATE OR REPLACE TRIGGER "organization_removal_requests_set_updated_at" BEFORE UPDATE ON "public"."organization_removal_requests" FOR EACH ROW EXECUTE FUNCTION "private"."set_updated_at"();


ALTER TABLE "public"."organization_removal_requests" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "organization_removal_requests_select_own_or_curator" ON "public"."organization_removal_requests" FOR SELECT TO "authenticated" USING ((("requester_user_id" = ( SELECT "auth"."uid"() AS "uid")) OR ( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role")));


REVOKE ALL ON TABLE "public"."organization_removal_requests" FROM "anon", "authenticated";
GRANT SELECT ON TABLE "public"."organization_removal_requests" TO "authenticated";
GRANT ALL ON TABLE "public"."organization_removal_requests" TO "service_role";


CREATE OR REPLACE FUNCTION "public"."request_organization_removal"("org_id" "uuid", "removal_reason" "text") RETURNS "public"."organization_removal_requests"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  current_user_id uuid;
  entry_type text;
  entry_name text;
  entry_slug text;
  result public.organization_removal_requests;
begin
  current_user_id := (select auth.uid());

  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  select 'space', name, slug into entry_type, entry_name, entry_slug
  from public.spaces
  where id = org_id
    and owner_user_id = current_user_id
    and status = 'approved';

  if not found then
    select 'initiative', name, slug into entry_type, entry_name, entry_slug
    from public.initiatives
    where id = org_id
      and owner_user_id = current_user_id
      and status = 'approved';
  end if;

  if not found then
    raise exception 'Entry not found or not owned by current user';
  end if;

  insert into public.organization_removal_requests (
    organization_id,
    organization_type,
    organization_name,
    organization_slug,
    requester_user_id,
    reason
  )
  values (
    org_id,
    entry_type,
    entry_name,
    entry_slug,
    current_user_id,
    btrim(removal_reason)
  )
  returning * into result;

  return result;
end;
$$;


ALTER FUNCTION "public"."request_organization_removal"("org_id" "uuid", "removal_reason" "text") OWNER TO "postgres";

REVOKE ALL ON FUNCTION "public"."request_organization_removal"("org_id" "uuid", "removal_reason" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."request_organization_removal"("org_id" "uuid", "removal_reason" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."request_organization_removal"("org_id" "uuid", "removal_reason" "text") TO "service_role";


-- Curators approve or reject a pending request. Approval deletes the
-- organization; claims, affiliations, photos, and saves cascade. It returns the
-- storage object paths that belonged to the organization so the server can
-- remove the files, which SQL cannot do safely.

CREATE OR REPLACE FUNCTION "public"."review_organization_removal_request"("request_id" "uuid", "decision" "text", "reviewer_note" "text") RETURNS "text"[]
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  removal_request public.organization_removal_requests;
  object_paths text[] := array[]::text[];
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  if decision not in ('approved', 'rejected') then
    raise exception 'Invalid decision';
  end if;

  select * into removal_request
  from public.organization_removal_requests
  where id = request_id
    and status = 'pending'
  for update;

  if not found then
    raise exception 'Request not found or already reviewed';
  end if;

  if decision = 'approved' then
    if removal_request.organization_type = 'space' then
      select coalesce(array_agg(object_path), array[]::text[]) into object_paths
      from public.spaces_photos
      where space_id = removal_request.organization_id;

      select object_paths || coalesce(array_agg(logo_object_path), array[]::text[]) into object_paths
      from public.spaces
      where id = removal_request.organization_id
        and logo_object_path is not null;

      delete from public.spaces where id = removal_request.organization_id;
    else
      select coalesce(array_agg(object_path), array[]::text[]) into object_paths
      from public.initiatives_photos
      where initiative_id = removal_request.organization_id;

      select object_paths || coalesce(array_agg(logo_object_path), array[]::text[]) into object_paths
      from public.initiatives
      where id = removal_request.organization_id
        and logo_object_path is not null;

      delete from public.initiatives where id = removal_request.organization_id;
    end if;
  end if;

  update public.organization_removal_requests
  set
    status = decision,
    review_note = nullif(btrim(reviewer_note), ''),
    reviewed_by_user_id = (select auth.uid()),
    reviewed_at = now()
  where id = request_id;

  return object_paths;
end;
$$;


ALTER FUNCTION "public"."review_organization_removal_request"("request_id" "uuid", "decision" "text", "reviewer_note" "text") OWNER TO "postgres";

REVOKE ALL ON FUNCTION "public"."review_organization_removal_request"("request_id" "uuid", "decision" "text", "reviewer_note" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."review_organization_removal_request"("request_id" "uuid", "decision" "text", "reviewer_note" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."review_organization_removal_request"("request_id" "uuid", "decision" "text", "reviewer_note" "text") TO "service_role";
