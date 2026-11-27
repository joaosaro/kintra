-- Let a space or initiative have several representatives with the same rights.
--
-- Access moves from spaces.owner_user_id and initiatives.owner_user_id to one
-- representatives table per kind. owner_user_id stays for one release as a
-- mirror of the earliest representative, so the previous app version keeps
-- working while the new one deploys. Only the mirror trigger writes it now. A
-- later migration drops it.

CREATE TABLE "public"."spaces_representatives" (
    "space_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "source" "text" NOT NULL,
    "invited_by_user_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "spaces_representatives_pkey" PRIMARY KEY ("space_id", "user_id"),
    CONSTRAINT "spaces_representatives_source_check" CHECK (("source" = ANY (ARRAY['legacy'::"text", 'claim'::"text", 'assignment'::"text", 'invitation'::"text"]))),
    CONSTRAINT "spaces_representatives_space_id_fkey" FOREIGN KEY ("space_id") REFERENCES "public"."spaces"("id") ON DELETE CASCADE,
    CONSTRAINT "spaces_representatives_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE,
    CONSTRAINT "spaces_representatives_invited_by_user_id_fkey" FOREIGN KEY ("invited_by_user_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL
);

ALTER TABLE "public"."spaces_representatives" OWNER TO "postgres";

CREATE INDEX "spaces_representatives_user_id_idx" ON "public"."spaces_representatives" USING "btree" ("user_id");

CREATE INDEX "spaces_representatives_invited_by_user_id_idx" ON "public"."spaces_representatives" USING "btree" ("invited_by_user_id");

INSERT INTO "public"."spaces_representatives" ("space_id", "user_id", "source")
SELECT "id", "owner_user_id", 'legacy'
FROM "public"."spaces"
WHERE "owner_user_id" IS NOT NULL;

CREATE TABLE "public"."initiatives_representatives" (
    "initiative_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "source" "text" NOT NULL,
    "invited_by_user_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "initiatives_representatives_pkey" PRIMARY KEY ("initiative_id", "user_id"),
    CONSTRAINT "initiatives_representatives_source_check" CHECK (("source" = ANY (ARRAY['legacy'::"text", 'claim'::"text", 'assignment'::"text", 'invitation'::"text"]))),
    CONSTRAINT "initiatives_representatives_initiative_id_fkey" FOREIGN KEY ("initiative_id") REFERENCES "public"."initiatives"("id") ON DELETE CASCADE,
    CONSTRAINT "initiatives_representatives_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE,
    CONSTRAINT "initiatives_representatives_invited_by_user_id_fkey" FOREIGN KEY ("invited_by_user_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL
);

ALTER TABLE "public"."initiatives_representatives" OWNER TO "postgres";

CREATE INDEX "initiatives_representatives_user_id_idx" ON "public"."initiatives_representatives" USING "btree" ("user_id");

CREATE INDEX "initiatives_representatives_invited_by_user_id_idx" ON "public"."initiatives_representatives" USING "btree" ("invited_by_user_id");

INSERT INTO "public"."initiatives_representatives" ("initiative_id", "user_id", "source")
SELECT "id", "owner_user_id", 'legacy'
FROM "public"."initiatives"
WHERE "owner_user_id" IS NOT NULL;

-- Both helpers are security definer so the representative tables' own policies
-- can call them without recursion. Entry ids are unique across both kinds.

-- Membership whatever the entry's status.
create or replace function private.has_representative_row(entry_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.spaces_representatives
    where space_id = entry_id
      and user_id = (select auth.uid())
  ) or exists (
    select 1
    from public.initiatives_representatives
    where initiative_id = entry_id
      and user_id = (select auth.uid())
  );
$$;

-- Management access: a representative of a published entry.
create or replace function private.is_representative(entry_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.spaces_representatives as representatives
    join public.spaces on spaces.id = representatives.space_id
    where representatives.space_id = entry_id
      and representatives.user_id = (select auth.uid())
      and spaces.status = 'approved'
  ) or exists (
    select 1
    from public.initiatives_representatives as representatives
    join public.initiatives on initiatives.id = representatives.initiative_id
    where representatives.initiative_id = entry_id
      and representatives.user_id = (select auth.uid())
      and initiatives.status = 'approved'
  );
$$;

revoke all on function private.has_representative_row(uuid) from public;
revoke all on function private.is_representative(uuid) from public;
grant execute on function private.has_representative_row(uuid) to authenticated;
grant execute on function private.is_representative(uuid) to authenticated;

-- Rows are only written by security definer functions.
ALTER TABLE "public"."spaces_representatives" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "spaces_representatives_select_scoped" ON "public"."spaces_representatives" FOR SELECT TO "authenticated" USING ((("user_id" = ( SELECT "auth"."uid"() AS "uid")) OR "private"."is_representative"("space_id") OR ( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role")));

REVOKE ALL ON TABLE "public"."spaces_representatives" FROM "anon", "authenticated";
GRANT SELECT ON TABLE "public"."spaces_representatives" TO "authenticated";
GRANT ALL ON TABLE "public"."spaces_representatives" TO "service_role";

-- Keeps spaces.owner_user_id equal to the earliest representative. It runs as
-- the table owner and marks its update as an ownership operation, so
-- protect_owner_managed_fields allows it when a representative caused it.
create or replace function private.mirror_space_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  entry_id uuid := case when tg_op = 'DELETE' then old.space_id else new.space_id end;
  next_owner uuid;
  previous_operation text;
begin
  perform 1 from public.spaces where id = entry_id for update;

  select user_id
  into next_owner
  from public.spaces_representatives
  where space_id = entry_id
  order by created_at, user_id
  limit 1;

  previous_operation := coalesce(current_setting('kintrae.ownership_operation', true), '');
  perform set_config('kintrae.ownership_operation', 'true', true);

  update public.spaces
  set owner_user_id = next_owner
  where id = entry_id
    and owner_user_id is distinct from next_owner;

  perform set_config('kintrae.ownership_operation', previous_operation, true);

  return null;
end;
$$;

revoke all on function private.mirror_space_owner() from public;

CREATE TRIGGER "spaces_representatives_mirror_owner" AFTER INSERT OR DELETE ON "public"."spaces_representatives" FOR EACH ROW EXECUTE FUNCTION "private"."mirror_space_owner"();

-- Connection counts in the public directory include representatives.
CREATE TRIGGER "spaces_representatives_bump_directory_version" AFTER INSERT OR DELETE ON "public"."spaces_representatives" FOR EACH STATEMENT EXECUTE FUNCTION "private"."bump_directory_version"();

drop policy if exists "spaces_update_owner" on public.spaces;
create policy "spaces_update_representative" on public.spaces
for update to authenticated
using (status = 'approved' and (select auth.uid()) is not null and private.is_representative(id))
with check (status = 'approved' and private.is_representative(id));

drop policy if exists "spaces_select_scoped" on public.spaces;
create policy "spaces_select_scoped" on public.spaces
for select to authenticated
using (
  (select auth.uid()) = submitter_id
  or private.has_representative_row(id)
  or (select private.has_role('curator'::public.app_role))
);

-- Claims are only created by submit_organization_claim. This policy never let
-- an ordinary user insert and still depends on owner_user_id.
drop policy if exists "spaces_claims_insert_own" on public.spaces_claims;

-- Rows are only written by security definer functions.
ALTER TABLE "public"."initiatives_representatives" ENABLE ROW LEVEL SECURITY;

CREATE POLICY "initiatives_representatives_select_scoped" ON "public"."initiatives_representatives" FOR SELECT TO "authenticated" USING ((("user_id" = ( SELECT "auth"."uid"() AS "uid")) OR "private"."is_representative"("initiative_id") OR ( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role")));

REVOKE ALL ON TABLE "public"."initiatives_representatives" FROM "anon", "authenticated";
GRANT SELECT ON TABLE "public"."initiatives_representatives" TO "authenticated";
GRANT ALL ON TABLE "public"."initiatives_representatives" TO "service_role";

-- Keeps initiatives.owner_user_id equal to the earliest representative. It runs as
-- the table owner and marks its update as an ownership operation, so
-- protect_owner_managed_fields allows it when a representative caused it.
create or replace function private.mirror_initiative_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  entry_id uuid := case when tg_op = 'DELETE' then old.initiative_id else new.initiative_id end;
  next_owner uuid;
  previous_operation text;
begin
  perform 1 from public.initiatives where id = entry_id for update;

  select user_id
  into next_owner
  from public.initiatives_representatives
  where initiative_id = entry_id
  order by created_at, user_id
  limit 1;

  previous_operation := coalesce(current_setting('kintrae.ownership_operation', true), '');
  perform set_config('kintrae.ownership_operation', 'true', true);

  update public.initiatives
  set owner_user_id = next_owner
  where id = entry_id
    and owner_user_id is distinct from next_owner;

  perform set_config('kintrae.ownership_operation', previous_operation, true);

  return null;
end;
$$;

revoke all on function private.mirror_initiative_owner() from public;

CREATE TRIGGER "initiatives_representatives_mirror_owner" AFTER INSERT OR DELETE ON "public"."initiatives_representatives" FOR EACH ROW EXECUTE FUNCTION "private"."mirror_initiative_owner"();

-- Connection counts in the public directory include representatives.
CREATE TRIGGER "initiatives_representatives_bump_directory_version" AFTER INSERT OR DELETE ON "public"."initiatives_representatives" FOR EACH STATEMENT EXECUTE FUNCTION "private"."bump_directory_version"();

drop policy if exists "initiatives_update_owner" on public.initiatives;
create policy "initiatives_update_representative" on public.initiatives
for update to authenticated
using (status = 'approved' and (select auth.uid()) is not null and private.is_representative(id))
with check (status = 'approved' and private.is_representative(id));

drop policy if exists "initiatives_select_scoped" on public.initiatives;
create policy "initiatives_select_scoped" on public.initiatives
for select to authenticated
using (
  (select auth.uid()) = submitter_id
  or private.has_representative_row(id)
  or (select private.has_role('curator'::public.app_role))
);

-- Claims are only created by submit_organization_claim. This policy never let
-- an ordinary user insert and still depends on owner_user_id.
drop policy if exists "initiatives_claims_insert_own" on public.initiatives_claims;

-- Every representative, not only the mirrored one, is limited to editable
-- fields.
CREATE OR REPLACE FUNCTION "private"."protect_owner_managed_fields"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    SET "search_path" TO ''
    AS $$
begin
  if
    current_setting('kintrae.ownership_operation', true) is distinct from 'true'
    and (
      new.owner_user_id is distinct from old.owner_user_id
      or new.status is distinct from old.status
      or new.slug is distinct from old.slug
      or new.acronym is distinct from old.acronym
      or new.submitter_id is distinct from old.submitter_id
    )
    and private.has_representative_row(old.id)
    and not (select private.has_role('curator'::public.app_role))
  then
    raise exception 'Organization representatives cannot update protected fields';
  end if;

  return new;
end;
$$;

-- Media policies call these two, so they follow.
create or replace function private.is_directory_entry_owner(entry_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_representative(entry_id);
$$;

create or replace function private.can_update_directory_entry_logo(entry_id uuid)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select private.is_representative(entry_id)
    or exists (
      select 1
      from public.directory_entries
      where id = entry_id
        and (
          (
            status = 'pending_review'
            and submitter_id = (select auth.uid())
          )
          or (
            status in ('pending_review', 'approved')
            and (select private.has_role('curator'::public.app_role))
          )
        )
    );
$$;

-- Anyone except a current representative can file a claim.
CREATE OR REPLACE FUNCTION "public"."submit_organization_claim"("org_id" "uuid", "claim_relationship" "text", "claim_organization_email" "text", "claim_role_title" "text", "claim_verification_note" "text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  current_user_id uuid;
begin
  current_user_id := (select auth.uid());

  if current_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  if private.has_representative_row(org_id) then
    raise exception 'Organization cannot be claimed' using errcode = '42501';
  end if;

  if exists (
    select 1
    from public.spaces
    where id = org_id
      and status = 'approved'
  ) then
    insert into public.spaces_claims (
      space_id,
      claimant_user_id,
      relationship,
      role_title,
      organization_email,
      verification_note
    )
    values (
      org_id,
      current_user_id,
      claim_relationship,
      claim_role_title,
      claim_organization_email,
      claim_verification_note
    );

    return;
  end if;

  if exists (
    select 1
    from public.initiatives
    where id = org_id
      and status = 'approved'
  ) then
    insert into public.initiatives_claims (
      initiative_id,
      claimant_user_id,
      relationship,
      role_title,
      organization_email,
      verification_note
    )
    values (
      org_id,
      current_user_id,
      claim_relationship,
      claim_role_title,
      claim_organization_email,
      claim_verification_note
    );

    return;
  end if;

  raise exception 'Organization cannot be claimed' using errcode = '42501';
end;
$$;

-- Approving a claim adds the claimant and removes the representatives in
-- replace_user_ids. An empty list removes nobody. A call without the list, which
-- is what the previous app version sends, keeps its behavior and replaces every
-- other representative. The old signature is dropped so that three-argument
-- calls reach this function.
DROP FUNCTION "public"."review_organization_claim"("uuid", "text", "text");

CREATE FUNCTION "public"."review_organization_claim"("claim_id" "uuid", "decision" "text", "reviewer_note" "text" DEFAULT NULL::"text", "replace_user_ids" "uuid"[] DEFAULT NULL::"uuid"[]) RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  reviewed_space_claim public.spaces_claims;
  reviewed_initiative_claim public.initiatives_claims;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  if decision not in ('approved', 'rejected', 'needs_information') then
    raise exception 'Invalid claim decision';
  end if;

  select *
  into reviewed_space_claim
  from public.spaces_claims
  where id = claim_id
    and status in ('pending', 'needs_information')
  for update;

  if reviewed_space_claim.id is not null then
    if decision = 'approved' then
      perform 1 from public.spaces where id = reviewed_space_claim.space_id for update;

      delete from public.spaces_representatives
      where space_id = reviewed_space_claim.space_id
        and user_id <> reviewed_space_claim.claimant_user_id
        and (replace_user_ids is null or user_id = any (replace_user_ids));

      insert into public.spaces_representatives (space_id, user_id, source)
      values (reviewed_space_claim.space_id, reviewed_space_claim.claimant_user_id, 'claim')
      on conflict do nothing;
    end if;

    update public.spaces_claims
    set
      status = decision::public.organization_claim_status,
      reviewed_by_user_id = (select auth.uid()),
      reviewed_at = now(),
      review_note = reviewer_note
    where id = reviewed_space_claim.id
    returning * into reviewed_space_claim;

    return jsonb_build_object(
      'entry_type', 'space',
      'id', reviewed_space_claim.id,
      'entry_id', reviewed_space_claim.space_id,
      'status', reviewed_space_claim.status
    );
  end if;

  select *
  into reviewed_initiative_claim
  from public.initiatives_claims
  where id = claim_id
    and status in ('pending', 'needs_information')
  for update;

  if reviewed_initiative_claim.id is null then
    raise exception 'Claim not found or already reviewed';
  end if;

  if decision = 'approved' then
    perform 1 from public.initiatives where id = reviewed_initiative_claim.initiative_id for update;

    delete from public.initiatives_representatives
    where initiative_id = reviewed_initiative_claim.initiative_id
      and user_id <> reviewed_initiative_claim.claimant_user_id
      and (replace_user_ids is null or user_id = any (replace_user_ids));

    insert into public.initiatives_representatives (initiative_id, user_id, source)
    values (reviewed_initiative_claim.initiative_id, reviewed_initiative_claim.claimant_user_id, 'claim')
    on conflict do nothing;
  end if;

  update public.initiatives_claims
  set
    status = decision::public.organization_claim_status,
    reviewed_by_user_id = (select auth.uid()),
    reviewed_at = now(),
    review_note = reviewer_note
  where id = reviewed_initiative_claim.id
  returning * into reviewed_initiative_claim;

  return jsonb_build_object(
    'entry_type', 'initiative',
    'id', reviewed_initiative_claim.id,
    'entry_id', reviewed_initiative_claim.initiative_id,
    'status', reviewed_initiative_claim.status
  );
end;
$$;

ALTER FUNCTION "public"."review_organization_claim"("uuid", "text", "text", "uuid"[]) OWNER TO "postgres";

REVOKE ALL ON FUNCTION "public"."review_organization_claim"("uuid", "text", "text", "uuid"[]) FROM PUBLIC, "anon";
GRANT EXECUTE ON FUNCTION "public"."review_organization_claim"("uuid", "text", "text", "uuid"[]) TO "authenticated", "service_role";

-- Direct assignment still only covers communities without a representative.
CREATE OR REPLACE FUNCTION "public"."assign_organization_owner"("org_id" "uuid", "owner_email" "text", "change_reason" "text") RETURNS "jsonb"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  current_user_id uuid := (select auth.uid());
  new_owner_id uuid;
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

  select name, 'space'
  into organization_name, organization_type
  from public.spaces
  where id = org_id and status = 'approved'
  for update;

  if organization_type is null then
    select name, 'initiative'
    into organization_name, organization_type
    from public.initiatives
    where id = org_id and status = 'approved'
    for update;
  end if;

  if organization_type is null then
    raise exception 'Organization not found or not approved' using errcode = 'P0002';
  end if;

  if exists (select 1 from public.spaces_representatives where space_id = org_id)
    or exists (select 1 from public.initiatives_representatives where initiative_id = org_id)
  then
    raise exception 'Organization already has an owner' using errcode = '22023';
  end if;

  if organization_type = 'space' then
    insert into public.spaces_representatives (space_id, user_id, source)
    values (org_id, new_owner_id, 'assignment');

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
    insert into public.initiatives_representatives (initiative_id, user_id, source)
    values (org_id, new_owner_id, 'assignment');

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

-- Leaving removes only the caller.
CREATE OR REPLACE FUNCTION "public"."relinquish_organization_ownership"("org_id" "uuid") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  current_user_id uuid := (select auth.uid());
begin
  if current_user_id is null then
    raise exception 'Authentication required';
  end if;

  delete from public.spaces_representatives
  where space_id = org_id
    and user_id = current_user_id;

  if not found then
    delete from public.initiatives_representatives
    where initiative_id = org_id
      and user_id = current_user_id;
  end if;

  if not found then
    raise exception 'Entry not found or not owned by current user';
  end if;
end;
$$;

-- Any representative can ask for removal.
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

  if not private.is_representative(org_id) then
    raise exception 'Entry not found or not owned by current user';
  end if;

  select 'space', name, slug into entry_type, entry_name, entry_slug
  from public.spaces
  where id = org_id
    and status = 'approved';

  if not found then
    select 'initiative', name, slug into entry_type, entry_name, entry_slug
    from public.initiatives
    where id = org_id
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

-- All representatives see a colleague's request.
DROP POLICY "organization_removal_requests_select_own_or_curator" ON "public"."organization_removal_requests";
CREATE POLICY "organization_removal_requests_select_scoped" ON "public"."organization_removal_requests" FOR SELECT TO "authenticated" USING ((("requester_user_id" = ( SELECT "auth"."uid"() AS "uid")) OR "private"."is_representative"("organization_id") OR ( SELECT "private"."has_role"('curator'::"public"."app_role") AS "has_role")));

-- Approving a submission opens a claim unless the submitter already has access.
CREATE OR REPLACE FUNCTION "private"."approve_directory_entry"("entry_id" "uuid") RETURNS "public"."directory_entries"
    LANGUAGE "plpgsql" SECURITY DEFINER
    SET "search_path" TO ''
    AS $$
declare
  result public.directory_entries;
  approved_space public.spaces;
  approved_initiative public.initiatives;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  update public.spaces
  set status = 'approved', updated_at = now()
  where id = entry_id and status = 'pending_review'
  returning * into approved_space;

  if approved_space.id is not null then
    if approved_space.claim_requested
      and approved_space.submitter_id is not null
      and not exists (
        select 1
        from public.spaces_representatives
        where space_id = approved_space.id
          and user_id = approved_space.submitter_id
      )
    then
      insert into public.spaces_claims (
        space_id,
        claimant_user_id,
        relationship,
        organization_email,
        verification_note
      )
      values (
        approved_space.id,
        approved_space.submitter_id,
        coalesce(nullif(approved_space.submitter_relationship, ''), 'Organization representative'),
        coalesce(
          nullif(approved_space.contact_email, ''),
          (select email from auth.users where id = approved_space.submitter_id),
          ''
        ),
        coalesce(
          nullif(approved_space.supporting_note, ''),
          'Requested when submitting this community.'
        )
      )
      on conflict do nothing;
    end if;

    select * into result from public.directory_entries where id = entry_id;
    return result;
  end if;

  update public.initiatives
  set status = 'approved', updated_at = now()
  where id = entry_id and status = 'pending_review'
  returning * into approved_initiative;

  if approved_initiative.id is null then
    raise exception 'Entry not found or not pending review';
  end if;

  if approved_initiative.claim_requested
    and approved_initiative.submitter_id is not null
    and not exists (
      select 1
      from public.initiatives_representatives
      where initiative_id = approved_initiative.id
        and user_id = approved_initiative.submitter_id
    )
  then
    insert into public.initiatives_claims (
      initiative_id,
      claimant_user_id,
      relationship,
      organization_email,
      verification_note
    )
    values (
      approved_initiative.id,
      approved_initiative.submitter_id,
      coalesce(nullif(approved_initiative.submitter_relationship, ''), 'Organization representative'),
      coalesce(
        nullif(approved_initiative.contact_email, ''),
        (select email from auth.users where id = approved_initiative.submitter_id),
        ''
      ),
      coalesce(
        nullif(approved_initiative.supporting_note, ''),
        'Requested when submitting this community.'
      )
    )
    on conflict do nothing;
  end if;

  select * into result from public.directory_entries where id = entry_id;
  return result;
end;
$$;

-- Connection counts include every representative once. has_verified_owner keeps
-- reading the mirrored column.
CREATE OR REPLACE VIEW "public"."public_directory_entries" WITH ("security_barrier"='true') AS
 SELECT 'space'::"text" AS "entry_type",
    "spaces"."id",
    "spaces"."slug",
    "spaces"."name",
    "spaces"."acronym",
    "spaces"."status",
    "spaces"."primary_category",
    "spaces"."categories",
    "spaces"."neighborhood",
    "spaces"."city",
    "spaces"."description",
    "spaces"."entrance_criteria",
    "spaces"."organization_legal_form",
        CASE
            WHEN ("spaces"."location_visibility" = 'exact'::"text") THEN "spaces"."address"
            ELSE ''::"text"
        END AS "address",
        CASE
            WHEN ("spaces"."location_visibility" = 'exact'::"text") THEN "spaces"."postal_code"
            ELSE ''::"text"
        END AS "postal_code",
    "spaces"."website_url",
    "spaces"."contact_email",
    "spaces"."phone",
    "spaces"."location_visibility",
        CASE
            WHEN ("spaces"."location_visibility" IS NOT NULL) THEN "spaces"."latitude"
            ELSE NULL::double precision
        END AS "latitude",
        CASE
            WHEN ("spaces"."location_visibility" IS NOT NULL) THEN "spaces"."longitude"
            ELSE NULL::double precision
        END AS "longitude",
    '{}'::"text"[] AS "tags",
    "spaces"."quote",
    "spaces"."activity_label",
    "spaces"."hours_label",
    "spaces"."activities",
    "spaces"."support_options",
    "spaces"."recommendations",
    "spaces"."public_position_status",
    "spaces"."public_position_text",
    "spaces"."religious_affiliation_status",
    "spaces"."religious_affiliation_text",
    false AS "is_umbrella",
    "spaces"."umbrella_organization_id",
    "spaces"."umbrella_relationship_label",
    "spaces"."umbrella_sort_order",
    "spaces"."umbrella_aliases",
    "spaces"."updated_at",
    ("spaces"."owner_user_id" IS NOT NULL) AS "has_verified_owner",
    "private"."directory_listing_score"(("spaces"."owner_user_id" IS NOT NULL), "spaces"."support_options", "spaces"."quote", "spaces"."updated_at", "spaces"."description", "spaces"."short_description", ((("spaces"."location_visibility" = 'exact'::"text") AND "spaces"."latitude" IS NOT NULL AND "spaces"."longitude" IS NOT NULL) OR ("spaces"."location_visibility" = ANY (ARRAY['neighborhood'::"text", 'city'::"text"]))), "spaces"."website_url", "spaces"."contact_email", "spaces"."phone", "connections"."connection_count", "spaces"."entrance_criteria", ("spaces"."logo_object_path" IS NOT NULL), "photos"."photo_count") AS "listing_score",
    "connections"."connection_count",
    "spaces"."location_area"
   FROM "public"."spaces"
     CROSS JOIN LATERAL ( SELECT ((pg_catalog.count(*))::integer + ( SELECT (pg_catalog.count(*))::integer
                   FROM "public"."spaces_representatives" "representatives"
                  WHERE (("representatives"."space_id" = "spaces"."id") AND (NOT (EXISTS ( SELECT 1
                           FROM "public"."spaces_member_affiliations" "declared"
                          WHERE (("declared"."space_id" = "representatives"."space_id") AND ("declared"."user_id" = "representatives"."user_id"))))))) ) AS "connection_count"
           FROM "public"."spaces_member_affiliations" "affiliations"
          WHERE ("affiliations"."space_id" = "spaces"."id")) "connections"
     CROSS JOIN LATERAL ( SELECT (pg_catalog.count(*))::integer AS "photo_count"
           FROM "public"."spaces_photos" "photos"
          WHERE ("photos"."space_id" = "spaces"."id")) "photos"
  WHERE ("spaces"."status" = 'approved'::"text")
UNION ALL
 SELECT 'initiative'::"text" AS "entry_type",
    "initiatives"."id",
    "initiatives"."slug",
    "initiatives"."name",
    "initiatives"."acronym",
    "initiatives"."status",
    "initiatives"."primary_category",
    "initiatives"."categories",
    "initiatives"."neighborhood",
    "initiatives"."city",
    "initiatives"."description",
    "initiatives"."entrance_criteria",
    "initiatives"."organization_legal_form",
        CASE
            WHEN ("initiatives"."location_visibility" = 'exact'::"text") THEN "initiatives"."address"
            ELSE ''::"text"
        END AS "address",
        CASE
            WHEN ("initiatives"."location_visibility" = 'exact'::"text") THEN "initiatives"."postal_code"
            ELSE ''::"text"
        END AS "postal_code",
    "initiatives"."website_url",
    "initiatives"."contact_email",
    "initiatives"."phone",
    "initiatives"."location_visibility",
        CASE
            WHEN ("initiatives"."location_visibility" IS NOT NULL) THEN "initiatives"."latitude"
            ELSE NULL::double precision
        END AS "latitude",
        CASE
            WHEN ("initiatives"."location_visibility" IS NOT NULL) THEN "initiatives"."longitude"
            ELSE NULL::double precision
        END AS "longitude",
    '{}'::"text"[] AS "tags",
    "initiatives"."quote",
    "initiatives"."activity_label",
    "initiatives"."hours_label",
    "initiatives"."activities",
    "initiatives"."support_options",
    "initiatives"."recommendations",
    "initiatives"."public_position_status",
    "initiatives"."public_position_text",
    "initiatives"."religious_affiliation_status",
    "initiatives"."religious_affiliation_text",
    false AS "is_umbrella",
    "initiatives"."umbrella_organization_id",
    "initiatives"."umbrella_relationship_label",
    "initiatives"."umbrella_sort_order",
    "initiatives"."umbrella_aliases",
    "initiatives"."updated_at",
    ("initiatives"."owner_user_id" IS NOT NULL) AS "has_verified_owner",
    "private"."directory_listing_score"(("initiatives"."owner_user_id" IS NOT NULL), "initiatives"."support_options", "initiatives"."quote", "initiatives"."updated_at", "initiatives"."description", "initiatives"."short_description", ((("initiatives"."location_visibility" = 'exact'::"text") AND "initiatives"."latitude" IS NOT NULL AND "initiatives"."longitude" IS NOT NULL) OR ("initiatives"."location_visibility" = ANY (ARRAY['neighborhood'::"text", 'city'::"text"]))), "initiatives"."website_url", "initiatives"."contact_email", "initiatives"."phone", "connections"."connection_count", "initiatives"."entrance_criteria", ("initiatives"."logo_object_path" IS NOT NULL), "photos"."photo_count") AS "listing_score",
    "connections"."connection_count",
    "initiatives"."location_area"
   FROM "public"."initiatives"
     CROSS JOIN LATERAL ( SELECT ((pg_catalog.count(*))::integer + ( SELECT (pg_catalog.count(*))::integer
                   FROM "public"."initiatives_representatives" "representatives"
                  WHERE (("representatives"."initiative_id" = "initiatives"."id") AND (NOT (EXISTS ( SELECT 1
                           FROM "public"."initiatives_member_affiliations" "declared"
                          WHERE (("declared"."initiative_id" = "representatives"."initiative_id") AND ("declared"."user_id" = "representatives"."user_id"))))))) ) AS "connection_count"
           FROM "public"."initiatives_member_affiliations" "affiliations"
          WHERE ("affiliations"."initiative_id" = "initiatives"."id")) "connections"
     CROSS JOIN LATERAL ( SELECT (pg_catalog.count(*))::integer AS "photo_count"
           FROM "public"."initiatives_photos" "photos"
          WHERE ("photos"."initiative_id" = "initiatives"."id")) "photos"
  WHERE ("initiatives"."status" = 'approved'::"text")
UNION ALL
 SELECT 'umbrella_organization'::"text" AS "entry_type",
    "umbrella_organizations"."id",
    "umbrella_organizations"."slug",
    "umbrella_organizations"."name",
    "umbrella_organizations"."acronym",
    "umbrella_organizations"."status",
    "umbrella_organizations"."primary_category",
    "umbrella_organizations"."categories",
    "umbrella_organizations"."neighborhood",
    "umbrella_organizations"."city",
    "umbrella_organizations"."description",
    NULL::"text" AS "entrance_criteria",
    "umbrella_organizations"."organization_legal_form",
        CASE
            WHEN ("umbrella_organizations"."location_visibility" = 'exact'::"text") THEN "umbrella_organizations"."address"
            ELSE ''::"text"
        END AS "address",
        CASE
            WHEN ("umbrella_organizations"."location_visibility" = 'exact'::"text") THEN "umbrella_organizations"."postal_code"
            ELSE ''::"text"
        END AS "postal_code",
    "umbrella_organizations"."website_url",
    "umbrella_organizations"."contact_email",
    "umbrella_organizations"."phone",
    "umbrella_organizations"."location_visibility",
        CASE
            WHEN ("umbrella_organizations"."location_visibility" IS NOT NULL) THEN "umbrella_organizations"."latitude"
            ELSE NULL::double precision
        END AS "latitude",
        CASE
            WHEN ("umbrella_organizations"."location_visibility" IS NOT NULL) THEN "umbrella_organizations"."longitude"
            ELSE NULL::double precision
        END AS "longitude",
    '{}'::"text"[] AS "tags",
    "umbrella_organizations"."quote",
    "umbrella_organizations"."activity_label",
    "umbrella_organizations"."hours_label",
    "umbrella_organizations"."activities",
    "umbrella_organizations"."support_options",
    "umbrella_organizations"."recommendations",
    "umbrella_organizations"."public_position_status",
    "umbrella_organizations"."public_position_text",
    "umbrella_organizations"."religious_affiliation_status",
    "umbrella_organizations"."religious_affiliation_text",
    true AS "is_umbrella",
    NULL::"uuid" AS "umbrella_organization_id",
    NULL::"text" AS "umbrella_relationship_label",
    0 AS "umbrella_sort_order",
    "umbrella_organizations"."umbrella_aliases",
    "umbrella_organizations"."updated_at",
    false AS "has_verified_owner",
    "private"."directory_listing_score"(false, "umbrella_organizations"."support_options", "umbrella_organizations"."quote", "umbrella_organizations"."updated_at", "umbrella_organizations"."description", "umbrella_organizations"."short_description", ((("umbrella_organizations"."location_visibility" = 'exact'::"text") AND "umbrella_organizations"."latitude" IS NOT NULL AND "umbrella_organizations"."longitude" IS NOT NULL) OR ("umbrella_organizations"."location_visibility" = ANY (ARRAY['neighborhood'::"text", 'city'::"text"]))), "umbrella_organizations"."website_url", "umbrella_organizations"."contact_email", "umbrella_organizations"."phone", "connections"."connection_count", NULL::"text", ("umbrella_organizations"."logo_object_path" IS NOT NULL), "photos"."photo_count") AS "listing_score",
    "connections"."connection_count",
    "umbrella_organizations"."location_area"
   FROM "public"."umbrella_organizations"
     CROSS JOIN LATERAL ( SELECT 0 AS "connection_count") "connections"
     CROSS JOIN LATERAL ( SELECT 0 AS "photo_count") "photos"
  WHERE ("umbrella_organizations"."status" = 'approved'::"text");
