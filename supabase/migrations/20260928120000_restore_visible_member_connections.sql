-- Member connections are visible on organization pages again. Anonymous
-- visitors are handled by the application UI, which blurs member details.
alter table public.spaces_member_affiliations
  alter column visibility set default 'organization_page';

alter table public.initiatives_member_affiliations
  alter column visibility set default 'organization_page';

update public.spaces_member_affiliations
set visibility = 'organization_page'
where visibility = 'private';

update public.initiatives_member_affiliations
set visibility = 'organization_page'
where visibility = 'private';
