alter table public.organizations
  add column if not exists is_umbrella boolean not null default false,
  add column if not exists umbrella_organization_id uuid
    references public.organizations (id) on delete set null,
  add column if not exists umbrella_relationship_label text,
  add column if not exists umbrella_sort_order integer not null default 0,
  add column if not exists umbrella_aliases text[] not null default '{}'::text[];

alter table public.organizations
  drop constraint if exists organizations_not_own_umbrella,
  add constraint organizations_not_own_umbrella
    check (umbrella_organization_id is null or umbrella_organization_id <> id);

create index if not exists organizations_umbrella_organization_id_idx
on public.organizations (umbrella_organization_id)
where umbrella_organization_id is not null;

create index if not exists organizations_is_umbrella_idx
on public.organizations (is_umbrella)
where is_umbrella = true;

grant select (
  is_umbrella,
  umbrella_organization_id,
  umbrella_relationship_label,
  umbrella_sort_order,
  umbrella_aliases
) on table public.organizations to anon, authenticated;

grant update (
  is_umbrella,
  umbrella_organization_id,
  umbrella_relationship_label,
  umbrella_sort_order,
  umbrella_aliases
) on table public.organizations to authenticated;

create or replace function private.protect_umbrella_managed_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select private.has_role('curator'::public.app_role)) then
    return new;
  end if;

  if tg_op = 'INSERT' then
    if
      new.is_umbrella is distinct from false
      or new.umbrella_organization_id is not null
      or new.umbrella_relationship_label is not null
      or new.umbrella_sort_order is distinct from 0
      or new.umbrella_aliases is distinct from '{}'::text[]
    then
      raise exception 'Only curators can set umbrella organization fields';
    end if;

    return new;
  end if;

  if
    new.is_umbrella is distinct from old.is_umbrella
    or new.umbrella_organization_id is distinct from old.umbrella_organization_id
    or new.umbrella_relationship_label is distinct from old.umbrella_relationship_label
    or new.umbrella_sort_order is distinct from old.umbrella_sort_order
    or new.umbrella_aliases is distinct from old.umbrella_aliases
  then
    raise exception 'Only curators can update umbrella organization fields';
  end if;

  return new;
end;
$$;

drop trigger if exists organizations_protect_umbrella_managed_fields
on public.organizations;

create trigger organizations_protect_umbrella_managed_fields
before insert or update on public.organizations
for each row execute function private.protect_umbrella_managed_fields();

revoke all on function private.protect_umbrella_managed_fields() from public;
