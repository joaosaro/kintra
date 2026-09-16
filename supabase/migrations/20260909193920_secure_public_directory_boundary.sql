-- KIN-25: contain the public Data API boundary at the database layer.
--
-- The broad directory_entries view remains available only to authenticated
-- users whose underlying rows are visible through owner, submitter, or curator
-- RLS. Anonymous and general directory reads use the deliberately narrow
-- public_directory_entries projection below.

create or replace function private.project_public_coordinate(
  coordinate double precision,
  seed text
)
returns double precision
language sql
immutable
strict
set search_path = ''
as $$
  select round(
    (
      coordinate + (
        (
          (
            ('x' || pg_catalog.substr(pg_catalog.md5(seed), 1, 8))::bit(32)::bigint
          )::double precision / 4294967295.0
        ) * 2.0 - 1.0
      ) * 0.0025
    )::numeric,
    6
  )::double precision;
$$;

revoke all on function private.project_public_coordinate(double precision, text)
from public;

drop view if exists public.public_directory_entries;

create view public.public_directory_entries
with (security_barrier = true)
as
select
  'space'::text as entry_type,
  id,
  slug,
  name,
  acronym,
  status,
  primary_category,
  categories,
  neighborhood,
  city,
  description,
  entrance_criteria,
  organization_legal_form,
  case when location_visibility = 'exact' then address else '' end as address,
  case when location_visibility = 'exact' then postal_code else '' end as postal_code,
  website_url,
  contact_email,
  phone,
  location_visibility,
  case
    when location_visibility = 'exact' then latitude
    when location_visibility = 'approximate'
      then private.project_public_coordinate(latitude, slug || ':lat')
    else null
  end as latitude,
  case
    when location_visibility = 'exact' then longitude
    when location_visibility = 'approximate'
      then private.project_public_coordinate(longitude, slug || ':lng')
    else null
  end as longitude,
  tags,
  quote,
  activity_label,
  hours_label,
  activities,
  support_options,
  recommendations,
  public_position_status,
  public_position_text,
  religious_affiliation_status,
  religious_affiliation_text,
  false as is_umbrella,
  umbrella_organization_id,
  umbrella_relationship_label,
  umbrella_sort_order,
  umbrella_aliases,
  updated_at
from public.spaces
where status = 'approved'
union all
select
  'initiative'::text as entry_type,
  id,
  slug,
  name,
  acronym,
  status,
  primary_category,
  categories,
  neighborhood,
  city,
  description,
  entrance_criteria,
  organization_legal_form,
  case when location_visibility = 'exact' then address else '' end as address,
  case when location_visibility = 'exact' then postal_code else '' end as postal_code,
  website_url,
  contact_email,
  phone,
  location_visibility,
  case
    when location_visibility = 'exact' then latitude
    when location_visibility = 'approximate'
      then private.project_public_coordinate(latitude, slug || ':lat')
    else null
  end as latitude,
  case
    when location_visibility = 'exact' then longitude
    when location_visibility = 'approximate'
      then private.project_public_coordinate(longitude, slug || ':lng')
    else null
  end as longitude,
  tags,
  quote,
  activity_label,
  hours_label,
  activities,
  support_options,
  recommendations,
  public_position_status,
  public_position_text,
  religious_affiliation_status,
  religious_affiliation_text,
  false as is_umbrella,
  umbrella_organization_id,
  umbrella_relationship_label,
  umbrella_sort_order,
  umbrella_aliases,
  updated_at
from public.initiatives
where status = 'approved'
union all
select
  'umbrella_organization'::text as entry_type,
  id,
  slug,
  name,
  acronym,
  status,
  primary_category,
  categories,
  neighborhood,
  city,
  description,
  null::text as entrance_criteria,
  organization_legal_form,
  case when location_visibility = 'exact' then address else '' end as address,
  case when location_visibility = 'exact' then postal_code else '' end as postal_code,
  website_url,
  contact_email,
  phone,
  location_visibility,
  case
    when location_visibility = 'exact' then latitude
    when location_visibility = 'approximate'
      then private.project_public_coordinate(latitude, slug || ':lat')
    else null
  end as latitude,
  case
    when location_visibility = 'exact' then longitude
    when location_visibility = 'approximate'
      then private.project_public_coordinate(longitude, slug || ':lng')
    else null
  end as longitude,
  tags,
  quote,
  activity_label,
  hours_label,
  activities,
  support_options,
  recommendations,
  public_position_status,
  public_position_text,
  religious_affiliation_status,
  religious_affiliation_text,
  true as is_umbrella,
  null::uuid as umbrella_organization_id,
  null::text as umbrella_relationship_label,
  0 as umbrella_sort_order,
  umbrella_aliases,
  updated_at
from public.umbrella_organizations
where status = 'approved';

revoke all on table public.spaces from anon;
revoke all on table public.initiatives from anon;
revoke all on table public.umbrella_organizations from anon;
revoke all on table public.directory_entries from anon, authenticated;

drop policy if exists "spaces_select_approved_or_own" on public.spaces;
create policy "spaces_select_scoped"
on public.spaces
for select
to authenticated
using (
  (select auth.uid()) = submitter_id
  or (select auth.uid()) = owner_user_id
  or (select private.has_role('curator'::public.app_role))
);

drop policy if exists "initiatives_select_approved_or_own" on public.initiatives;
create policy "initiatives_select_scoped"
on public.initiatives
for select
to authenticated
using (
  (select auth.uid()) = submitter_id
  or (select auth.uid()) = owner_user_id
  or (select private.has_role('curator'::public.app_role))
);

drop policy if exists "umbrella_organizations_select_approved_or_curator"
on public.umbrella_organizations;
create policy "umbrella_organizations_select_curator"
on public.umbrella_organizations
for select
to authenticated
using ((select private.has_role('curator'::public.app_role)));

grant select on table public.directory_entries to authenticated;
revoke all on table public.public_directory_entries from public, anon, authenticated;
grant select on table public.public_directory_entries to anon, authenticated;

comment on view public.public_directory_entries is
  'Approved public directory projection. Hidden locations are projected in SQL; internal identity, source, notes, and media metadata are omitted.';
