-- Let members upload their own profile picture.
--
-- profiles.display_name and profiles.avatar_url are seeded from the OAuth
-- identity by private.handle_new_user and are already member-editable. This adds
-- an avatars bucket so a member can replace the OAuth picture with an uploaded
-- one. Avatars are shown wherever profiles.avatar_url is rendered (site header,
-- organization connections), so the bucket is public-read; object names are
-- random UUIDs under the member's own folder. Uploads are re-encoded to WebP on
-- the server before they reach storage.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, '{image/webp}')
on conflict (id) do nothing;

drop policy if exists "avatar_objects_insert_own" on storage.objects;
create policy "avatar_objects_insert_own"
on storage.objects
for insert
to authenticated
with check (
  (bucket_id = 'avatars'::text)
  and ((storage.foldername(name))[1] = (select (auth.uid())::text as uid))
);

drop policy if exists "avatar_objects_select_own" on storage.objects;
create policy "avatar_objects_select_own"
on storage.objects
for select
to authenticated
using (
  (bucket_id = 'avatars'::text)
  and ((storage.foldername(name))[1] = (select (auth.uid())::text as uid))
);

drop policy if exists "avatar_objects_delete_own" on storage.objects;
create policy "avatar_objects_delete_own"
on storage.objects
for delete
to authenticated
using (
  (bucket_id = 'avatars'::text)
  and ((storage.foldername(name))[1] = (select (auth.uid())::text as uid))
);
