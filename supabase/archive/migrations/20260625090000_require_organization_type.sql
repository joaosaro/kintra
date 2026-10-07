update public.organizations
set organization_type = 'initiative'
where organization_type is null
  or organization_type not in ('space', 'initiative');

alter table public.organizations
  drop constraint if exists organizations_organization_type_check;

alter table public.organizations
  add constraint organizations_organization_type_check
    check (organization_type in ('space', 'initiative'));

alter table public.organizations
  alter column organization_type set not null;
