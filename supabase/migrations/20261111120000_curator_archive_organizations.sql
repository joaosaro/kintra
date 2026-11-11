-- Organizations are never hard-deleted from the app. Removing a published space or initiative is
-- a soft delete: the row, its photos, logo, member connections, and saves stay in the database,
-- only its status changes to 'archived' (already allowed by the status check). Every public and
-- member query reads approved entries only, so the organization disappears from Kintrae, and owners
-- can no longer edit it (their update policy requires status = 'approved'). Permanent deletion only
-- happens directly in the database.
--
-- Archiving frees the organization's public address: its slug is suffixed with '-archived-' and the
-- first 8 characters of its id, so the same group can be submitted and published again under the
-- original address. The original slug is kept in organization_archives.organization_slug.
-- Restoring is manual: set status back to 'approved' and the slug back to that original value
-- (if it has not been taken in the meantime).
--
-- Two app paths archive an organization:
--   1. A curator (or admin) disables it on their own initiative, with an internal reason.
--   2. A curator approves an owner's removal request. This used to delete the row and its media
--      permanently; it now archives instead, using the owner's reason.
--
-- Who archived it and why is internal. Owners and submitters can read their own spaces and
-- initiatives rows, so that record lives in a separate table only curators can read.
--
-- Open claims, ownership challenges, and other pending owner removal requests are closed when an
-- organization is archived, since none of them can be acted on for a non-approved entry.

CREATE TABLE IF NOT EXISTS "public"."organization_archives" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "organization_id" "uuid" NOT NULL,
    "organization_type" "text" NOT NULL,
    "organization_name" "text" NOT NULL,
    "organization_slug" "text" NOT NULL,
    "source" "text" NOT NULL,
    "removal_request_id" "uuid",
    "reason" "text" NOT NULL,
    "archived_by_user_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "organization_archives_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "organization_archives_type_check" CHECK (("organization_type" = ANY (ARRAY['space'::"text", 'initiative'::"text"]))),
    CONSTRAINT "organization_archives_source_check" CHECK (("source" = ANY (ARRAY['curator'::"text", 'removal_request'::"text"]))),
    CONSTRAINT "organization_archives_reason_check" CHECK ((("char_length"("btrim"("reason")) >= 1) AND ("char_length"("reason") <= 2000))),
    CONSTRAINT "organization_archives_removal_request_id_fkey" FOREIGN KEY ("removal_request_id") REFERENCES "public"."organization_removal_requests"("id") ON DELETE SET NULL,
    CONSTRAINT "organization_archives_archived_by_user_id_fkey" FOREIGN KEY ("archived_by_user_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL
);

ALTER TABLE "public"."organization_archives" OWNER TO "postgres";

COMMENT ON TABLE "public"."organization_archives" IS 'Archive log: who archived (soft-deleted) an organization, how, and why. Internal only, never shown to owners.';

CREATE INDEX "organization_archives_organization_idx" ON "public"."organization_archives" USING "btree" ("organization_id");

CREATE INDEX "organization_archives_archived_by_idx" ON "public"."organization_archives" USING "btree" ("archived_by_user_id");

CREATE INDEX "organization_archives_removal_request_idx" ON "public"."organization_archives" USING "btree" ("removal_request_id");

