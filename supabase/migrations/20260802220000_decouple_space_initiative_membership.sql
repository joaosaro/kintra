-- Replace the transitional organization-backed model with separate spaces,
-- initiatives, and umbrella organizations. The old public.organizations table
-- is used only as a one-time migration source, then removed from the final schema.

drop function if exists public.approve_organization(uuid);
drop function if exists public.reject_organization(uuid);
drop function if exists private.approve_directory_entry(uuid);
drop function if exists private.reject_directory_entry(uuid);
drop view if exists public.directory_entries;

do $$
begin
  if to_regclass('public.organizations') is not null then
    drop trigger if exists organizations_sync_kind_membership on public.organizations;
    drop trigger if exists organizations_protect_owner_managed_fields on public.organizations;
    drop trigger if exists organizations_protect_umbrella_managed_fields on public.organizations;
  end if;
end
$$;

drop function if exists private.sync_organization_kind_membership();

create table if not exists public.spaces (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  name text not null,
  acronym text,
  owner_user_id uuid references auth.users(id) on delete set null,
  status text not null default 'pending_review'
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
  entrance_criteria text,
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
  submitter_id uuid references auth.users(id) on delete set null,
  submitter_relationship text not null default '',
  source_url text,
  supporting_note text,
  submitted_at timestamptz,
  public_position_status public.public_position_status,
  public_position_text text,
  religious_affiliation_status public.religious_affiliation_status,
  religious_affiliation_text text,
  logo_object_path text,
  logo_original_name text,
  logo_mime_type text,
  logo_byte_size bigint check (logo_byte_size is null or logo_byte_size > 0),
  umbrella_organization_id uuid,
  umbrella_relationship_label text,
  umbrella_sort_order integer not null default 0,
  umbrella_aliases text[] not null default '{}'::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint spaces_latitude_check check (latitude is null or latitude between -90 and 90),
  constraint spaces_longitude_check check (longitude is null or longitude between -180 and 180)
);

create table if not exists public.initiatives (
  id uuid primary key default gen_random_uuid(),
  slug text unique,
  name text not null,
  acronym text,
  owner_user_id uuid references auth.users(id) on delete set null,
  status text not null default 'pending_review'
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
  entrance_criteria text,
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
  submitter_id uuid references auth.users(id) on delete set null,
  submitter_relationship text not null default '',
  source_url text,
  supporting_note text,
  submitted_at timestamptz,
  public_position_status public.public_position_status,
  public_position_text text,
  religious_affiliation_status public.religious_affiliation_status,
  religious_affiliation_text text,
  logo_object_path text,
  logo_original_name text,
  logo_mime_type text,
  logo_byte_size bigint check (logo_byte_size is null or logo_byte_size > 0),
  umbrella_organization_id uuid,
  umbrella_relationship_label text,
  umbrella_sort_order integer not null default 0,
  umbrella_aliases text[] not null default '{}'::text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint initiatives_latitude_check check (latitude is null or latitude between -90 and 90),
  constraint initiatives_longitude_check check (longitude is null or longitude between -180 and 180)
);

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
  alter table public.spaces
    drop constraint if exists spaces_umbrella_space_id_fkey,
    drop constraint if exists spaces_umbrella_initiative_id_fkey;

  alter table public.initiatives
    drop constraint if exists initiatives_umbrella_space_id_fkey,
    drop constraint if exists initiatives_umbrella_initiative_id_fkey;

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
      on conflict (id) do nothing;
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
      on conflict (id) do nothing;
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

