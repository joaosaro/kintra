-- Split the former organization-backed model into independent spaces and
-- initiatives tables. Existing route/UI language still uses "organization" in
-- several places, but data ownership moves out of public.organizations here.

drop trigger if exists organizations_sync_kind_membership on public.organizations;
drop function if exists private.sync_organization_kind_membership();

drop view if exists public.directory_entries;
drop table if exists public.spaces cascade;
drop table if exists public.initiatives cascade;

create table public.spaces (like public.organizations including defaults including constraints);
create table public.initiatives (like public.organizations including defaults including constraints);

alter table public.spaces
  add constraint spaces_pkey primary key (id),
  add constraint spaces_slug_key unique (slug),
  alter column organization_type set default 'space';

alter table public.initiatives
  add constraint initiatives_pkey primary key (id),
  add constraint initiatives_slug_key unique (slug),
  alter column organization_type set default 'initiative';

alter table public.spaces
  drop constraint if exists organizations_organization_type_check,
  add constraint spaces_organization_type_check check (organization_type = 'space');

alter table public.initiatives
  drop constraint if exists organizations_organization_type_check,
  add constraint initiatives_organization_type_check check (organization_type = 'initiative');

insert into public.spaces
select *
from public.organizations
where organization_type = 'space';

insert into public.initiatives
select *
from public.organizations
where organization_type = 'initiative';

create index spaces_primary_category_idx
on public.spaces (primary_category);

create index spaces_owner_user_id_idx
on public.spaces (owner_user_id);

create index spaces_umbrella_organization_id_idx
on public.spaces (umbrella_organization_id)
where umbrella_organization_id is not null;

create index spaces_is_umbrella_idx
on public.spaces (is_umbrella)
where is_umbrella = true;

create index initiatives_primary_category_idx
on public.initiatives (primary_category);

create index initiatives_owner_user_id_idx
on public.initiatives (owner_user_id);

create index initiatives_umbrella_organization_id_idx
on public.initiatives (umbrella_organization_id)
where umbrella_organization_id is not null;

create index initiatives_is_umbrella_idx
on public.initiatives (is_umbrella)
where is_umbrella = true;

create trigger spaces_set_updated_at
before update on public.spaces
for each row execute function private.set_updated_at();

create trigger initiatives_set_updated_at
before update on public.initiatives
for each row execute function private.set_updated_at();

create trigger spaces_protect_owner_managed_fields
before update on public.spaces
for each row execute function private.protect_owner_managed_fields();

create trigger initiatives_protect_owner_managed_fields
before update on public.initiatives
for each row execute function private.protect_owner_managed_fields();

create trigger spaces_protect_umbrella_managed_fields
before insert or update on public.spaces
for each row execute function private.protect_umbrella_managed_fields();

create trigger initiatives_protect_umbrella_managed_fields
before insert or update on public.initiatives
for each row execute function private.protect_umbrella_managed_fields();

alter table public.spaces enable row level security;
alter table public.initiatives enable row level security;

create policy "spaces_select_approved_or_own"
on public.spaces
for select
using (
  status = 'approved'
  or ((select auth.uid()) is not null and (select auth.uid()) = submitter_id)
  or (select private.has_role('curator'::public.app_role))
);

create policy "initiatives_select_approved_or_own"
on public.initiatives
for select
using (
  status = 'approved'
  or ((select auth.uid()) is not null and (select auth.uid()) = submitter_id)
  or (select private.has_role('curator'::public.app_role))
);

create policy "spaces_insert_own_pending_review"
on public.spaces
for insert
to authenticated
with check (
  (select auth.uid()) = submitter_id
  and status = 'pending_review'
  and organization_type = 'space'
);

create policy "initiatives_insert_own_pending_review"
on public.initiatives
for insert
to authenticated
with check (
  (select auth.uid()) = submitter_id
  and status = 'pending_review'
  and organization_type = 'initiative'
);

