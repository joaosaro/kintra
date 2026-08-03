-- Repair mixed umbrella-organization migration states without assuming which
-- subset of the August 2-3 schema changes already landed.

create table if not exists public.umbrella_organizations (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  name text not null,
  acronym text,
  status text not null default 'approved'
    check (status in ('pending_review', 'approved', 'rejected', 'archived')),
  primary_category text check (
    primary_category is null or primary_category in (
      'food', 'culture', 'environment', 'housing', 'education',
      'boardgames', 'mobility', 'leisure', 'health', 'sports', 'other'
    )
  ),
  categories text[] not null default '{}'::text[],
  neighborhood text not null default '',
  city text not null default 'Lisbon',
  short_description text not null default '',
  description text not null default '',
  organization_legal_form text
    check (organization_legal_form is null or organization_legal_form in ('association', 'cooperative', 'informal')),
  address text not null default '',
  postal_code text not null default '',
  website_url text,
  email text,
  contact_email text not null default '',
  phone text,
  location_visibility text
    check (location_visibility is null or location_visibility in ('exact', 'approximate', 'neighborhood_only')),
  latitude double precision,
  longitude double precision,
  tags text[] not null default '{}'::text[],
  quote text,
  activity_label text,
  hours_label text,
  activities jsonb not null default '[]'::jsonb,
  support_options jsonb not null default '[]'::jsonb,
  recommendations jsonb not null default '[]'::jsonb,
  source_url text,
  supporting_note text,
  public_position_status public.public_position_status,
  public_position_text text,
  religious_affiliation_status public.religious_affiliation_status,
  religious_affiliation_text text,
  logo_object_path text,
  logo_original_name text,
  logo_mime_type text,
  logo_byte_size bigint check (logo_byte_size is null or logo_byte_size > 0),
  umbrella_aliases text[] not null default '{}'::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint umbrella_organizations_latitude_check check (latitude is null or latitude between -90 and 90),
  constraint umbrella_organizations_longitude_check check (longitude is null or longitude between -180 and 180)
);

alter table public.spaces
  add column if not exists umbrella_organization_id uuid,
  add column if not exists umbrella_relationship_label text,
  add column if not exists umbrella_sort_order integer not null default 0,
  add column if not exists umbrella_aliases text[] not null default '{}'::text[];

alter table public.initiatives
  add column if not exists umbrella_organization_id uuid,
  add column if not exists umbrella_relationship_label text,
  add column if not exists umbrella_sort_order integer not null default 0,
  add column if not exists umbrella_aliases text[] not null default '{}'::text[];

