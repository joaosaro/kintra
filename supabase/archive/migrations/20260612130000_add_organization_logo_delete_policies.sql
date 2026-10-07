-- Allow draft owners and curators to delete organization logo objects

drop policy if exists "organization_logo_objects_delete_own_draft"
  on storage.objects;

create policy "organization_logo_objects_delete_own_draft"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'submission-photos'
  and (storage.foldername(objects.name))[3] = 'logo'
  and owner_id = (select auth.uid()::text)
  and exists (
    select 1
    from public.organizations
    where organizations.id::text = (storage.foldername(objects.name))[2]
      and organizations.submitter_id = (select auth.uid())
      and organizations.status = 'draft'
      and organizations.logo_object_path = objects.name
  )
);

drop policy if exists "organization_logo_objects_delete_curator"
  on storage.objects;

create policy "organization_logo_objects_delete_curator"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'submission-photos'
  and (storage.foldername(objects.name))[3] = 'logo'
  and (select private.has_role('curator'::public.app_role))
  and exists (
    select 1
    from public.organizations
    where organizations.id::text = (storage.foldername(objects.name))[2]
      and organizations.status in ('pending_review', 'approved')
      and organizations.logo_object_path = objects.name
  )
);