do $$
begin
  if to_regclass('public.organizations') is null then
    raise notice 'Skipping legacy organization copy because public.organizations does not exist.';
    return;
  end if;

  execute $copy$
    insert into public.spaces (
      id, slug, name, acronym, owner_user_id, status, primary_category, categories,
      neighborhood, city, short_description, description, entrance_criteria,
      organization_legal_form, address, postal_code, website_url, email,
      contact_email, phone, location_visibility, latitude, longitude, tags, quote,
      activity_label, hours_label, activities, support_options, recommendations,
      submitter_id, submitter_relationship, source_url, supporting_note,
      submitted_at, public_position_status, public_position_text,
      religious_affiliation_status, religious_affiliation_text, logo_object_path,
      logo_original_name, logo_mime_type, logo_byte_size,
      umbrella_relationship_label, umbrella_sort_order, umbrella_aliases,
      created_at, updated_at
    )
    select
      id, slug, name, acronym, owner_user_id, status, primary_category, categories,
      neighborhood, city, short_description, description, entrance_criteria,
      organization_legal_form, address, postal_code, website_url, email,
      contact_email, phone, location_visibility, latitude, longitude, tags, quote,
      activity_label, hours_label, activities, support_options, recommendations,
      submitter_id, submitter_relationship, source_url, supporting_note,
      submitted_at, public_position_status, public_position_text,
      religious_affiliation_status, religious_affiliation_text, logo_object_path,
      logo_original_name, logo_mime_type, logo_byte_size,
      umbrella_relationship_label, umbrella_sort_order, umbrella_aliases,
      created_at, updated_at
    from public.organizations
    where organization_type = 'space'
      and is_umbrella = false
    on conflict (id) do nothing;

    insert into public.initiatives (
      id, slug, name, acronym, owner_user_id, status, primary_category, categories,
      neighborhood, city, short_description, description, entrance_criteria,
      organization_legal_form, address, postal_code, website_url, email,
      contact_email, phone, location_visibility, latitude, longitude, tags, quote,
      activity_label, hours_label, activities, support_options, recommendations,
      submitter_id, submitter_relationship, source_url, supporting_note,
      submitted_at, public_position_status, public_position_text,
      religious_affiliation_status, religious_affiliation_text, logo_object_path,
      logo_original_name, logo_mime_type, logo_byte_size,
      umbrella_relationship_label, umbrella_sort_order, umbrella_aliases,
      created_at, updated_at
    )
    select
      id, slug, name, acronym, owner_user_id, status, primary_category, categories,
      neighborhood, city, short_description, description, entrance_criteria,
      organization_legal_form, address, postal_code, website_url, email,
      contact_email, phone, location_visibility, latitude, longitude, tags, quote,
      activity_label, hours_label, activities, support_options, recommendations,
      submitter_id, submitter_relationship, source_url, supporting_note,
      submitted_at, public_position_status, public_position_text,
      religious_affiliation_status, religious_affiliation_text, logo_object_path,
      logo_original_name, logo_mime_type, logo_byte_size,
      umbrella_relationship_label, umbrella_sort_order, umbrella_aliases,
      created_at, updated_at
    from public.organizations
    where organization_type = 'initiative'
      and is_umbrella = false
    on conflict (id) do nothing;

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
    on conflict (id) do nothing;

    update public.spaces
    set umbrella_organization_id = parent.id
    from public.umbrella_organizations parent
    join public.organizations old_child on old_child.id = spaces.id
    where old_child.umbrella_organization_id = parent.id;

    update public.initiatives
    set umbrella_organization_id = parent.id
    from public.umbrella_organizations parent
    join public.organizations old_child on old_child.id = initiatives.id
    where old_child.umbrella_organization_id = parent.id;
  $copy$;
end
$$;

create index if not exists spaces_primary_category_idx on public.spaces (primary_category);
create index if not exists spaces_owner_user_id_idx on public.spaces (owner_user_id);
create index if not exists spaces_umbrella_organization_id_idx on public.spaces (umbrella_organization_id) where umbrella_organization_id is not null;

create index if not exists initiatives_primary_category_idx on public.initiatives (primary_category);
create index if not exists initiatives_owner_user_id_idx on public.initiatives (owner_user_id);
create index if not exists initiatives_umbrella_organization_id_idx on public.initiatives (umbrella_organization_id) where umbrella_organization_id is not null;
create index if not exists umbrella_organizations_primary_category_idx on public.umbrella_organizations (primary_category);

create or replace function private.protect_umbrella_managed_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select private.has_role('curator'::public.app_role)) then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if
      new.umbrella_organization_id is not null
      or new.umbrella_relationship_label is not null
      or new.umbrella_sort_order is distinct from 0
      or new.umbrella_aliases is distinct from '{}'::text[]
    then
      raise exception 'Only curators can set umbrella fields';
    end if;

    return new;
  end if;

  if
    new.umbrella_organization_id is distinct from old.umbrella_organization_id
    or new.umbrella_relationship_label is distinct from old.umbrella_relationship_label
    or new.umbrella_sort_order is distinct from old.umbrella_sort_order
    or new.umbrella_aliases is distinct from old.umbrella_aliases
  then
    raise exception 'Only curators can update umbrella fields';
  end if;

  return new;
end;
$$;

revoke all on function private.protect_umbrella_managed_fields() from public;

drop trigger if exists spaces_set_updated_at on public.spaces;
create trigger spaces_set_updated_at
before update on public.spaces
for each row execute function private.set_updated_at();

drop trigger if exists initiatives_set_updated_at on public.initiatives;
create trigger initiatives_set_updated_at
before update on public.initiatives
for each row execute function private.set_updated_at();

drop trigger if exists umbrella_organizations_set_updated_at on public.umbrella_organizations;
create trigger umbrella_organizations_set_updated_at
before update on public.umbrella_organizations
for each row execute function private.set_updated_at();

drop trigger if exists spaces_protect_owner_managed_fields on public.spaces;
create trigger spaces_protect_owner_managed_fields
before update on public.spaces
for each row execute function private.protect_owner_managed_fields();

drop trigger if exists initiatives_protect_owner_managed_fields on public.initiatives;
create trigger initiatives_protect_owner_managed_fields
before update on public.initiatives
for each row execute function private.protect_owner_managed_fields();