do $$
begin
  if exists (
    select 1
    from pg_trigger
    where tgname = 'spaces_protect_umbrella_managed_fields'
      and tgrelid = 'public.spaces'::regclass
  ) then
    alter table public.spaces disable trigger spaces_protect_umbrella_managed_fields;
  end if;

  if exists (
    select 1
    from pg_trigger
    where tgname = 'initiatives_protect_umbrella_managed_fields'
      and tgrelid = 'public.initiatives'::regclass
  ) then
    alter table public.initiatives disable trigger initiatives_protect_umbrella_managed_fields;
  end if;

  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'spaces'
      and column_name = 'is_umbrella'
  ) then
    execute $repair$
      insert into public.umbrella_organizations (
        id, slug, name, acronym, status, primary_category, categories,
        neighborhood, city, short_description, description, organization_legal_form,
        address, postal_code, website_url, email, contact_email, phone,
        location_visibility, latitude, longitude, tags, quote, activity_label,
        hours_label, activities, support_options, recommendations, source_url,
        supporting_note, public_position_status, public_position_text,
        religious_affiliation_status, religious_affiliation_text, logo_object_path,
        logo_original_name, logo_mime_type, logo_byte_size, umbrella_aliases,
        created_at, updated_at
      )
      select
        id, slug, name, acronym, status, primary_category, categories,
        neighborhood, city, short_description, description, organization_legal_form,
        address, postal_code, website_url, email, contact_email, phone,
        location_visibility, latitude, longitude, tags, quote, activity_label,
        hours_label, activities, support_options, recommendations, source_url,
        supporting_note, public_position_status, public_position_text,
        religious_affiliation_status, religious_affiliation_text, logo_object_path,
        logo_original_name, logo_mime_type, logo_byte_size, umbrella_aliases,
        created_at, updated_at
      from public.spaces
      where is_umbrella = true
      on conflict (id) do update
      set
        slug = excluded.slug,
        name = excluded.name,
        acronym = excluded.acronym,
        status = excluded.status,
        primary_category = excluded.primary_category,
        categories = excluded.categories,
        neighborhood = excluded.neighborhood,
        city = excluded.city,
        short_description = excluded.short_description,
        description = excluded.description,
        organization_legal_form = excluded.organization_legal_form,
        address = excluded.address,
        postal_code = excluded.postal_code,
        website_url = excluded.website_url,
        email = excluded.email,
        contact_email = excluded.contact_email,
        phone = excluded.phone,
        location_visibility = excluded.location_visibility,
        latitude = excluded.latitude,
        longitude = excluded.longitude,
        tags = excluded.tags,
        quote = excluded.quote,
        activity_label = excluded.activity_label,
        hours_label = excluded.hours_label,
        activities = excluded.activities,
        support_options = excluded.support_options,
        recommendations = excluded.recommendations,
        source_url = excluded.source_url,
        supporting_note = excluded.supporting_note,
        public_position_status = excluded.public_position_status,
        public_position_text = excluded.public_position_text,
        religious_affiliation_status = excluded.religious_affiliation_status,
        religious_affiliation_text = excluded.religious_affiliation_text,
        logo_object_path = excluded.logo_object_path,
        logo_original_name = excluded.logo_original_name,
        logo_mime_type = excluded.logo_mime_type,
        logo_byte_size = excluded.logo_byte_size,
        umbrella_aliases = excluded.umbrella_aliases,
        updated_at = excluded.updated_at;
    $repair$;
  end if;

  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'initiatives'
      and column_name = 'is_umbrella'
  ) then
    execute $repair$
      insert into public.umbrella_organizations (
        id, slug, name, acronym, status, primary_category, categories,
        neighborhood, city, short_description, description, organization_legal_form,
        address, postal_code, website_url, email, contact_email, phone,
        location_visibility, latitude, longitude, tags, quote, activity_label,
        hours_label, activities, support_options, recommendations, source_url,
        supporting_note, public_position_status, public_position_text,
        religious_affiliation_status, religious_affiliation_text, logo_object_path,
        logo_original_name, logo_mime_type, logo_byte_size, umbrella_aliases,
        created_at, updated_at
      )
      select
        id, slug, name, acronym, status, primary_category, categories,
        neighborhood, city, short_description, description, organization_legal_form,
        address, postal_code, website_url, email, contact_email, phone,
        location_visibility, latitude, longitude, tags, quote, activity_label,
        hours_label, activities, support_options, recommendations, source_url,
        supporting_note, public_position_status, public_position_text,
        religious_affiliation_status, religious_affiliation_text, logo_object_path,
        logo_original_name, logo_mime_type, logo_byte_size, umbrella_aliases,
        created_at, updated_at
      from public.initiatives
      where is_umbrella = true
      on conflict (id) do update
      set
        slug = excluded.slug,
        name = excluded.name,
        acronym = excluded.acronym,
        status = excluded.status,
        primary_category = excluded.primary_category,
        categories = excluded.categories,
        neighborhood = excluded.neighborhood,
        city = excluded.city,
        short_description = excluded.short_description,
        description = excluded.description,
        organization_legal_form = excluded.organization_legal_form,
        address = excluded.address,
        postal_code = excluded.postal_code,
        website_url = excluded.website_url,
        email = excluded.email,
        contact_email = excluded.contact_email,
        phone = excluded.phone,
        location_visibility = excluded.location_visibility,
        latitude = excluded.latitude,
        longitude = excluded.longitude,
        tags = excluded.tags,
        quote = excluded.quote,
        activity_label = excluded.activity_label,
        hours_label = excluded.hours_label,
        activities = excluded.activities,
        support_options = excluded.support_options,
        recommendations = excluded.recommendations,
        source_url = excluded.source_url,
        supporting_note = excluded.supporting_note,
        public_position_status = excluded.public_position_status,
        public_position_text = excluded.public_position_text,
        religious_affiliation_status = excluded.religious_affiliation_status,
        religious_affiliation_text = excluded.religious_affiliation_text,
        logo_object_path = excluded.logo_object_path,
        logo_original_name = excluded.logo_original_name,
        logo_mime_type = excluded.logo_mime_type,
        logo_byte_size = excluded.logo_byte_size,
        umbrella_aliases = excluded.umbrella_aliases,
        updated_at = excluded.updated_at;
    $repair$;
  end if;

  if to_regclass('public.organizations') is not null
    and exists (
      select 1
      from information_schema.columns
      where table_schema = 'public'
        and table_name = 'organizations'
        and column_name = 'is_umbrella'
    )
  then
    execute $repair$
      insert into public.umbrella_organizations (
        id, slug, name, acronym, status, primary_category, categories,
        neighborhood, city, short_description, description, organization_legal_form,
        address, postal_code, website_url, email, contact_email, phone,
        location_visibility, latitude, longitude, tags, quote, activity_label,
        hours_label, activities, support_options, recommendations, source_url,
        supporting_note, public_position_status, public_position_text,
        religious_affiliation_status, religious_affiliation_text, logo_object_path,
        logo_original_name, logo_mime_type, logo_byte_size, umbrella_aliases,
        created_at, updated_at
      )
      select
        id, slug, name, acronym, status, primary_category, categories,
        neighborhood, city, short_description, description, organization_legal_form,
        address, postal_code, website_url, email, contact_email, phone,
        location_visibility, latitude, longitude, tags, quote, activity_label,
        hours_label, activities, support_options, recommendations, source_url,
        supporting_note, public_position_status, public_position_text,
        religious_affiliation_status, religious_affiliation_text, logo_object_path,
        logo_original_name, logo_mime_type, logo_byte_size, umbrella_aliases,
        created_at, updated_at
      from public.organizations
      where is_umbrella = true
      on conflict (id) do update
      set
        slug = excluded.slug,
        name = excluded.name,
        acronym = excluded.acronym,
        status = excluded.status,
        primary_category = excluded.primary_category,
        categories = excluded.categories,
        neighborhood = excluded.neighborhood,
        city = excluded.city,
        short_description = excluded.short_description,
        description = excluded.description,
        organization_legal_form = excluded.organization_legal_form,
        address = excluded.address,
        postal_code = excluded.postal_code,
        website_url = excluded.website_url,
        email = excluded.email,
        contact_email = excluded.contact_email,
        phone = excluded.phone,
        location_visibility = excluded.location_visibility,
        latitude = excluded.latitude,
        longitude = excluded.longitude,
        tags = excluded.tags,
        quote = excluded.quote,
        activity_label = excluded.activity_label,
        hours_label = excluded.hours_label,
        activities = excluded.activities,
        support_options = excluded.support_options,
        recommendations = excluded.recommendations,
        source_url = excluded.source_url,
        supporting_note = excluded.supporting_note,
        public_position_status = excluded.public_position_status,
        public_position_text = excluded.public_position_text,
        religious_affiliation_status = excluded.religious_affiliation_status,
        religious_affiliation_text = excluded.religious_affiliation_text,
        logo_object_path = excluded.logo_object_path,
        logo_original_name = excluded.logo_original_name,
        logo_mime_type = excluded.logo_mime_type,
        logo_byte_size = excluded.logo_byte_size,
        umbrella_aliases = excluded.umbrella_aliases,
        updated_at = excluded.updated_at;
    $repair$;
  end if;

  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'spaces'
      and column_name = 'umbrella_space_id'
  ) then
    execute $repair$
      update public.spaces
      set umbrella_organization_id = umbrella_space_id
      where umbrella_organization_id is null
        and umbrella_space_id is not null
        and exists (
          select 1
          from public.umbrella_organizations
          where umbrella_organizations.id = spaces.umbrella_space_id
        );
    $repair$;
  end if;

  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'spaces'
      and column_name = 'umbrella_initiative_id'
  ) then
    execute $repair$
      update public.spaces
      set umbrella_organization_id = umbrella_initiative_id
      where umbrella_organization_id is null
        and umbrella_initiative_id is not null
        and exists (
          select 1
          from public.umbrella_organizations
          where umbrella_organizations.id = spaces.umbrella_initiative_id
        );
    $repair$;
  end if;

  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'initiatives'
      and column_name = 'umbrella_space_id'
  ) then
    execute $repair$
      update public.initiatives
      set umbrella_organization_id = umbrella_space_id
      where umbrella_organization_id is null
        and umbrella_space_id is not null
        and exists (
          select 1
          from public.umbrella_organizations
          where umbrella_organizations.id = initiatives.umbrella_space_id
        );
    $repair$;
  end if;

  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'initiatives'
      and column_name = 'umbrella_initiative_id'
  ) then
    execute $repair$
      update public.initiatives
      set umbrella_organization_id = umbrella_initiative_id
      where umbrella_organization_id is null
        and umbrella_initiative_id is not null
        and exists (
          select 1
          from public.umbrella_organizations
          where umbrella_organizations.id = initiatives.umbrella_initiative_id
        );
    $repair$;
  end if;

  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'spaces'
      and column_name = 'is_umbrella'
  ) then
    execute $repair$
      delete from public.spaces
      where is_umbrella = true
        and exists (
          select 1
          from public.umbrella_organizations
          where umbrella_organizations.id = spaces.id
        );
    $repair$;
  end if;

  if exists (
    select 1
    from information_schema.columns
    where table_schema = 'public'
      and table_name = 'initiatives'
      and column_name = 'is_umbrella'
  ) then
    execute $repair$
      delete from public.initiatives
      where is_umbrella = true
        and exists (
          select 1
          from public.umbrella_organizations
          where umbrella_organizations.id = initiatives.id
        );
    $repair$;
  end if;

  if exists (
    select 1
    from pg_trigger
    where tgname = 'spaces_protect_umbrella_managed_fields'
      and tgrelid = 'public.spaces'::regclass
  ) then
    alter table public.spaces enable trigger spaces_protect_umbrella_managed_fields;
  end if;

  if exists (
    select 1
    from pg_trigger
    where tgname = 'initiatives_protect_umbrella_managed_fields'
      and tgrelid = 'public.initiatives'::regclass
  ) then
    alter table public.initiatives enable trigger initiatives_protect_umbrella_managed_fields;
  end if;
