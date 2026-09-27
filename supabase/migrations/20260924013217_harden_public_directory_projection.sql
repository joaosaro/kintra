-- KIN-25 follow-up: reapply the strict anonymous public directory projection.
--
-- The restored public dataset migration widened this view back to raw location,
-- source, and private storage metadata. Keep those columns out of anonymous REST
-- and apply the location visibility contract directly in SQL.

drop policy if exists "spaces_member_affiliations_insert_own"
on public.spaces_member_affiliations;
drop policy if exists "initiatives_member_affiliations_insert_own"
on public.initiatives_member_affiliations;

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

revoke all on table public.public_directory_entries from public, anon, authenticated;
grant select on table public.public_directory_entries to anon, authenticated;

create policy "spaces_member_affiliations_insert_own"
on public.spaces_member_affiliations
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and visibility = 'private'
  and exists (
    select 1
    from public.public_directory_entries
    where public_directory_entries.id = spaces_member_affiliations.space_id
      and public_directory_entries.entry_type = 'space'
  )
);

create policy "initiatives_member_affiliations_insert_own"
on public.initiatives_member_affiliations
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and visibility = 'private'
  and exists (
    select 1
    from public.public_directory_entries
    where public_directory_entries.id = initiatives_member_affiliations.initiative_id
      and public_directory_entries.entry_type = 'initiative'
  )
);

comment on view public.public_directory_entries is
  'Approved public directory projection. Hidden locations are projected in SQL; source fields and private storage metadata are omitted from anonymous REST.';