create policy "spaces_update_own_pending_review"
on public.spaces
for update
to authenticated
using (
  (select auth.uid()) = submitter_id
  and status = 'pending_review'
)
with check (
  (select auth.uid()) = submitter_id
  and status = 'pending_review'
  and organization_type = 'space'
);

create policy "initiatives_update_own_pending_review"
on public.initiatives
for update
to authenticated
using (
  (select auth.uid()) = submitter_id
  and status = 'pending_review'
)
with check (
  (select auth.uid()) = submitter_id
  and status = 'pending_review'
  and organization_type = 'initiative'
);

create policy "spaces_delete_own_pending_review"
on public.spaces
for delete
to authenticated
using (
  (select auth.uid()) = submitter_id
  and status = 'pending_review'
);

create policy "initiatives_delete_own_pending_review"
on public.initiatives
for delete
to authenticated
using (
  (select auth.uid()) = submitter_id
  and status = 'pending_review'
);

create policy "spaces_update_curator"
on public.spaces
for update
to authenticated
using (select private.has_role('curator'::public.app_role))
with check (select private.has_role('curator'::public.app_role));

create policy "initiatives_update_curator"
on public.initiatives
for update
to authenticated
using (select private.has_role('curator'::public.app_role))
with check (select private.has_role('curator'::public.app_role));

revoke all on table public.spaces from anon, authenticated;
revoke all on table public.initiatives from anon, authenticated;

grant select on table public.spaces to anon, authenticated;
grant select on table public.initiatives to anon, authenticated;

grant insert, delete on table public.spaces to authenticated;
grant insert, delete on table public.initiatives to authenticated;

grant update on table public.spaces to authenticated;
grant update on table public.initiatives to authenticated;

create view public.directory_entries
with (security_invoker = true)
as
select * from public.spaces
union all
select * from public.initiatives;

grant select on table public.directory_entries to anon, authenticated;

alter table public.organization_photos
  drop constraint if exists organization_photos_organization_id_fkey;

alter table public.saved_organizations
  drop constraint if exists saved_organizations_organization_id_fkey;

alter table public.organization_claims
  drop constraint if exists organization_claims_organization_id_fkey;

alter table public.organization_ownership_events
  drop constraint if exists organization_ownership_events_organization_id_fkey;

drop policy if exists "organization_claims_insert_own" on public.organization_claims;
create policy "organization_claims_insert_own"
on public.organization_claims
for insert
to authenticated
with check (
  claimant_user_id = (select auth.uid())
  and status = 'pending'
  and exists (
    select 1
    from public.directory_entries
    where directory_entries.id = organization_claims.organization_id
      and directory_entries.status = 'approved'
      and directory_entries.owner_user_id is null
  )
);

drop policy if exists "saved_organizations_insert_own" on public.saved_organizations;
create policy "saved_organizations_insert_own"
on public.saved_organizations
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.directory_entries
    where directory_entries.id = saved_organizations.organization_id
      and directory_entries.status = 'approved'
  )
);

create or replace function private.directory_entry_exists_for_photo(
  entry_id uuid,
  entry_submitter_id uuid
)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.directory_entries
    where id = entry_id
      and submitter_id = entry_submitter_id
      and status = 'pending_review'
  );
$$;

drop trigger if exists org_photos_enforce_limit on public.organization_photos;
create or replace function private.enforce_org_photo_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (
    select count(*) from public.organization_photos
    where organization_id = new.organization_id
  ) >= 3 then
    raise exception 'A submission can have at most three photos';
  end if;

  if not (select private.directory_entry_exists_for_photo(new.organization_id, new.submitter_id)) then
    raise exception 'Photos can only be added to an owned pending submission';
  end if;

  return new;
end;
$$;

create trigger org_photos_enforce_limit
before insert on public.organization_photos
for each row execute function private.enforce_org_photo_limit();

revoke all on function private.directory_entry_exists_for_photo(uuid, uuid) from public;
revoke all on function private.enforce_org_photo_limit() from public;