drop trigger if exists spaces_protect_umbrella_managed_fields on public.spaces;
create trigger spaces_protect_umbrella_managed_fields
before insert or update on public.spaces
for each row execute function private.protect_umbrella_managed_fields();

drop trigger if exists initiatives_protect_umbrella_managed_fields on public.initiatives;
create trigger initiatives_protect_umbrella_managed_fields
before insert or update on public.initiatives
for each row execute function private.protect_umbrella_managed_fields();

alter table public.spaces enable row level security;
alter table public.initiatives enable row level security;
alter table public.umbrella_organizations enable row level security;

drop policy if exists "spaces_select_approved_or_own" on public.spaces;
create policy "spaces_select_approved_or_own"
on public.spaces
for select
using (
  status = 'approved'
  or ((select auth.uid()) is not null and (select auth.uid()) = submitter_id)
  or (select private.has_role('curator'::public.app_role))
);

drop policy if exists "initiatives_select_approved_or_own" on public.initiatives;
create policy "initiatives_select_approved_or_own"
on public.initiatives
for select
using (
  status = 'approved'
  or ((select auth.uid()) is not null and (select auth.uid()) = submitter_id)
  or (select private.has_role('curator'::public.app_role))
);

drop policy if exists "umbrella_organizations_select_approved_or_curator" on public.umbrella_organizations;
create policy "umbrella_organizations_select_approved_or_curator"
on public.umbrella_organizations
for select
using (
  status = 'approved'
  or (select private.has_role('curator'::public.app_role))
);

drop policy if exists "spaces_insert_own_pending_review" on public.spaces;
create policy "spaces_insert_own_pending_review"
on public.spaces
for insert
to authenticated
with check (
  (select auth.uid()) = submitter_id
  and status = 'pending_review'
);

drop policy if exists "initiatives_insert_own_pending_review" on public.initiatives;
create policy "initiatives_insert_own_pending_review"
on public.initiatives
for insert
to authenticated
with check (
  (select auth.uid()) = submitter_id
  and status = 'pending_review'
);

drop policy if exists "spaces_update_own_pending_review" on public.spaces;
create policy "spaces_update_own_pending_review"
on public.spaces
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

drop policy if exists "initiatives_update_own_pending_review" on public.initiatives;
create policy "initiatives_update_own_pending_review"
on public.initiatives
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

drop policy if exists "spaces_delete_own_pending_review" on public.spaces;
create policy "spaces_delete_own_pending_review"
on public.spaces
for delete
to authenticated
using (
  (select auth.uid()) = submitter_id
  and status = 'pending_review'
);

drop policy if exists "initiatives_delete_own_pending_review" on public.initiatives;
create policy "initiatives_delete_own_pending_review"
on public.initiatives
for delete
to authenticated
using (
  (select auth.uid()) = submitter_id
  and status = 'pending_review'
);

drop policy if exists "spaces_update_curator" on public.spaces;
create policy "spaces_update_curator"
on public.spaces
for update
to authenticated
using (private.has_role('curator'::public.app_role))
with check (private.has_role('curator'::public.app_role));

drop policy if exists "initiatives_update_curator" on public.initiatives;
create policy "initiatives_update_curator"
on public.initiatives
for update
to authenticated
using (private.has_role('curator'::public.app_role))
with check (private.has_role('curator'::public.app_role));

drop policy if exists "umbrella_organizations_update_curator" on public.umbrella_organizations;
create policy "umbrella_organizations_update_curator"
on public.umbrella_organizations
for update
to authenticated
using (private.has_role('curator'::public.app_role))
with check (private.has_role('curator'::public.app_role));

revoke all on table public.spaces from anon, authenticated;
revoke all on table public.initiatives from anon, authenticated;
revoke all on table public.umbrella_organizations from anon, authenticated;
grant select on table public.spaces to anon, authenticated;
grant select on table public.initiatives to anon, authenticated;
grant select on table public.umbrella_organizations to anon, authenticated;
grant insert, update, delete on table public.spaces to authenticated;
grant insert, update, delete on table public.initiatives to authenticated;
grant update on table public.umbrella_organizations to authenticated;

create view public.directory_entries
with (security_invoker = true)
as
select
  'space'::text as entry_type,
  id, slug, name, acronym, owner_user_id, status, primary_category, categories,
  neighborhood, city, short_description, description, entrance_criteria,
  organization_legal_form, address, postal_code, website_url, email,
  contact_email, phone, location_visibility, latitude, longitude, tags, quote,
  activity_label, hours_label, activities, support_options, recommendations,
  submitter_id, submitter_relationship, source_url, supporting_note,
  submitted_at, public_position_status, public_position_text,
  religious_affiliation_status, religious_affiliation_text, logo_object_path,
  logo_original_name, logo_mime_type, logo_byte_size, false as is_umbrella,
  umbrella_organization_id, umbrella_relationship_label,
  umbrella_sort_order, umbrella_aliases, created_at, updated_at