end
$$;

alter table public.spaces
  drop constraint if exists spaces_umbrella_organization_id_fkey,
  add constraint spaces_umbrella_organization_id_fkey
    foreign key (umbrella_organization_id) references public.umbrella_organizations(id) on delete set null;

alter table public.initiatives
  drop constraint if exists initiatives_umbrella_organization_id_fkey,
  add constraint initiatives_umbrella_organization_id_fkey
    foreign key (umbrella_organization_id) references public.umbrella_organizations(id) on delete set null;

create index if not exists spaces_umbrella_organization_id_idx
on public.spaces (umbrella_organization_id)
where umbrella_organization_id is not null;

create index if not exists initiatives_umbrella_organization_id_idx
on public.initiatives (umbrella_organization_id)
where umbrella_organization_id is not null;

create index if not exists umbrella_organizations_primary_category_idx
on public.umbrella_organizations (primary_category);

alter table public.umbrella_organizations enable row level security;
revoke all on table public.umbrella_organizations from anon, authenticated;
grant select on table public.umbrella_organizations to anon, authenticated;
grant update on table public.umbrella_organizations to authenticated;

drop policy if exists "umbrella_organizations_select_approved_or_curator" on public.umbrella_organizations;
create policy "umbrella_organizations_select_approved_or_curator"
on public.umbrella_organizations
for select
using (
  status = 'approved'
  or (select private.has_role('curator'::public.app_role))
);

