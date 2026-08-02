create table if not exists public.spaces (
  organization_id uuid primary key
    references public.organizations (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.initiatives (
  organization_id uuid primary key
    references public.organizations (id) on delete cascade,
  created_at timestamptz not null default now()
);

comment on table public.spaces is
  'First-class membership table for organization records that represent local spaces.';

comment on table public.initiatives is
  'First-class membership table for organization records that represent initiatives, networks, programs, or umbrella profiles.';

alter table public.spaces enable row level security;
alter table public.initiatives enable row level security;

drop policy if exists "spaces_select_all" on public.spaces;
create policy "spaces_select_all"
  on public.spaces
  for select
  using (true);

drop policy if exists "initiatives_select_all" on public.initiatives;
create policy "initiatives_select_all"
  on public.initiatives
  for select
  using (true);

revoke all on table public.spaces from anon;
revoke all on table public.spaces from authenticated;
grant select on table public.spaces to anon, authenticated;

revoke all on table public.initiatives from anon;
revoke all on table public.initiatives from authenticated;
grant select on table public.initiatives to anon, authenticated;

insert into public.spaces (organization_id)
select id
from public.organizations
where organization_type = 'space'
on conflict (organization_id) do nothing;

insert into public.initiatives (organization_id)
select id
from public.organizations
where organization_type = 'initiative'
on conflict (organization_id) do nothing;

delete from public.spaces
where organization_id in (
  select id
  from public.organizations
  where organization_type <> 'space'
);

delete from public.initiatives
where organization_id in (
  select id
  from public.organizations
  where organization_type <> 'initiative'
);

create or replace function private.sync_organization_kind_membership()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.organization_type = 'space' then
    insert into public.spaces (organization_id)
    values (new.id)
    on conflict (organization_id) do nothing;

    delete from public.initiatives
    where organization_id = new.id;
  elsif new.organization_type = 'initiative' then
    insert into public.initiatives (organization_id)
    values (new.id)
    on conflict (organization_id) do nothing;

    delete from public.spaces
    where organization_id = new.id;
  else
    raise exception 'Unsupported organization type: %', new.organization_type;
  end if;

  return new;
end;
$$;

drop trigger if exists organizations_sync_kind_membership
on public.organizations;

create trigger organizations_sync_kind_membership
after insert or update of organization_type
on public.organizations
for each row execute function private.sync_organization_kind_membership();

revoke all on function private.sync_organization_kind_membership() from public;