from public.spaces
union all
select
  'initiative'::text as entry_type,
  id, slug, name, acronym, owner_user_id, status, primary_category, categories,
  neighborhood, city, short_description, description, entrance_criteria,
  organization_legal_form, address, postal_code, website_url, email,
  contact_email, phone, location_visibility, latitude, longitude, tags, quote,
  activity_label, hours_label, activities, support_options, recommendations,
  submitter_id, submitter_relationship, source_url, supporting_note,
  submitted_at, public_position_status, public_position_text,
  religious_affiliation_status, religious_affiliation_text, logo_object_path,
  logo_original_name, logo_mime_type, logo_byte_size, false as is_umbrella,
  umbrella_organization_id, umbrella_relationship_label,
  umbrella_sort_order, umbrella_aliases, created_at, updated_at
from public.initiatives
union all
select
  'umbrella_organization'::text as entry_type,
  id, slug, name, acronym, null::uuid as owner_user_id, status, primary_category, categories,
  neighborhood, city, short_description, description, null::text as entrance_criteria,
  organization_legal_form, address, postal_code, website_url, email,
  contact_email, phone, location_visibility, latitude, longitude, tags, quote,
  activity_label, hours_label, activities, support_options, recommendations,
  null::uuid as submitter_id, ''::text as submitter_relationship, source_url, supporting_note,
  null::timestamptz as submitted_at, public_position_status, public_position_text,
  religious_affiliation_status, religious_affiliation_text, logo_object_path,
  logo_original_name, logo_mime_type, logo_byte_size, true as is_umbrella,
  null::uuid as umbrella_organization_id, null::text as umbrella_relationship_label,
  0 as umbrella_sort_order, umbrella_aliases, created_at, updated_at
from public.umbrella_organizations;

grant select on table public.directory_entries to anon, authenticated;

create table if not exists public.spaces_photos (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces(id) on delete cascade,
  submitter_id uuid not null references auth.users(id) on delete cascade,
  object_path text not null unique,
  original_name text not null,
  mime_type text not null,
  byte_size bigint not null check (byte_size > 0 and byte_size <= 10485760),
  sort_order smallint not null check (sort_order between 0 and 2),
  created_at timestamptz not null default now(),
  unique (space_id, sort_order)
);

create table if not exists public.initiatives_photos (
  id uuid primary key default gen_random_uuid(),
  initiative_id uuid not null references public.initiatives(id) on delete cascade,
  submitter_id uuid not null references auth.users(id) on delete cascade,
  object_path text not null unique,
  original_name text not null,
  mime_type text not null,
  byte_size bigint not null check (byte_size > 0 and byte_size <= 10485760),
  sort_order smallint not null check (sort_order between 0 and 2),
  created_at timestamptz not null default now(),
  unique (initiative_id, sort_order)
);

create index if not exists spaces_photos_space_idx on public.spaces_photos (space_id, sort_order);
create index if not exists spaces_photos_submitter_idx on public.spaces_photos (submitter_id);
create index if not exists initiatives_photos_initiative_idx on public.initiatives_photos (initiative_id, sort_order);
create index if not exists initiatives_photos_submitter_idx on public.initiatives_photos (submitter_id);

do $$
begin
  if to_regclass('public.organization_photos') is null then
    raise notice 'Skipping legacy photo copy because public.organization_photos does not exist.';
    return;
  end if;

  execute $copy$
    insert into public.spaces_photos (
      id, space_id, submitter_id, object_path, original_name, mime_type,
      byte_size, sort_order, created_at
    )
    select
      photos.id, photos.organization_id, photos.submitter_id, photos.object_path,
      photos.original_name, photos.mime_type, photos.byte_size, photos.sort_order,
      photos.created_at
    from public.organization_photos photos
    join public.spaces on spaces.id = photos.organization_id
    on conflict (id) do nothing;

    insert into public.initiatives_photos (
      id, initiative_id, submitter_id, object_path, original_name, mime_type,
      byte_size, sort_order, created_at
    )
    select
      photos.id, photos.organization_id, photos.submitter_id, photos.object_path,
      photos.original_name, photos.mime_type, photos.byte_size, photos.sort_order,
      photos.created_at
    from public.organization_photos photos
    join public.initiatives on initiatives.id = photos.organization_id
    on conflict (id) do nothing;
  $copy$;
end
$$;

alter table public.spaces_photos enable row level security;
alter table public.initiatives_photos enable row level security;

revoke all on table public.spaces_photos from anon, authenticated;
revoke all on table public.initiatives_photos from anon, authenticated;
grant select, insert, delete on table public.spaces_photos to authenticated;
grant select, insert, delete on table public.initiatives_photos to authenticated;