ALTER TABLE "public"."organization_archives" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "organization_archives_select_curator" ON "public"."organization_archives" FOR SELECT TO "authenticated" USING (( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role"));

REVOKE ALL ON TABLE "public"."organization_archives" FROM "anon", "authenticated";
GRANT SELECT ON TABLE "public"."organization_archives" TO "authenticated";
GRANT ALL ON TABLE "public"."organization_archives" TO "service_role";


-- Shared soft delete. Callers check permissions and validate the reason first.
CREATE OR REPLACE FUNCTION "private"."archive_directory_entry"("org_id" "uuid", "archive_reason" "text", "archive_source" "text", "source_removal_request_id" "uuid" DEFAULT NULL::"uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  current_user_id uuid := (select auth.uid());
  closing_note text := case archive_source
    when 'removal_request' then 'Organization removed after a removal request.'
    else 'Organization disabled by a curator.'
  end;
  entry_type text;
  entry_name text;
  entry_slug text;
  archived_slug text;
begin
  select 'space', spaces.name, spaces.slug into entry_type, entry_name, entry_slug
  from public.spaces
  where spaces.id = org_id
    and spaces.status = 'approved'
  for update;

  if not found then
    select 'initiative', initiatives.name, initiatives.slug into entry_type, entry_name, entry_slug
    from public.initiatives
    where initiatives.id = org_id
      and initiatives.status = 'approved'
    for update;
  end if;

  if not found then
    raise exception 'Organization not found or not published';
  end if;

  -- Free the public address so the organization can be submitted again under it.
  archived_slug := entry_slug || '-archived-' || left(org_id::text, 8);

  if entry_type = 'space' then
    update public.spaces
    set status = 'archived',
        slug = archived_slug
    where spaces.id = org_id;

    update public.spaces_claims
    set status = 'rejected',
        reviewed_by_user_id = current_user_id,
        reviewed_at = now(),
        review_note = closing_note
    where spaces_claims.space_id = org_id
      and spaces_claims.status in ('pending', 'needs_information');
  else
    update public.initiatives
    set status = 'archived',
        slug = archived_slug
    where initiatives.id = org_id;

    update public.initiatives_claims
    set status = 'rejected',
        reviewed_by_user_id = current_user_id,
        reviewed_at = now(),
        review_note = closing_note
    where initiatives_claims.initiative_id = org_id
      and initiatives_claims.status in ('pending', 'needs_information');
  end if;

  update public.organization_removal_requests
  set status = 'rejected',
      reviewed_by_user_id = current_user_id,
      reviewed_at = now(),
      review_note = closing_note
  where organization_removal_requests.organization_id = org_id
    and organization_removal_requests.status = 'pending';

  insert into public.organization_archives (
    organization_id,
    organization_type,
    organization_name,
    organization_slug,
    source,
    removal_request_id,
    reason,
    archived_by_user_id
  )
  values (
    org_id,
    entry_type,
    entry_name,
    entry_slug,
    archive_source,
    source_removal_request_id,
    archive_reason,
    current_user_id
  );
end;
$$;

ALTER FUNCTION "private"."archive_directory_entry"("org_id" "uuid", "archive_reason" "text", "archive_source" "text", "source_removal_request_id" "uuid") OWNER TO "postgres";

REVOKE ALL ON FUNCTION "private"."archive_directory_entry"("org_id" "uuid", "archive_reason" "text", "archive_source" "text", "source_removal_request_id" "uuid") FROM PUBLIC;


-- Path 1: a curator disables an organization on their own initiative.
CREATE OR REPLACE FUNCTION "public"."archive_organization"("organization_id" "uuid", "reason" "text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  trimmed_reason text := btrim(coalesce(archive_organization.reason, ''));
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  if trimmed_reason = '' or char_length(trimmed_reason) > 1000 then
    raise exception 'A reason of up to 1000 characters is required';
  end if;

  perform private.archive_directory_entry(
    archive_organization.organization_id,
    trimmed_reason,
    'curator'
  );
end;
$$;

ALTER FUNCTION "public"."archive_organization"("organization_id" "uuid", "reason" "text") OWNER TO "postgres";

REVOKE ALL ON FUNCTION "public"."archive_organization"("organization_id" "uuid", "reason" "text") FROM PUBLIC;
GRANT ALL ON FUNCTION "public"."archive_organization"("organization_id" "uuid", "reason" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."archive_organization"("organization_id" "uuid", "reason" "text") TO "service_role";


-- Path 2: approving an owner's removal request archives instead of deleting. The return type
-- stays text[] (media paths to remove) for compatibility; it is now always empty because media is
-- kept with the archived row.
CREATE OR REPLACE FUNCTION "public"."review_organization_removal_request"("request_id" "uuid", "decision" "text", "reviewer_note" "text") RETURNS "text"[]
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  removal_request public.organization_removal_requests;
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

  -- Close this request first so the archive step only closes other pending requests.
  update public.organization_removal_requests
  set
    status = decision,
    review_note = nullif(btrim(reviewer_note), ''),
    reviewed_by_user_id = (select auth.uid()),
    reviewed_at = now()
  where id = request_id;

  if decision = 'approved' then
    perform private.archive_directory_entry(
      removal_request.organization_id,
      btrim(removal_request.reason),
      'removal_request',
      removal_request.id
    );
  end if;

  return array[]::text[];
end;
$$;
