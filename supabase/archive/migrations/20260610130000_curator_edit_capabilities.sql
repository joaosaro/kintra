-- =============================================================
-- Allow curators to edit pending_review organizations
-- =============================================================

-- Curators may update any pending_review organization
drop policy if exists "organizations_update_curator" on public.organizations;
create policy "organizations_update_curator"
on public.organizations
for update
to authenticated
using (
  status = 'pending_review'
  and (select private.has_role('curator'::public.app_role))
)
with check (
  status = 'pending_review'
  and (select private.has_role('curator'::public.app_role))
);

-- Grant slug + acronym column updates to authenticated (RLS still guards who can)
grant update (slug, acronym) on table public.organizations to authenticated;

-- =============================================================
-- Allow curators to manage photos on pending_review orgs
-- =============================================================

drop policy if exists "org_photos_insert_curator" on public.organization_photos;
create policy "org_photos_insert_curator"
on public.organization_photos
for insert
to authenticated
with check (
  (select private.has_role('curator'::public.app_role))
  and exists (
    select 1 from public.organizations
    where organizations.id = organization_photos.organization_id
      and organizations.status = 'pending_review'
  )
);

drop policy if exists "org_photos_delete_curator" on public.organization_photos;
create policy "org_photos_delete_curator"
on public.organization_photos
for delete
to authenticated
using (
  (select private.has_role('curator'::public.app_role))
  and exists (
    select 1 from public.organizations
    where organizations.id = organization_photos.organization_id
      and organizations.status = 'pending_review'
  )
);

-- =============================================================
-- Update photo trigger to allow curator inserts
-- =============================================================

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

  if not (
    exists (
      select 1 from public.organizations
      where id = new.organization_id
        and submitter_id = new.submitter_id
        and status = 'draft'
    )
    or (select private.has_role('curator'::public.app_role))
  ) then
    raise exception 'Photos can only be added to an owned draft or by a curator';
  end if;

  return new;
end;
$$;

revoke all on function private.enforce_org_photo_limit() from public;

-- =============================================================
-- Storage policies for curator photo upload/delete
-- =============================================================

drop policy if exists "org_photo_objects_insert_curator" on storage.objects;
create policy "org_photo_objects_insert_curator"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'submission-photos'
  and (select private.has_role('curator'::public.app_role))
  and exists (
    select 1 from public.organizations
    where organizations.id::text = (storage.foldername(objects.name))[2]
      and organizations.status = 'pending_review'
  )
);

drop policy if exists "org_photo_objects_delete_curator" on storage.objects;
create policy "org_photo_objects_delete_curator"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'submission-photos'
  and (select private.has_role('curator'::public.app_role))
  and exists (
    select 1 from public.organizations
    where organizations.id::text = (storage.foldername(objects.name))[2]
      and organizations.status = 'pending_review'
  )
);

-- =============================================================
-- Update submit_organization to accept and set a slug
-- =============================================================

create or replace function public.submit_organization(org_id uuid, org_slug text default null)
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
    slug = coalesce(org_slug, slug),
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

revoke all on function public.submit_organization(uuid, text) from public;
grant execute on function public.submit_organization(uuid, text) to authenticated;

-- =============================================================
-- Require non-null slug before approving
-- =============================================================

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

  if not exists (
    select 1 from public.organizations
    where id = org_id
      and status = 'pending_review'
      and slug is not null
      and btrim(slug) <> ''
  ) then
    raise exception 'Organization must have a slug before it can be approved';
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