create table if not exists public.spaces_saved (
  user_id uuid not null references auth.users(id) on delete cascade,
  space_id uuid not null references public.spaces(id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (user_id, space_id)
);

create table if not exists public.initiatives_saved (
  user_id uuid not null references auth.users(id) on delete cascade,
  initiative_id uuid not null references public.initiatives(id) on delete cascade,
  saved_at timestamptz not null default now(),
  primary key (user_id, initiative_id)
);

do $$
begin
  if to_regclass('public.saved_organizations') is null then
    raise notice 'Skipping legacy saved-entry copy because public.saved_organizations does not exist.';
    return;
  end if;

  execute $copy$
    insert into public.spaces_saved (user_id, space_id, saved_at)
    select saved.user_id, saved.organization_id, saved.saved_at
    from public.saved_organizations saved
    join public.spaces on spaces.id = saved.organization_id
    on conflict (user_id, space_id) do nothing;

    insert into public.initiatives_saved (user_id, initiative_id, saved_at)
    select saved.user_id, saved.organization_id, saved.saved_at
    from public.saved_organizations saved
    join public.initiatives on initiatives.id = saved.organization_id
    on conflict (user_id, initiative_id) do nothing;
  $copy$;
end
$$;

alter table public.spaces_saved enable row level security;
alter table public.initiatives_saved enable row level security;

drop policy if exists "spaces_saved_select_own" on public.spaces_saved;
create policy "spaces_saved_select_own"
on public.spaces_saved
for select
to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "initiatives_saved_select_own" on public.initiatives_saved;
create policy "initiatives_saved_select_own"
on public.initiatives_saved
for select
to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "spaces_saved_insert_own" on public.spaces_saved;
create policy "spaces_saved_insert_own"
on public.spaces_saved
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.spaces
    where spaces.id = spaces_saved.space_id
      and spaces.status = 'approved'
  )
);

drop policy if exists "initiatives_saved_insert_own" on public.initiatives_saved;
create policy "initiatives_saved_insert_own"
on public.initiatives_saved
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.initiatives
    where initiatives.id = initiatives_saved.initiative_id
      and initiatives.status = 'approved'
  )
);

drop policy if exists "spaces_saved_delete_own" on public.spaces_saved;
create policy "spaces_saved_delete_own"
on public.spaces_saved
for delete
to authenticated
using (user_id = (select auth.uid()));

drop policy if exists "initiatives_saved_delete_own" on public.initiatives_saved;
create policy "initiatives_saved_delete_own"
on public.initiatives_saved
for delete
to authenticated
using (user_id = (select auth.uid()));

revoke all on table public.spaces_saved from anon, authenticated;
revoke all on table public.initiatives_saved from anon, authenticated;
grant select, insert, delete on table public.spaces_saved to authenticated;
grant select, insert, delete on table public.initiatives_saved to authenticated;

