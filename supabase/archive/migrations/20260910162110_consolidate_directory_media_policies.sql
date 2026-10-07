-- Keep one permissive policy per media operation while preserving both
-- contributor-owned pending edits and curator edits of pending/approved
-- directory entries.

drop policy if exists "org_photo_objects_insert_own_draft" on storage.objects;
drop policy if exists "org_photo_objects_insert_curator" on storage.objects;
drop policy if exists "directory_media_objects_insert_editable" on storage.objects;
create policy "directory_media_objects_insert_editable"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'submission-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and (
    (
      select private.directory_entry_exists_for_photo(
        ((storage.foldername(objects.name))[2])::uuid,
        (select auth.uid())
      )
    )
    or (
      (select private.has_role('curator'::public.app_role))
      and (
        select private.can_update_directory_entry_logo(
          ((storage.foldername(objects.name))[2])::uuid
        )
      )
    )
  )
);

drop policy if exists "org_photo_objects_delete_own_draft" on storage.objects;
drop policy if exists "org_photo_objects_delete_curator" on storage.objects;
drop policy if exists "directory_media_objects_delete_editable" on storage.objects;
create policy "directory_media_objects_delete_editable"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'submission-photos'
  and (
    (
      owner_id = (select auth.uid()::text)
      and (
        select private.directory_entry_exists_for_photo(
          ((storage.foldername(objects.name))[2])::uuid,
          (select auth.uid())
        )
      )
    )
    or (
      (select private.has_role('curator'::public.app_role))
      and (
        select private.can_update_directory_entry_logo(
          ((storage.foldername(objects.name))[2])::uuid
        )
      )
    )
  )
);

drop policy if exists "spaces_photos_insert_own_draft" on public.spaces_photos;
drop policy if exists "spaces_photos_insert_curator" on public.spaces_photos;
drop policy if exists "spaces_photos_insert_editable" on public.spaces_photos;
create policy "spaces_photos_insert_editable"
on public.spaces_photos
for insert
to authenticated
with check (
  submitter_id = (select auth.uid())
  and (
    (select private.directory_entry_exists_for_photo(space_id, (select auth.uid())))
    or (
      (select private.has_role('curator'::public.app_role))
      and (select private.can_update_directory_entry_logo(space_id))
    )
  )
);

drop policy if exists "initiatives_photos_insert_own_draft" on public.initiatives_photos;
drop policy if exists "initiatives_photos_insert_curator" on public.initiatives_photos;
drop policy if exists "initiatives_photos_insert_editable" on public.initiatives_photos;
create policy "initiatives_photos_insert_editable"
on public.initiatives_photos
for insert
to authenticated
with check (
  submitter_id = (select auth.uid())
  and (
    (select private.directory_entry_exists_for_photo(initiative_id, (select auth.uid())))
    or (
      (select private.has_role('curator'::public.app_role))
      and (select private.can_update_directory_entry_logo(initiative_id))
    )
  )
);

drop policy if exists "spaces_photos_delete_own_draft" on public.spaces_photos;
drop policy if exists "spaces_photos_delete_curator" on public.spaces_photos;
drop policy if exists "spaces_photos_delete_editable" on public.spaces_photos;
create policy "spaces_photos_delete_editable"
on public.spaces_photos
for delete
to authenticated
using (
  (
    submitter_id = (select auth.uid())
    and (select private.directory_entry_exists_for_photo(space_id, (select auth.uid())))
  )
  or (
    (select private.has_role('curator'::public.app_role))
    and (select private.can_update_directory_entry_logo(space_id))
  )
);

drop policy if exists "initiatives_photos_delete_own_draft" on public.initiatives_photos;
drop policy if exists "initiatives_photos_delete_curator" on public.initiatives_photos;
drop policy if exists "initiatives_photos_delete_editable" on public.initiatives_photos;
create policy "initiatives_photos_delete_editable"
on public.initiatives_photos
for delete
to authenticated
using (
  (
    submitter_id = (select auth.uid())
    and (select private.directory_entry_exists_for_photo(initiative_id, (select auth.uid())))
  )
  or (
    (select private.has_role('curator'::public.app_role))
    and (select private.can_update_directory_entry_logo(initiative_id))
  )
);
