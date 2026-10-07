alter table public.organizations
  add column logo_object_path text,
  add column logo_original_name text,
  add column logo_mime_type text,
  add column logo_byte_size bigint,
  add constraint organizations_logo_mime_type_check check (
    logo_mime_type is null
    or logo_mime_type in ('image/jpeg', 'image/png', 'image/webp')
  ),
  add constraint organizations_logo_byte_size_check check (
    logo_byte_size is null
    or logo_byte_size between 1 and 2097152
  ),
  add constraint organizations_logo_metadata_complete_check check (
    (
      logo_object_path is null
      and logo_original_name is null
      and logo_mime_type is null
      and logo_byte_size is null
    )
    or (
      logo_object_path is not null
      and logo_original_name is not null
      and logo_mime_type is not null
      and logo_byte_size is not null
    )
  );

grant update (
  logo_object_path,
  logo_original_name,
  logo_mime_type,
  logo_byte_size
) on table public.organizations to authenticated;

drop policy if exists "organization_logo_objects_select_approved"
  on storage.objects;

create policy "organization_logo_objects_select_approved"
on storage.objects
for select
to anon, authenticated
using (
  bucket_id = 'submission-photos'
  and (storage.foldername(objects.name))[3] = 'logo'
  and exists (
    select 1
    from public.organizations
    where organizations.id::text = (storage.foldername(objects.name))[2]
      and organizations.logo_object_path = objects.name
      and organizations.status = 'approved'
  )
);

comment on column public.organizations.logo_object_path is
  'Private Supabase Storage object path for the current organization logo.';
