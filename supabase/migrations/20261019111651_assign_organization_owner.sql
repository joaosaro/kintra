-- Let curators and admins make an existing user the owner of an organization
-- that has none.
--
-- Ownership could only start from a claim the user filed themselves, so a
-- curator who already knew the right representative had no way to hand them an
-- unowned profile. assign_organization_owner sets owner_user_id on an approved
-- organization without an owner, closes that user's open claims on it as
-- approved, and records the assignment with its reason in
-- organization_owner_assignments. Replacing an existing owner still goes through
-- a claim or challenge.

CREATE TABLE IF NOT EXISTS "public"."organization_owner_assignments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "organization_id" "uuid" NOT NULL,
    "entry_type" "text" NOT NULL,
    "new_owner_user_id" "uuid",
    "changed_by_user_id" "uuid",
    "reason" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "organization_owner_assignments_entry_type_check" CHECK (("entry_type" = ANY (ARRAY['space'::"text", 'initiative'::"text"]))),
    CONSTRAINT "organization_owner_assignments_reason_check" CHECK (("length"("btrim"("reason")) > 0))
);

ALTER TABLE "public"."organization_owner_assignments" OWNER TO "postgres";

COMMENT ON TABLE "public"."organization_owner_assignments" IS 'Audit trail for owners assigned directly by curators to organizations without one.';

ALTER TABLE ONLY "public"."organization_owner_assignments"
    ADD CONSTRAINT "organization_owner_assignments_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."organization_owner_assignments"
    ADD CONSTRAINT "organization_owner_assignments_new_owner_user_id_fkey" FOREIGN KEY ("new_owner_user_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL;

ALTER TABLE ONLY "public"."organization_owner_assignments"
    ADD CONSTRAINT "organization_owner_assignments_changed_by_user_id_fkey" FOREIGN KEY ("changed_by_user_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL;

CREATE INDEX "organization_owner_assignments_organization_created_at_idx" ON "public"."organization_owner_assignments" USING "btree" ("organization_id", "created_at" DESC);

ALTER TABLE "public"."organization_owner_assignments" ENABLE ROW LEVEL SECURITY;

-- Rows are only written by assign_organization_owner.
CREATE POLICY "organization_owner_assignments_select_curator" ON "public"."organization_owner_assignments" FOR SELECT TO "authenticated" USING (( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role"));

GRANT SELECT ON TABLE "public"."organization_owner_assignments" TO "authenticated";
GRANT ALL ON TABLE "public"."organization_owner_assignments" TO "service_role";

CREATE OR REPLACE FUNCTION "public"."assign_organization_owner"("org_id" "uuid", "owner_email" "text", "change_reason" "text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  current_user_id uuid := (select auth.uid());
  new_owner_id uuid;
  current_owner_id uuid;
  organization_name text;
  organization_type text;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions' using errcode = '42501';
  end if;

  if change_reason is null or length(btrim(change_reason)) = 0 then
    raise exception 'A reason is required' using errcode = '22023';
  end if;

  select id
  into new_owner_id
  from auth.users
  where lower(email) = lower(btrim(coalesce(owner_email, '')));

  if new_owner_id is null then
    raise exception 'No account uses that email' using errcode = 'P0002';
  end if;

  select owner_user_id, name, 'space'
  into current_owner_id, organization_name, organization_type
  from public.spaces
  where id = org_id and status = 'approved'
  for update;

  if organization_type is null then
    select owner_user_id, name, 'initiative'
    into current_owner_id, organization_name, organization_type
    from public.initiatives
    where id = org_id and status = 'approved'
    for update;
  end if;

  if organization_type is null then
    raise exception 'Organization not found or not approved' using errcode = 'P0002';
  end if;

  if current_owner_id is not null then
    raise exception 'Organization already has an owner' using errcode = '22023';
  end if;

  if organization_type = 'space' then
    update public.spaces
    set owner_user_id = new_owner_id
    where id = org_id;

    update public.spaces_claims
    set
      status = 'approved',
      reviewed_by_user_id = current_user_id,
      reviewed_at = now(),
      review_note = 'Assigned directly by a curator.'
    where space_id = org_id
      and claimant_user_id = new_owner_id
      and status in ('pending', 'needs_information');
  else
    update public.initiatives
    set owner_user_id = new_owner_id
    where id = org_id;

    update public.initiatives_claims
    set
      status = 'approved',
      reviewed_by_user_id = current_user_id,
      reviewed_at = now(),
      review_note = 'Assigned directly by a curator.'
    where initiative_id = org_id
      and claimant_user_id = new_owner_id
      and status in ('pending', 'needs_information');
  end if;

  insert into public.organization_owner_assignments (
    organization_id,
    entry_type,
    new_owner_user_id,
    changed_by_user_id,
    reason
  )
  values (
    org_id,
    organization_type,
    new_owner_id,
    current_user_id,
    btrim(change_reason)
  );

  return jsonb_build_object(
    'organization_name', organization_name,
    'new_owner_user_id', new_owner_id
  );
end;
$$;

ALTER FUNCTION "public"."assign_organization_owner"("org_id" "uuid", "owner_email" "text", "change_reason" "text") OWNER TO "postgres";

REVOKE ALL ON FUNCTION "public"."assign_organization_owner"("org_id" "uuid", "owner_email" "text", "change_reason" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."assign_organization_owner"("org_id" "uuid", "owner_email" "text", "change_reason" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."assign_organization_owner"("org_id" "uuid", "owner_email" "text", "change_reason" "text") TO "service_role";
