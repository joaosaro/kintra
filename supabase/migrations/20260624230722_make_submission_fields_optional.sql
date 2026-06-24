alter table public.organizations
  alter column organization_legal_form drop not null,
  alter column primary_category set default 'other',
  alter column city set default '';

update public.organizations
set primary_category = 'other'
where primary_category is null;
