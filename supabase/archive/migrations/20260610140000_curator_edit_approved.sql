-- =============================================================
-- Allow curators to edit approved organizations
-- =============================================================

-- Expand update policy to include approved orgs
drop policy if exists "organizations_update_curator" on public.organizations;
create policy "organizations_update_curator"
on public.organizations
for update
to authenticated
using (
  status in ('pending_review', 'approved')
  and (select private.has_role('curator'::public.app_role))
)
with check (
  status in ('pending_review', 'approved')
  and (select private.has_role('curator'::public.app_role))
);

-- Expand photo insert policy to include approved orgs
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
      and organizations.status in ('pending_review', 'approved')
  )
);

-- Expand photo delete policy to include approved orgs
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
      and organizations.status in ('pending_review', 'approved')
  )
);

-- Expand storage insert policy to include approved orgs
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
      and organizations.status in ('pending_review', 'approved')
  )
);

-- Expand storage delete policy to include approved orgs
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
      and organizations.status in ('pending_review', 'approved')
  )
);
