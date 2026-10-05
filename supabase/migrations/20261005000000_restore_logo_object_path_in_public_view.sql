-- Restore logo_object_path to the public directory view.
--
-- The September 27 hardening migration removed this field under the label
-- "private storage metadata", but logo_object_path is needed server-side to
-- generate time-limited signed URLs (createSignedUrls). It is not user data.
-- The other excluded fields (logo_original_name, logo_mime_type,
-- logo_byte_size, source_url) stay out of the anonymous projection.
--
-- Builds on the September 28 restore_public_ownership_status migration which
-- added has_verified_owner; that column is preserved here.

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
  owner_user_id is not null as has_verified_owner,
  logo_object_path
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
  owner_user_id is not null as has_verified_owner,
  logo_object_path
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
  false as has_verified_owner,
  logo_object_path
from public.umbrella_organizations
where status = 'approved';

comment on view public.public_directory_entries is
  'Approved public directory projection. Hidden locations are projected in SQL; source fields and private upload metadata (original name, MIME type, byte size) are omitted from anonymous REST. logo_object_path is included for server-side signed URL generation.';
