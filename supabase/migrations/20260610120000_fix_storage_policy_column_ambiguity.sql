-- Fix column ambiguity in storage INSERT/DELETE policies.
-- Inside the EXISTS subquery that references public.organizations,
-- unqualified `name` was resolved to organizations.name (the display name)
-- instead of storage.objects.name (the object path). Using objects.name
-- explicitly corrects the lookup.

drop policy if exists "org_photo_objects_insert_own_draft" on storage.objects;
drop policy if exists "org_photo_objects_delete_own_draft" on storage.objects;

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
