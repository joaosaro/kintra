-- Verified owners of approved entries can manage logo and photos, like curators.

create or replace function private.is_directory_entry_owner(entry_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.directory_entries
    where id = entry_id
      and status = 'approved'
      and owner_user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_directory_entry_owner(uuid) from public;
grant all on function private.is_directory_entry_owner(uuid) to authenticated;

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
          status = 'approved'
          and owner_user_id = (select auth.uid())
        )
        or (
          status in ('pending_review', 'approved')
          and (select private.has_role('curator'::public.app_role))
        )
      )
  );
$$;

-- Storage objects
drop policy if exists "directory_media_objects_delete_editable" on storage.objects;
create policy "directory_media_objects_delete_editable"
on storage.objects
for delete
to authenticated
using (
  (bucket_id = 'submission-photos'::text)
  and (
    (
      (owner_id = (select (auth.uid())::text as uid))
      and (select private.directory_entry_exists_for_photo(((storage.foldername(objects.name))[2])::uuid, (select auth.uid() as uid)))
    )
    or (select private.can_update_directory_entry_logo(((storage.foldername(objects.name))[2])::uuid))
  )
);

drop policy if exists "directory_media_objects_insert_editable" on storage.objects;
create policy "directory_media_objects_insert_editable"
on storage.objects
for insert
to authenticated
with check (
  (bucket_id = 'submission-photos'::text)
  and ((storage.foldername(name))[1] = (select (auth.uid())::text as uid))
  and (
    (select private.directory_entry_exists_for_photo(((storage.foldername(objects.name))[2])::uuid, (select auth.uid() as uid)))
    or (select private.can_update_directory_entry_logo(((storage.foldername(objects.name))[2])::uuid))
  )
);

-- Photo rows
drop policy if exists "spaces_photos_insert_editable" on public.spaces_photos;
create policy "spaces_photos_insert_editable" on public.spaces_photos
for insert to authenticated
with check (
  submitter_id = (select auth.uid())
  and (
    (select private.directory_entry_exists_for_photo(space_id, (select auth.uid())))
    or (select private.can_update_directory_entry_logo(space_id))
  )
);

drop policy if exists "spaces_photos_delete_editable" on public.spaces_photos;
create policy "spaces_photos_delete_editable" on public.spaces_photos
for delete to authenticated
using (
  (
    submitter_id = (select auth.uid())
    and (select private.directory_entry_exists_for_photo(space_id, (select auth.uid())))
  )
  or (select private.can_update_directory_entry_logo(space_id))
);

drop policy if exists "spaces_photos_select_own_or_curator" on public.spaces_photos;
create policy "spaces_photos_select_own_or_curator" on public.spaces_photos
for select to authenticated
using (
  (select auth.uid()) = submitter_id
  or (select private.has_role('curator'::public.app_role))
  or (select private.is_directory_entry_owner(space_id))
);

drop policy if exists "initiatives_photos_insert_editable" on public.initiatives_photos;
create policy "initiatives_photos_insert_editable" on public.initiatives_photos
for insert to authenticated
with check (
  submitter_id = (select auth.uid())
  and (
    (select private.directory_entry_exists_for_photo(initiative_id, (select auth.uid())))
    or (select private.can_update_directory_entry_logo(initiative_id))
  )
);

drop policy if exists "initiatives_photos_delete_editable" on public.initiatives_photos;
create policy "initiatives_photos_delete_editable" on public.initiatives_photos
for delete to authenticated
using (
  (
    submitter_id = (select auth.uid())
    and (select private.directory_entry_exists_for_photo(initiative_id, (select auth.uid())))
  )
  or (select private.can_update_directory_entry_logo(initiative_id))
);

drop policy if exists "initiatives_photos_select_own_or_curator" on public.initiatives_photos;
create policy "initiatives_photos_select_own_or_curator" on public.initiatives_photos
for select to authenticated
using (
  (select auth.uid()) = submitter_id
  or (select private.has_role('curator'::public.app_role))
  or (select private.is_directory_entry_owner(initiative_id))
);

-- Owners of approved entries can edit them. private.protect_owner_managed_fields still stops
-- owners from changing status, slug, owner, submitter, acronym and the disclosure fields.
drop policy if exists "spaces_update_owner" on public.spaces;
create policy "spaces_update_owner" on public.spaces
for update to authenticated
using (status = 'approved' and owner_user_id = (select auth.uid()))
with check (status = 'approved' and owner_user_id = (select auth.uid()));

drop policy if exists "initiatives_update_owner" on public.initiatives;
create policy "initiatives_update_owner" on public.initiatives
for update to authenticated
using (status = 'approved' and owner_user_id = (select auth.uid()))
with check (status = 'approved' and owner_user_id = (select auth.uid()));
