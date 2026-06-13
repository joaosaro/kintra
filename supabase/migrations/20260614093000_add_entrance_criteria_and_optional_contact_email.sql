alter table public.organizations
  add column if not exists entrance_criteria text;

grant update (
  entrance_criteria
) on table public.organizations to authenticated;
