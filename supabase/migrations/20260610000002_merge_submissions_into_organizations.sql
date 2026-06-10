-- =============================================================
-- Drop functions that reference submissions table
-- =============================================================
drop function if exists public.submit_submission(uuid) cascade;
drop function if exists public.approve_submission(uuid) cascade;
drop function if exists public.reject_submission(uuid) cascade;

-- =============================================================
-- Drop storage policies that reference submissions table
-- =============================================================
drop policy if exists "submission_photo_objects_select_own_or_admin" on storage.objects;
drop policy if exists "submission_photo_objects_insert_own_draft" on storage.objects;
drop policy if exists "submission_photo_objects_delete_own_draft" on storage.objects;

-- =============================================================
-- Drop submissions and photos tables (data loss is acceptable in dev)
-- =============================================================
drop table if exists public.submission_photos cascade;
drop table if exists public.submissions cascade;
drop type if exists public.submission_status cascade;
drop type if exists public.location_visibility cascade;

-- =============================================================
-- Extend organizations table with status + submitter metadata
-- =============================================================

-- Status (seeded orgs default to 'approved')
alter table public.organizations
  add column if not exists status text not null default 'approved'
    check (status in ('draft', 'pending_review', 'approved', 'rejected', 'archived'));

-- Submitter metadata (null for curator-seeded orgs)
alter table public.organizations
  add column if not exists submitter_id uuid references auth.users(id) on delete set null,
  add column if not exists contact_email text not null default '',
  add column if not exists submitter_relationship text not null default '',
  add column if not exists source_url text,
  add column if not exists supporting_note text,
  add column if not exists location_visibility text
    check (location_visibility in ('exact', 'approximate', 'neighborhood_only')),
  add column if not exists submitted_at timestamptz;

-- Drafts don't have a slug yet; curators assign one when approving
alter table public.organizations alter column slug drop not null;

-- Category filled progressively; may be null in draft
alter table public.organizations alter column primary_category drop not null;
alter table public.organizations drop constraint if exists organizations_primary_category_check;
alter table public.organizations add constraint organizations_primary_category_check check (
  primary_category is null or primary_category in (
    'food', 'culture', 'environment', 'housing',
    'education', 'mobility', 'health', 'other'
  )
);

-- =============================================================
-- Update RLS policies on organizations
-- =============================================================
drop policy if exists "organizations_select_all" on public.organizations;

-- Anon and authenticated: only approved orgs (+ own drafts + curators see all)
drop policy if exists "organizations_select_approved_or_own" on public.organizations;
create policy "organizations_select_approved_or_own"
on public.organizations
for select
using (
  status = 'approved'
  or ((select auth.uid()) is not null and (select auth.uid()) = submitter_id)
  or (select private.has_role('curator'::public.app_role))
);

-- Submitters may insert their own drafts
drop policy if exists "organizations_insert_own_draft" on public.organizations;
create policy "organizations_insert_own_draft"
on public.organizations
for insert
to authenticated
with check (
  (select auth.uid()) = submitter_id
  and status = 'draft'
);

-- Submitters may update their own unsent drafts
drop policy if exists "organizations_update_own_draft" on public.organizations;
create policy "organizations_update_own_draft"
on public.organizations
for update
to authenticated
using (
  (select auth.uid()) = submitter_id
  and status = 'draft'
)
with check (
  (select auth.uid()) = submitter_id
  and status = 'draft'
  and submitted_at is null
);

-- Submitters may delete their own drafts
drop policy if exists "organizations_delete_own_draft" on public.organizations;
create policy "organizations_delete_own_draft"
on public.organizations
for delete
to authenticated
using (
  (select auth.uid()) = submitter_id
  and status = 'draft'
);

-- Grant row-level write permissions to authenticated users
grant insert on table public.organizations to authenticated;
grant delete on table public.organizations to authenticated;
grant update (
  name, description, primary_category, categories, city, neighborhood,
  address, website_url, latitude, longitude, location_visibility,
  contact_email, submitter_relationship, source_url, supporting_note
) on table public.organizations to authenticated;

-- =============================================================
-- Organization photos (replaces submission_photos)
-- =============================================================
create table if not exists public.organization_photos (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  submitter_id uuid not null references auth.users (id) on delete cascade,
  object_path text not null unique,
  original_name text not null,
  mime_type text not null,
  byte_size bigint not null check (byte_size > 0 and byte_size <= 10485760),
  sort_order smallint not null check (sort_order between 0 and 2),
  created_at timestamptz not null default now(),
  unique (organization_id, sort_order)
);

create index if not exists organization_photos_org_idx on public.organization_photos (organization_id, sort_order);
create index if not exists organization_photos_submitter_idx on public.organization_photos (submitter_id);

alter table public.organization_photos enable row level security;

revoke all on table public.organization_photos from anon;
revoke all on table public.organization_photos from authenticated;
grant select, insert, delete on table public.organization_photos to authenticated;