create table if not exists public.spaces_claims (
  id uuid primary key default gen_random_uuid(),
  space_id uuid not null references public.spaces(id) on delete cascade,
  claimant_user_id uuid not null references auth.users(id) on delete cascade,
  status public.organization_claim_status not null default 'pending',
  relationship text not null,
  role_title text,
  organization_email text not null,
  verification_note text not null,
  review_note text,
  reviewed_by_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create table if not exists public.initiatives_claims (
  id uuid primary key default gen_random_uuid(),
  initiative_id uuid not null references public.initiatives(id) on delete cascade,
  claimant_user_id uuid not null references auth.users(id) on delete cascade,
  status public.organization_claim_status not null default 'pending',
  relationship text not null,
  role_title text,
  organization_email text not null,
  verification_note text not null,
  review_note text,
  reviewed_by_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  reviewed_at timestamptz
);

create unique index if not exists spaces_claims_one_open_claim_per_user_idx
on public.spaces_claims (space_id, claimant_user_id)
where status in ('pending', 'needs_information');

create unique index if not exists initiatives_claims_one_open_claim_per_user_idx
on public.initiatives_claims (initiative_id, claimant_user_id)
where status in ('pending', 'needs_information');

create index if not exists spaces_claims_status_created_at_idx
on public.spaces_claims (status, created_at);

create index if not exists initiatives_claims_status_created_at_idx
on public.initiatives_claims (status, created_at);

do $$
begin
  if to_regclass('public.organization_claims') is null then
    raise notice 'Skipping legacy claim copy because public.organization_claims does not exist.';
    return;
  end if;

  execute $copy$
    insert into public.spaces_claims (
      id, space_id, claimant_user_id, status, relationship, role_title,
      organization_email, verification_note, review_note, reviewed_by_user_id,
      created_at, updated_at, reviewed_at
    )
    select
      claims.id, claims.organization_id, claims.claimant_user_id, claims.status,
      claims.relationship, claims.role_title, claims.organization_email,
      claims.verification_note, claims.review_note, claims.reviewed_by_user_id,
      claims.created_at, claims.updated_at, claims.reviewed_at
    from public.organization_claims claims
    join public.spaces on spaces.id = claims.organization_id
    on conflict (id) do nothing;

    insert into public.initiatives_claims (
      id, initiative_id, claimant_user_id, status, relationship, role_title,
      organization_email, verification_note, review_note, reviewed_by_user_id,
      created_at, updated_at, reviewed_at
    )
    select
      claims.id, claims.organization_id, claims.claimant_user_id, claims.status,
      claims.relationship, claims.role_title, claims.organization_email,
      claims.verification_note, claims.review_note, claims.reviewed_by_user_id,
      claims.created_at, claims.updated_at, claims.reviewed_at
    from public.organization_claims claims
    join public.initiatives on initiatives.id = claims.organization_id
    on conflict (id) do nothing;
  $copy$;
end
$$;

alter table public.spaces_claims enable row level security;
alter table public.initiatives_claims enable row level security;

drop policy if exists "spaces_claims_select_own_or_curator" on public.spaces_claims;
create policy "spaces_claims_select_own_or_curator"
on public.spaces_claims
for select
to authenticated
using (
  claimant_user_id = (select auth.uid())
  or (select private.has_role('curator'::public.app_role))
);

drop policy if exists "initiatives_claims_select_own_or_curator" on public.initiatives_claims;
create policy "initiatives_claims_select_own_or_curator"
on public.initiatives_claims
for select
to authenticated
using (
  claimant_user_id = (select auth.uid())
  or (select private.has_role('curator'::public.app_role))
);

drop policy if exists "spaces_claims_insert_own" on public.spaces_claims;
create policy "spaces_claims_insert_own"
on public.spaces_claims
for insert
to authenticated
with check (
  claimant_user_id = (select auth.uid())
  and status = 'pending'
  and exists (
    select 1
    from public.spaces
    where spaces.id = spaces_claims.space_id
      and spaces.status = 'approved'
      and spaces.owner_user_id is null
  )
);

drop policy if exists "initiatives_claims_insert_own" on public.initiatives_claims;
create policy "initiatives_claims_insert_own"
on public.initiatives_claims
for insert
to authenticated
with check (
  claimant_user_id = (select auth.uid())
  and status = 'pending'
  and exists (
    select 1
    from public.initiatives
    where initiatives.id = initiatives_claims.initiative_id
      and initiatives.status = 'approved'
      and initiatives.owner_user_id is null
  )
);

revoke all on table public.spaces_claims from anon, authenticated;
revoke all on table public.initiatives_claims from anon, authenticated;
grant select, insert on table public.spaces_claims to authenticated;
grant select, insert on table public.initiatives_claims to authenticated;

create or replace function private.directory_entry_exists_for_photo(
  entry_id uuid,
  entry_submitter_id uuid
)
returns boolean
language sql
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.directory_entries
    where id = entry_id
      and submitter_id = entry_submitter_id
      and status = 'pending_review'
  );
$$;

do $$
begin
  if to_regclass('public.organization_photos') is not null then
    drop trigger if exists org_photos_enforce_limit on public.organization_photos;
  end if;
end
$$;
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

  if not (select private.directory_entry_exists_for_photo(new.space_id, new.submitter_id)) then
    raise exception 'Photos can only be added to an owned pending submission';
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

  if not (select private.directory_entry_exists_for_photo(new.initiative_id, new.submitter_id)) then
    raise exception 'Photos can only be added to an owned pending submission';
  end if;

  return new;
end;
$$;

drop trigger if exists spaces_photos_enforce_limit on public.spaces_photos;
create trigger spaces_photos_enforce_limit
before insert on public.spaces_photos
for each row execute function private.enforce_space_photo_limit();

drop trigger if exists initiatives_photos_enforce_limit on public.initiatives_photos;
create trigger initiatives_photos_enforce_limit
before insert on public.initiatives_photos
for each row execute function private.enforce_initiative_photo_limit();

revoke all on function private.directory_entry_exists_for_photo(uuid, uuid) from public;
revoke all on function private.enforce_space_photo_limit() from public;
revoke all on function private.enforce_initiative_photo_limit() from public;

drop policy if exists "spaces_photos_select_own_or_curator" on public.spaces_photos;
create policy "spaces_photos_select_own_or_curator"
on public.spaces_photos
for select
to authenticated
using (
  (select auth.uid()) = submitter_id
  or (select private.has_role('curator'::public.app_role))
);

drop policy if exists "initiatives_photos_select_own_or_curator" on public.initiatives_photos;
create policy "initiatives_photos_select_own_or_curator"
on public.initiatives_photos
for select
to authenticated
using (
  (select auth.uid()) = submitter_id
  or (select private.has_role('curator'::public.app_role))
);

do $$
begin
  if to_regclass('public.organization_photos') is not null then
    drop policy if exists "org_photos_insert_own_draft" on public.organization_photos;
  end if;
