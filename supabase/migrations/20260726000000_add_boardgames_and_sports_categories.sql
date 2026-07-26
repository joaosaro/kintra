alter table public.organizations
  drop constraint if exists organizations_primary_category_check;

alter table public.organizations
  add constraint organizations_primary_category_check check (
    primary_category is null
    or primary_category in (
      'food',
      'culture',
      'environment',
      'housing',
      'education',
      'boardgames',
      'mobility',
      'leisure',
      'health',
      'sports',
      'other'
    )
  );