drop policy if exists "org_photos_insert_own_draft" on public.organization_photos;
create policy "org_photos_insert_own_draft"
on public.organization_photos
for insert
to authenticated
with check (
  (select auth.uid()) = submitter_id
  and (select private.directory_entry_exists_for_photo(organization_id, submitter_id))
);

drop policy if exists "org_photos_delete_own_draft" on public.organization_photos;
create policy "org_photos_delete_own_draft"
on public.organization_photos
for delete
to authenticated
using (
  (select auth.uid()) = submitter_id
  and (select private.directory_entry_exists_for_photo(organization_id, submitter_id))
);

drop policy if exists "org_photo_objects_insert_own_draft" on storage.objects;
create policy "org_photo_objects_insert_own_draft"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'submission-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and (
    select private.directory_entry_exists_for_photo(
      ((storage.foldername(objects.name))[2])::uuid,
      (select auth.uid())
    )
  )
);

drop policy if exists "org_photo_objects_delete_own_draft" on storage.objects;
create policy "org_photo_objects_delete_own_draft"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'submission-photos'
  and owner_id = (select auth.uid()::text)
  and (
    select private.directory_entry_exists_for_photo(
      ((storage.foldername(objects.name))[2])::uuid,
      (select auth.uid())
    )
  )
);

create or replace function private.approve_directory_entry(entry_id uuid)
returns public.directory_entries
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.directory_entries;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  update public.spaces
  set status = 'approved', updated_at = now()
  where id = entry_id and status = 'pending_review'
  returning * into result;

  if result.id is not null then
    return result;
  end if;

  update public.initiatives
  set status = 'approved', updated_at = now()
  where id = entry_id and status = 'pending_review'
  returning * into result;

  if result.id is null then
    raise exception 'Entry not found or not pending review';
  end if;

  return result;
end;
$$;

create or replace function private.reject_directory_entry(entry_id uuid)
returns public.directory_entries
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.directory_entries;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  update public.spaces
  set status = 'rejected', updated_at = now()
  where id = entry_id and status = 'pending_review'
  returning * into result;

  if result.id is not null then
    return result;
  end if;

  update public.initiatives
  set status = 'rejected', updated_at = now()
  where id = entry_id and status = 'pending_review'
  returning * into result;

  if result.id is null then
    raise exception 'Entry not found or not pending review';
  end if;

  return result;
end;
$$;

drop function if exists public.approve_organization(uuid);
create function public.approve_organization(org_id uuid)
returns public.directory_entries
language sql
security definer
set search_path = ''
as $$
  select * from private.approve_directory_entry(org_id);
$$;

drop function if exists public.reject_organization(uuid);
create function public.reject_organization(org_id uuid)
returns public.directory_entries
language sql
security definer
set search_path = ''
as $$
  select * from private.reject_directory_entry(org_id);
$$;

revoke all on function private.approve_directory_entry(uuid) from public;
revoke all on function private.reject_directory_entry(uuid) from public;
revoke all on function public.approve_organization(uuid) from public;
revoke all on function public.reject_organization(uuid) from public;
grant execute on function public.approve_organization(uuid) to authenticated;
grant execute on function public.reject_organization(uuid) to authenticated;

drop function if exists public.review_organization_claim(uuid, text, text);
create function public.review_organization_claim(
  claim_id uuid,
  decision text,
  reviewer_note text default null
)
returns public.organization_claims
language plpgsql
security definer
set search_path = ''
as $$
declare
  claim public.organization_claims;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  if decision not in ('approved', 'rejected', 'needs_information') then
    raise exception 'Invalid claim decision';
  end if;

  select *
  into claim
  from public.organization_claims
  where id = claim_id
    and status in ('pending', 'needs_information')
  for update;

  if claim.id is null then
    raise exception 'Claim not found or already reviewed';
  end if;

  if decision = 'approved' then
    update public.spaces
    set owner_user_id = claim.claimant_user_id
    where id = claim.organization_id
      and owner_user_id is null;

    if not found then
      update public.initiatives
      set owner_user_id = claim.claimant_user_id
      where id = claim.organization_id
        and owner_user_id is null;
    end if;
  end if;

  update public.organization_claims
  set
    status = decision::public.organization_claim_status,
    reviewed_by = (select auth.uid()),
    reviewed_at = now(),
    review_note = reviewer_note
  where id = claim.id
  returning * into claim;

  insert into public.organization_ownership_events (
    organization_id,
    event_type,
    actor_user_id,
    subject_user_id,
    claim_id,
    note
  )
  values (
    claim.organization_id,
    case
      when decision = 'approved' then 'claim_approved'
      when decision = 'rejected' then 'claim_rejected'
      else 'claim_needs_information'
    end,
    (select auth.uid()),
    claim.claimant_user_id,
    claim.id,
    reviewer_note
  );

  return claim;