end
$$;

drop policy if exists "spaces_photos_insert_own_draft" on public.spaces_photos;
create policy "spaces_photos_insert_own_draft"
on public.spaces_photos
for insert
to authenticated
with check (
  (select auth.uid()) = submitter_id
  and (select private.directory_entry_exists_for_photo(space_id, submitter_id))
);

drop policy if exists "initiatives_photos_insert_own_draft" on public.initiatives_photos;
create policy "initiatives_photos_insert_own_draft"
on public.initiatives_photos
for insert
to authenticated
with check (
  (select auth.uid()) = submitter_id
  and (select private.directory_entry_exists_for_photo(initiative_id, submitter_id))
);

do $$
begin
  if to_regclass('public.organization_photos') is not null then
    drop policy if exists "org_photos_delete_own_draft" on public.organization_photos;
  end if;
end
$$;

drop policy if exists "spaces_photos_delete_own_draft" on public.spaces_photos;
create policy "spaces_photos_delete_own_draft"
on public.spaces_photos
for delete
to authenticated
using (
  (select auth.uid()) = submitter_id
  and (select private.directory_entry_exists_for_photo(space_id, submitter_id))
);

drop policy if exists "initiatives_photos_delete_own_draft" on public.initiatives_photos;
create policy "initiatives_photos_delete_own_draft"
on public.initiatives_photos
for delete
to authenticated
using (
  (select auth.uid()) = submitter_id
  and (select private.directory_entry_exists_for_photo(initiative_id, submitter_id))
);

drop policy if exists "org_photo_objects_insert_own_draft" on storage.objects;
create policy "org_photo_objects_insert_own_draft"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'submission-photos'
  and (storage.foldername(name))[1] = (select auth.uid()::text)
  and (
    select private.directory_entry_exists_for_photo(
      ((storage.foldername(objects.name))[2])::uuid,
      (select auth.uid())
    )
  )
);

drop policy if exists "org_photo_objects_delete_own_draft" on storage.objects;
create policy "org_photo_objects_delete_own_draft"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'submission-photos'
  and owner_id = (select auth.uid()::text)
  and (
    select private.directory_entry_exists_for_photo(
      ((storage.foldername(objects.name))[2])::uuid,
      (select auth.uid())
    )
  )
);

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
    select * into result
    from public.directory_entries
    where id = entry_id;
    return result;
  end if;

  update public.initiatives
  set status = 'approved', updated_at = now()
  where id = entry_id and status = 'pending_review';

  if not found then
    raise exception 'Entry not found or not pending review';
  end if;

  select * into result
  from public.directory_entries
  where id = entry_id;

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
    select * into result
    from public.directory_entries
    where id = entry_id;
    return result;
  end if;

  update public.initiatives
  set status = 'rejected', updated_at = now()
  where id = entry_id and status = 'pending_review';

  if not found then
    raise exception 'Entry not found or not pending review';
  end if;

  select * into result
  from public.directory_entries
  where id = entry_id;

  return result;
end;
$$;

drop function if exists public.approve_organization(uuid);
create function public.approve_organization(org_id uuid)
returns public.directory_entries
language sql
security definer
set search_path = ''
as $$
  select * from private.approve_directory_entry(org_id);
$$;

drop function if exists public.reject_organization(uuid);
create function public.reject_organization(org_id uuid)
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

