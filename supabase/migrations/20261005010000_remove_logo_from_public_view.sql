-- Remove logo_object_path from the anonymous public directory projection.
--
-- The October 5 restore migration added logo_object_path back to the view to
-- unblock server-side signed URL generation. The server now fetches logo paths
-- separately using the service role client, keeping this column out of the
-- anonymous REST projection as required by KIN-25.
--
-- Restores the view to its post-hardening, post-ownership-status state
-- (matches 20260928212904_restore_public_ownership_status).

create or replace view public.public_directory_entries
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
  updated_at,
  owner_user_id is not null as has_verified_owner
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
  updated_at,
  owner_user_id is not null as has_verified_owner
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
  updated_at,
  false as has_verified_owner
from public.umbrella_organizations
where status = 'approved';

comment on view public.public_directory_entries is
  'Approved public directory projection. Hidden locations are projected in SQL; source fields and private storage metadata (logo paths, original name, MIME type, byte size) are omitted from anonymous REST. Logo paths are fetched server-side via the service role client for signed URL generation.';
