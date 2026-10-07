alter table public.organizations
  add column if not exists organization_legal_form text,
  add column if not exists organization_type text;

update public.organizations
set organization_legal_form = case
  when organization_legal_form is not null then organization_legal_form
  when tags @> array['registered-association']::text[]
    or slug ilike '%association%'
    or name ilike '%association%' then 'association'
  when tags @> array['cooperative']::text[]
    or slug ilike '%cooperat%'
    or name ilike '%cooperat%' then 'cooperative'
  when tags @> array['informal-collective']::text[]
    or slug ilike '%collective%'
    or name ilike '%collective%' then 'informal'
  else 'informal'
end;

update public.organizations
set organization_type = null
where organization_type is not null
  and organization_type not in ('space', 'initiative');

alter table public.organizations
  drop constraint if exists organizations_organization_legal_form_check,
  drop constraint if exists organizations_organization_type_check;

alter table public.organizations
  add constraint organizations_organization_legal_form_check
    check (organization_legal_form in ('association', 'cooperative', 'informal')),
  add constraint organizations_organization_type_check
    check (organization_type is null or organization_type in ('space', 'initiative'));

update public.organizations
set status = 'archived',
    updated_at = now()
where status = 'draft';

alter table public.organizations
  drop constraint if exists organizations_status_check;

alter table public.organizations
  add constraint organizations_status_check
    check (status in ('pending_review', 'approved', 'rejected', 'archived'));

alter table public.organizations
  alter column organization_legal_form set not null;

drop policy if exists "organizations_insert_own_draft" on public.organizations;
drop policy if exists "organizations_update_own_draft" on public.organizations;
drop policy if exists "organizations_delete_own_draft" on public.organizations;

create policy "organizations_insert_own_pending_review"
on public.organizations
for insert
to authenticated
with check (
  (select auth.uid()) = submitter_id
  and status = 'pending_review'
);

create policy "organizations_update_own_pending_review"
on public.organizations
for update
to authenticated
using (
  (select auth.uid()) = submitter_id
  and status = 'pending_review'
)
with check (
  (select auth.uid()) = submitter_id
  and status = 'pending_review'
);

create policy "organizations_delete_own_pending_review"
on public.organizations
for delete
to authenticated
using (
  (select auth.uid()) = submitter_id
  and status = 'pending_review'
);

grant update (
  name, description, primary_category, categories, city, neighborhood,
  address, website_url, latitude, longitude, location_visibility,
  organization_legal_form, organization_type,
  contact_email, submitter_relationship, source_url, supporting_note
) on table public.organizations to authenticated;

drop policy if exists "org_photos_insert_own_draft" on public.organization_photos;
drop policy if exists "org_photos_delete_own_draft" on public.organization_photos;

create policy "org_photos_insert_own_pending_review"
on public.organization_photos
for insert
to authenticated
with check (
  (select auth.uid()) = submitter_id
  and exists (
    select 1 from public.organizations
    where organizations.id = organization_photos.organization_id
      and organizations.submitter_id = (select auth.uid())
      and organizations.status = 'pending_review'
  )
);

create policy "org_photos_delete_own_pending_review"
on public.organization_photos
for delete
to authenticated
using (
  (select auth.uid()) = submitter_id
  and exists (
    select 1 from public.organizations
    where organizations.id = organization_photos.organization_id
      and organizations.submitter_id = (select auth.uid())
      and organizations.status = 'pending_review'
  )
);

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
        and status = 'pending_review'
    )
    or (select private.has_role('curator'::public.app_role))
  ) then
    raise exception 'Photos can only be added to an owned pending review submission or by a curator';
  end if;

  return new;
end;
$$;

drop policy if exists "org_photo_objects_insert_own_draft" on storage.objects;
drop policy if exists "org_photo_objects_delete_own_draft" on storage.objects;

create policy "org_photo_objects_insert_own_pending_review"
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
      and organizations.status = 'pending_review'
  )
);

create policy "org_photo_objects_delete_own_pending_review"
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
      and organizations.status = 'pending_review'
  )
);

drop policy if exists "organization_logo_objects_delete_own_draft" on storage.objects;

create policy "organization_logo_objects_delete_own_pending_review"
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
      and organizations.status = 'pending_review'
      and organizations.logo_object_path = objects.name
  )
);

create or replace function public.set_organization_logo(
  org_id uuid,
  _logo_object_path text,
  _logo_original_name text,
  _logo_mime_type text,
  _logo_byte_size bigint
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.organizations
    where organizations.id = org_id
      and (
        (
          organizations.status = 'pending_review'
          and organizations.submitter_id = (select auth.uid())
        )
        or (
          organizations.status in ('pending_review', 'approved')
          and (select private.has_role('curator'::public.app_role))
        )
      )
  ) then
    raise exception 'Not allowed to update organization logo.';
  end if;

  update public.organizations
  set
    logo_object_path = _logo_object_path,
    logo_original_name = _logo_original_name,
    logo_mime_type = _logo_mime_type,
    logo_byte_size = _logo_byte_size
  where id = org_id;
end;
$$;

create or replace function public.clear_organization_logo(org_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1
    from public.organizations
    where organizations.id = org_id
      and (
        (
          organizations.status = 'pending_review'
          and organizations.submitter_id = (select auth.uid())
        )
        or (
          organizations.status in ('pending_review', 'approved')
          and (select private.has_role('curator'::public.app_role))
        )
      )
  ) then
    raise exception 'Not allowed to update organization logo.';
  end if;

  update public.organizations
  set
    logo_object_path = null,
    logo_original_name = null,
    logo_mime_type = null,
    logo_byte_size = null
  where id = org_id;
end;
$$;

drop function if exists public.submit_organization(uuid);
drop function if exists public.submit_organization(uuid, text);