end;
$$;

drop function if exists public.relinquish_organization_ownership(uuid);
create function public.relinquish_organization_ownership(org_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_owner uuid;
begin
  current_owner := (select auth.uid());

  if current_owner is null then
    raise exception 'Authentication required';
  end if;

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
    raise exception 'Organization not found or not owned by current user';
  end if;

  insert into public.organization_ownership_events (
    organization_id, event_type, actor_user_id, subject_user_id
  )
  values (org_id, 'ownership_relinquished', current_owner, current_owner);
end;
$$;

revoke all on function public.review_organization_claim(uuid, text, text) from public;
grant execute on function public.review_organization_claim(uuid, text, text) to authenticated;
revoke all on function public.relinquish_organization_ownership(uuid) from public;
grant execute on function public.relinquish_organization_ownership(uuid) to authenticated;

create or replace function private.can_update_directory_entry_logo(entry_id uuid)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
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

create or replace function public.set_organization_logo(
  org_id uuid,
  _logo_object_path text,
  _logo_original_name text,
  _logo_mime_type text,
  _logo_byte_size bigint
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select private.can_update_directory_entry_logo(org_id)) then
    raise exception 'Not allowed to update organization logo.';
  end if;

  update public.spaces
  set
    logo_object_path = _logo_object_path,
    logo_original_name = _logo_original_name,
    logo_mime_type = _logo_mime_type,
    logo_byte_size = _logo_byte_size
  where id = org_id;

  if not found then
    update public.initiatives
    set
      logo_object_path = _logo_object_path,
      logo_original_name = _logo_original_name,
      logo_mime_type = _logo_mime_type,
      logo_byte_size = _logo_byte_size
    where id = org_id;
  end if;
end;
$$;

create or replace function public.clear_organization_logo(org_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select private.can_update_directory_entry_logo(org_id)) then
    raise exception 'Not allowed to update organization logo.';
  end if;

  update public.spaces
  set
    logo_object_path = null,
    logo_original_name = null,
    logo_mime_type = null,
    logo_byte_size = null
  where id = org_id;

  if not found then
    update public.initiatives
    set
      logo_object_path = null,
      logo_original_name = null,
      logo_mime_type = null,
      logo_byte_size = null
    where id = org_id;
  end if;
end;
$$;

revoke all on function private.can_update_directory_entry_logo(uuid) from public;
revoke all on function public.set_organization_logo(uuid, text, text, text, bigint) from public;
revoke all on function public.set_organization_logo(uuid, text, text, text, bigint) from anon;
grant execute on function public.set_organization_logo(uuid, text, text, text, bigint) to authenticated;
revoke all on function public.clear_organization_logo(uuid) from public;
revoke all on function public.clear_organization_logo(uuid) from anon;
grant execute on function public.clear_organization_logo(uuid) to authenticated;

comment on table public.spaces is
  'Independent records for local places, hubs, groups, or units discovered primarily as a place or participation point.';

comment on table public.initiatives is
  'Independent records for initiatives, networks, programs, umbrella profiles, or purpose-led participation paths.';

comment on view public.directory_entries is
  'Read-only union of spaces and initiatives for discovery and profile queries.';