drop policy if exists "org_photos_select_own_or_curator" on public.organization_photos;
create policy "org_photos_select_own_or_curator"
on public.organization_photos
for select
to authenticated
using (
  (select auth.uid()) = submitter_id
  or (select private.has_role('curator'::public.app_role))
);

drop policy if exists "org_photos_insert_own_draft" on public.organization_photos;
create policy "org_photos_insert_own_draft"
on public.organization_photos
for insert
to authenticated
with check (
  (select auth.uid()) = submitter_id
  and exists (
    select 1 from public.organizations
    where organizations.id = organization_photos.organization_id
      and organizations.submitter_id = (select auth.uid())
      and organizations.status = 'draft'
  )
);

drop policy if exists "org_photos_delete_own_draft" on public.organization_photos;
create policy "org_photos_delete_own_draft"
on public.organization_photos
for delete
to authenticated
using (
  (select auth.uid()) = submitter_id
  and exists (
    select 1 from public.organizations
    where organizations.id = organization_photos.organization_id
      and organizations.submitter_id = (select auth.uid())
      and organizations.status = 'draft'
  )
);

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

  if not exists (
    select 1 from public.organizations
    where id = new.organization_id
      and submitter_id = new.submitter_id
      and status = 'draft'
  ) then
    raise exception 'Photos can only be added to an owned draft';
  end if;

  return new;
end;
$$;

revoke all on function private.enforce_org_photo_limit() from public;

drop trigger if exists org_photos_enforce_limit on public.organization_photos;
create trigger org_photos_enforce_limit
before insert on public.organization_photos
for each row execute function private.enforce_org_photo_limit();

-- =============================================================
-- Storage policies for submission-photos bucket (now org-scoped)
-- =============================================================
drop policy if exists "org_photo_objects_select_own_or_curator" on storage.objects;
create policy "org_photo_objects_select_own_or_curator"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'submission-photos'
  and (
    owner_id = (select auth.uid()::text)
    or (select private.has_role('curator'::public.app_role))
  )
);

drop policy if exists "org_photo_objects_insert_own_draft" on storage.objects;
create policy "org_photo_objects_insert_own_draft"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'submission-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and exists (
    select 1 from public.organizations
    where organizations.id::text = (storage.foldername(objects.name))[2]
      and organizations.submitter_id = (select auth.uid())
      and organizations.status = 'draft'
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
  and exists (
    select 1 from public.organizations
    where organizations.id::text = (storage.foldername(objects.name))[2]
      and organizations.submitter_id = (select auth.uid())
      and organizations.status = 'draft'
  )
);

-- =============================================================
-- Security-definer functions (submit / approve / reject)
-- =============================================================

-- submit_organization: draft → pending_review (validates completeness)
create or replace function public.submit_organization(org_id uuid)
returns public.organizations
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.organizations;
begin
  update public.organizations
  set
    status = 'pending_review',
    submitted_at = now(),
    updated_at = now()
  where id = org_id
    and submitter_id = (select auth.uid())
    and status = 'draft'
    and nullif(btrim(name), '') is not null
    and nullif(btrim(description), '') is not null
    and primary_category is not null
    and nullif(btrim(neighborhood), '') is not null
    and location_visibility is not null
    and nullif(btrim(contact_email), '') is not null
    and nullif(btrim(website_url), '') is not null
    and nullif(btrim(submitter_relationship), '') is not null
    and (
      nullif(btrim(coalesce(source_url, '')), '') is not null
      or nullif(btrim(coalesce(supporting_note, '')), '') is not null
    )
    and (
      (
        location_visibility = 'exact'
        and nullif(btrim(address), '') is not null
        and latitude is not null
        and longitude is not null
      )
      or (
        location_visibility = 'approximate'
        and latitude is not null
        and longitude is not null
      )
      or location_visibility = 'neighborhood_only'
    )
  returning * into result;

  if result.id is null then
    raise exception 'Organization is incomplete, unavailable, or not editable';
  end if;

  return result;
end;
$$;

revoke all on function public.submit_organization(uuid) from public;
grant execute on function public.submit_organization(uuid) to authenticated;

-- approve_organization: pending_review → approved
create or replace function public.approve_organization(org_id uuid)
returns public.organizations
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.organizations;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  update public.organizations
  set status = 'approved', updated_at = now()
  where id = org_id and status = 'pending_review'
  returning * into result;

  if result.id is null then
    raise exception 'Organization not found or not pending review';
  end if;

  return result;
end;
$$;

revoke all on function public.approve_organization(uuid) from public;
grant execute on function public.approve_organization(uuid) to authenticated;

-- reject_organization: pending_review → rejected
create or replace function public.reject_organization(org_id uuid)
returns public.organizations
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.organizations;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  update public.organizations
  set status = 'rejected', updated_at = now()
  where id = org_id and status = 'pending_review'
  returning * into result;

  if result.id is null then
    raise exception 'Organization not found or not pending review';
  end if;

  return result;
end;
$$;

revoke all on function public.reject_organization(uuid) from public;
grant execute on function public.reject_organization(uuid) to authenticated;
