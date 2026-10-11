-- Match the political alignment values the app uses. The June 2026 rename only
-- reached the old organizations table, so spaces, initiatives and umbrella
-- organizations kept the earlier labels and rejected every new value.

alter type public.public_position_status rename value 'no_stated_public_position' to 'neutral';
alter type public.public_position_status rename value 'has_stated_public_position' to 'official_alignment';
alter type public.public_position_status add value if not exists 'unofficial_tendency';

-- 'unknown' has no meaning in the app; treat it as not specified.
update public.spaces set public_position_status = null where public_position_status = 'unknown';
update public.initiatives set public_position_status = null where public_position_status = 'unknown';
update public.umbrella_organizations set public_position_status = null where public_position_status = 'unknown';