drop policy if exists "umbrella_organizations_update_curator" on public.umbrella_organizations;
create policy "umbrella_organizations_update_curator"
on public.umbrella_organizations
for update
to authenticated
using (private.has_role('curator'::public.app_role))
with check (private.has_role('curator'::public.app_role));

drop trigger if exists umbrella_organizations_set_updated_at on public.umbrella_organizations;
create trigger umbrella_organizations_set_updated_at
before update on public.umbrella_organizations
for each row execute function private.set_updated_at();

create or replace view public.directory_entries
with (security_invoker = true)
as
select
  'space'::text as entry_type,
  id,
  slug,
  name,
  acronym,
  owner_user_id,
  status,
  primary_category,
  categories,
  neighborhood,
  city,
  short_description,
  description,
  entrance_criteria,
  organization_legal_form,
  address,
  postal_code,
  website_url,
  email,
  contact_email,
  phone,
  location_visibility,
  latitude,
  longitude,
  tags,
  quote,
  activity_label,
  hours_label,
  activities,
  support_options,
  recommendations,
  submitter_id,
  submitter_relationship,
  source_url,
  supporting_note,
  submitted_at,
  public_position_status,
  public_position_text,
  religious_affiliation_status,
  religious_affiliation_text,
  logo_object_path,
  logo_original_name,
  logo_mime_type,
  logo_byte_size,
  false as is_umbrella,
  umbrella_organization_id,
  umbrella_relationship_label,
  umbrella_sort_order,
  umbrella_aliases,
  created_at,
  updated_at
