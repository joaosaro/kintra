-- The spaces/initiatives split dropped the storage SELECT policy that depended
-- on public.organizations. Restore public reads without exposing media attached
-- only to pending, rejected, or archived directory entries.

create or replace function private.is_public_directory_media(object_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    exists (
      select 1
      from public.spaces
      where spaces.status = 'approved'
        and spaces.logo_object_path = object_name
    )
    or exists (
      select 1
      from public.initiatives
      where initiatives.status = 'approved'
        and initiatives.logo_object_path = object_name
    )
    or exists (
      select 1
      from public.umbrella_organizations
      where umbrella_organizations.status = 'approved'
        and umbrella_organizations.logo_object_path = object_name
    )
    or exists (
      select 1
      from public.spaces_photos
      join public.spaces on spaces.id = spaces_photos.space_id
      where spaces.status = 'approved'
        and spaces_photos.object_path = object_name
    )
    or exists (
      select 1
      from public.initiatives_photos
      join public.initiatives on initiatives.id = initiatives_photos.initiative_id
      where initiatives.status = 'approved'
        and initiatives_photos.object_path = object_name
    );
$$;

revoke all on function private.is_public_directory_media(text) from public;
grant execute on function private.is_public_directory_media(text) to anon, authenticated;

drop policy if exists "directory_media_objects_select_approved" on storage.objects;
create policy "directory_media_objects_select_approved"
on storage.objects
for select
to anon, authenticated
using (
  bucket_id = 'submission-photos'
  and (select private.is_public_directory_media(objects.name))
);