drop function if exists public.review_organization_claim(uuid, text, text);
create function public.review_organization_claim(
  claim_id uuid,
  decision text,
  reviewer_note text default null
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  reviewed_space_claim public.spaces_claims;
  reviewed_initiative_claim public.initiatives_claims;
begin
  if not (select private.has_role('curator'::public.app_role)) then
    raise exception 'Insufficient permissions';
  end if;

  if decision not in ('approved', 'rejected', 'needs_information') then
    raise exception 'Invalid claim decision';
  end if;

  select *
  into reviewed_space_claim
  from public.spaces_claims
  where id = claim_id
    and status in ('pending', 'needs_information')
  for update;

  if reviewed_space_claim.id is not null then
    if decision = 'approved' then
      update public.spaces
      set owner_user_id = reviewed_space_claim.claimant_user_id
      where id = reviewed_space_claim.space_id
        and owner_user_id is null;
    end if;

    update public.spaces_claims
    set
      status = decision::public.organization_claim_status,
      reviewed_by_user_id = (select auth.uid()),
      reviewed_at = now(),
      review_note = reviewer_note
    where id = reviewed_space_claim.id
    returning * into reviewed_space_claim;

    return jsonb_build_object(
      'entry_type', 'space',
      'id', reviewed_space_claim.id,
      'entry_id', reviewed_space_claim.space_id,
      'status', reviewed_space_claim.status
    );
  end if;

  select *
  into reviewed_initiative_claim
  from public.initiatives_claims
  where id = claim_id
    and status in ('pending', 'needs_information')
  for update;

  if reviewed_initiative_claim.id is null then
    raise exception 'Claim not found or already reviewed';
  end if;

  if decision = 'approved' then
    update public.initiatives
    set owner_user_id = reviewed_initiative_claim.claimant_user_id
    where id = reviewed_initiative_claim.initiative_id
      and owner_user_id is null;
  end if;

  update public.initiatives_claims
  set
    status = decision::public.organization_claim_status,
    reviewed_by_user_id = (select auth.uid()),
    reviewed_at = now(),
    review_note = reviewer_note
  where id = reviewed_initiative_claim.id
  returning * into reviewed_initiative_claim;

  return jsonb_build_object(
    'entry_type', 'initiative',
    'id', reviewed_initiative_claim.id,
    'entry_id', reviewed_initiative_claim.initiative_id,
    'status', reviewed_initiative_claim.status
  );
end;
$$;

drop function if exists public.relinquish_organization_ownership(uuid);
create function public.relinquish_organization_ownership(org_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_owner uuid;
begin
  current_owner := (select auth.uid());

  if current_owner is null then
    raise exception 'Authentication required';
  end if;

  update public.spaces
  set owner_user_id = null
  where id = org_id
    and owner_user_id = current_owner;

  if not found then
    update public.initiatives
    set owner_user_id = null
    where id = org_id
      and owner_user_id = current_owner;
  end if;

  if not found then
    raise exception 'Entry not found or not owned by current user';
  end if;

  return;
end;
$$;

revoke all on function public.review_organization_claim(uuid, text, text) from public;
grant execute on function public.review_organization_claim(uuid, text, text) to authenticated;
revoke all on function public.relinquish_organization_ownership(uuid) from public;
grant execute on function public.relinquish_organization_ownership(uuid) to authenticated;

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
          status in ('pending_review', 'approved')
          and (select private.has_role('curator'::public.app_role))
        )
      )
  );
$$;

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
  if not (select private.can_update_directory_entry_logo(org_id)) then
    raise exception 'Not allowed to update entry logo.';
  end if;

  update public.spaces
  set
    logo_object_path = _logo_object_path,
    logo_original_name = _logo_original_name,
    logo_mime_type = _logo_mime_type,
    logo_byte_size = _logo_byte_size
  where id = org_id;

  if not found then
    update public.initiatives
    set
      logo_object_path = _logo_object_path,
      logo_original_name = _logo_original_name,
      logo_mime_type = _logo_mime_type,
      logo_byte_size = _logo_byte_size
    where id = org_id;
  end if;

  if not found then
    update public.umbrella_organizations
    set
      logo_object_path = _logo_object_path,
      logo_original_name = _logo_original_name,
      logo_mime_type = _logo_mime_type,
      logo_byte_size = _logo_byte_size
    where id = org_id;
  end if;
end;
$$;

create or replace function public.clear_organization_logo(org_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not (select private.can_update_directory_entry_logo(org_id)) then
    raise exception 'Not allowed to update entry logo.';
  end if;

  update public.spaces
  set
    logo_object_path = null,
    logo_original_name = null,
    logo_mime_type = null,
    logo_byte_size = null
  where id = org_id;

  if not found then
    update public.initiatives
    set
      logo_object_path = null,
      logo_original_name = null,
      logo_mime_type = null,
      logo_byte_size = null
    where id = org_id;
  end if;

  if not found then
    update public.umbrella_organizations
    set
      logo_object_path = null,
      logo_original_name = null,
      logo_mime_type = null,
      logo_byte_size = null
    where id = org_id;
  end if;
end;
$$;

revoke all on function private.can_update_directory_entry_logo(uuid) from public;
revoke all on function public.set_organization_logo(uuid, text, text, text, bigint) from public;
revoke all on function public.set_organization_logo(uuid, text, text, text, bigint) from anon;
grant execute on function public.set_organization_logo(uuid, text, text, text, bigint) to authenticated;
revoke all on function public.clear_organization_logo(uuid) from public;
revoke all on function public.clear_organization_logo(uuid) from anon;
grant execute on function public.clear_organization_logo(uuid) to authenticated;

drop table if exists public.saved_organizations cascade;
drop table if exists public.organization_photos cascade;
drop table if exists public.organization_claims cascade;
drop table if exists public.organization_ownership_events cascade;
drop table if exists public.organizations cascade;

comment on table public.spaces is
  'Independent records for local places, hubs, groups, or units discovered primarily as a place or participation point.';

comment on table public.initiatives is
  'Independent records for initiatives, networks, programs, or purpose-led participation paths.';

comment on table public.umbrella_organizations is
  'Independent records for umbrella organizations that connect multiple local spaces without being initiatives.';

comment on view public.directory_entries is
  'Read-only union of spaces, initiatives, and umbrella organizations for discovery and profile queries.';