from public.spaces
union all
select
  'initiative'::text as entry_type,
  id,
  slug,
  name,
  acronym,
  owner_user_id,
  status,
  primary_category,
  categories,
  neighborhood,
  city,
  short_description,
  description,
  entrance_criteria,
  organization_legal_form,
  address,
  postal_code,
  website_url,
  email,
  contact_email,
  phone,
  location_visibility,
  latitude,
  longitude,
  tags,
  quote,
  activity_label,
  hours_label,
  activities,
  support_options,
  recommendations,
  submitter_id,
  submitter_relationship,
  source_url,
  supporting_note,
  submitted_at,
  public_position_status,
  public_position_text,
  religious_affiliation_status,
  religious_affiliation_text,
  logo_object_path,
  logo_original_name,
  logo_mime_type,
  logo_byte_size,
  false as is_umbrella,
  umbrella_organization_id,
  umbrella_relationship_label,
  umbrella_sort_order,
  umbrella_aliases,
  created_at,
  updated_at
from public.initiatives
union all
select
  'umbrella_organization'::text as entry_type,
  id,
  slug,
  name,
  acronym,
  null::uuid as owner_user_id,
  status,
  primary_category,
  categories,
  neighborhood,
  city,
  short_description,
  description,
  null::text as entrance_criteria,
  organization_legal_form,
  address,
  postal_code,
  website_url,
  email,
  contact_email,
  phone,
  location_visibility,
  latitude,
  longitude,
  tags,
  quote,
  activity_label,
  hours_label,
  activities,
  support_options,
  recommendations,
  null::uuid as submitter_id,
  ''::text as submitter_relationship,
  source_url,
  supporting_note,
  null::timestamptz as submitted_at,
  public_position_status,
  public_position_text,
  religious_affiliation_status,
  religious_affiliation_text,
  logo_object_path,
  logo_original_name,
  logo_mime_type,
  logo_byte_size,
  true as is_umbrella,
  null::uuid as umbrella_organization_id,
  null::text as umbrella_relationship_label,
  0 as umbrella_sort_order,
  umbrella_aliases,
  created_at,
  updated_at
from public.umbrella_organizations;

grant select on table public.directory_entries to anon, authenticated;

create or replace function private.approve_directory_entry(entry_id uuid)
returns public.directory_entries
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.directory_entries;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  update public.spaces
  set status = 'approved', updated_at = now()
  where id = entry_id and status = 'pending_review';

  if found then
    select * into result from public.directory_entries where id = entry_id;
    return result;
  end if;

  update public.initiatives
  set status = 'approved', updated_at = now()
  where id = entry_id and status = 'pending_review';

  if not found then
    raise exception 'Entry not found or not pending review';
  end if;

  select * into result from public.directory_entries where id = entry_id;
  return result;
end;
$$;

create or replace function private.reject_directory_entry(entry_id uuid)
returns public.directory_entries
language plpgsql
security definer
set search_path = ''
as $$
declare
  result public.directory_entries;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  update public.spaces
  set status = 'rejected', updated_at = now()
  where id = entry_id and status = 'pending_review';

  if found then
    select * into result from public.directory_entries where id = entry_id;
    return result;
  end if;

  update public.initiatives
  set status = 'rejected', updated_at = now()
  where id = entry_id and status = 'pending_review';

  if not found then
    raise exception 'Entry not found or not pending review';
  end if;

  select * into result from public.directory_entries where id = entry_id;
  return result;
end;
$$;

create or replace function public.approve_organization(org_id uuid)
returns public.directory_entries
language sql
security definer
set search_path = ''
as $$
  select * from private.approve_directory_entry(org_id);
$$;

create or replace function public.reject_organization(org_id uuid)
returns public.directory_entries
language sql
security definer
set search_path = ''
as $$
  select * from private.reject_directory_entry(org_id);
$$;

revoke all on function private.approve_directory_entry(uuid) from public;
revoke all on function private.reject_directory_entry(uuid) from public;
revoke all on function public.approve_organization(uuid) from public;
revoke all on function public.reject_organization(uuid) from public;
grant execute on function public.approve_organization(uuid) to authenticated;
grant execute on function public.reject_organization(uuid) to authenticated;
