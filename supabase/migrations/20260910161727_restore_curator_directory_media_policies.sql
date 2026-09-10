-- The directory split recreated contributor-owned media policies but dropped
-- the curator policies that allow media changes on pending and approved
-- entries. Restore those policies against the split directory model.

grant execute on function private.can_update_directory_entry_logo(uuid)
to authenticated;

drop policy if exists "org_photo_objects_insert_curator" on storage.objects;
create policy "org_photo_objects_insert_curator"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'submission-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and (select private.has_role('curator'::public.app_role))
  and (
    select private.can_update_directory_entry_logo(
      ((storage.foldername(objects.name))[2])::uuid
    )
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
  and (
    select private.can_update_directory_entry_logo(
      ((storage.foldername(objects.name))[2])::uuid
    )
  )
);

drop policy if exists "spaces_photos_insert_curator" on public.spaces_photos;
create policy "spaces_photos_insert_curator"
on public.spaces_photos
for insert
to authenticated
with check (
  submitter_id = (select auth.uid())
  and (select private.has_role('curator'::public.app_role))
  and (select private.can_update_directory_entry_logo(space_id))
);

drop policy if exists "initiatives_photos_insert_curator" on public.initiatives_photos;
create policy "initiatives_photos_insert_curator"
on public.initiatives_photos
for insert
to authenticated
with check (
  submitter_id = (select auth.uid())
  and (select private.has_role('curator'::public.app_role))
  and (select private.can_update_directory_entry_logo(initiative_id))
);

drop policy if exists "spaces_photos_delete_curator" on public.spaces_photos;
create policy "spaces_photos_delete_curator"
on public.spaces_photos
for delete
to authenticated
using (
  (select private.has_role('curator'::public.app_role))
  and (select private.can_update_directory_entry_logo(space_id))
);

drop policy if exists "initiatives_photos_delete_curator" on public.initiatives_photos;
create policy "initiatives_photos_delete_curator"
on public.initiatives_photos
for delete
to authenticated
using (
  (select private.has_role('curator'::public.app_role))
  and (select private.can_update_directory_entry_logo(initiative_id))
);

create or replace function private.enforce_space_photo_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (
    select count(*) from public.spaces_photos
    where space_id = new.space_id
  ) >= 3 then
    raise exception 'A submission can have at most three photos';
  end if;

  if not (select private.can_update_directory_entry_logo(new.space_id)) then
    raise exception 'Photos can only be added to an editable directory entry';
  end if;

  return new;
end;
$$;

create or replace function private.enforce_initiative_photo_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (
    select count(*) from public.initiatives_photos
    where initiative_id = new.initiative_id
  ) >= 3 then
    raise exception 'A submission can have at most three photos';
  end if;

  if not (select private.can_update_directory_entry_logo(new.initiative_id)) then
    raise exception 'Photos can only be added to an editable directory entry';
  end if;

  return new;
end;
$$;
