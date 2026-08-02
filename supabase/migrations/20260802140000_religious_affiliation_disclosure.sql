-- Add curator-managed religious affiliation disclosure, mirroring the public
-- political alignment disclosure pattern.

create type public.religious_affiliation_status as enum (
  'non_religious',
  'faith_based',
  'official_affiliation'
);

alter table public.organizations
  add column religious_affiliation_status public.religious_affiliation_status,
  add column religious_affiliation_text text;

comment on column public.organizations.religious_affiliation_status is
  'Curator-managed religious affiliation disclosure for public profiles.';

comment on column public.organizations.religious_affiliation_text is
  'Curator-managed public explanation for the selected religious affiliation disclosure.';

grant update (
  religious_affiliation_status,
  religious_affiliation_text
) on table public.organizations to authenticated;

with cne as (
  select id
  from public.organizations
  where slug = 'cne-corpo-nacional-de-escutas'
)
update public.organizations
set
  religious_affiliation_status = 'official_affiliation',
  religious_affiliation_text = 'CNE publicly identifies as Corpo Nacional de Escutas - Portuguese Catholic Scouting.'
where slug = 'cne-corpo-nacional-de-escutas'
  or umbrella_organization_id in (select id from cne);

create or replace function private.protect_religious_affiliation_fields()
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
      new.religious_affiliation_status is not null
      or new.religious_affiliation_text is not null
    then
      raise exception 'Only curators can set religious affiliation disclosure fields';
    end if;

    return new;
  end if;

  if
    new.religious_affiliation_status is distinct from old.religious_affiliation_status
    or new.religious_affiliation_text is distinct from old.religious_affiliation_text
  then
    raise exception 'Only curators can update religious affiliation disclosure fields';
  end if;

  return new;
end;
$$;

drop trigger if exists organizations_protect_religious_affiliation_fields
on public.organizations;

create trigger organizations_protect_religious_affiliation_fields
before insert or update on public.organizations
for each row execute function private.protect_religious_affiliation_fields();

revoke all on function private.protect_religious_affiliation_fields() from public;

create or replace function private.protect_owner_managed_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if
    old.owner_user_id = (select auth.uid())
    and not (select private.has_role('curator'::public.app_role))
    and current_setting('kintrae.ownership_operation', true) is distinct from 'true'
    and (
      new.owner_user_id is distinct from old.owner_user_id
      or new.status is distinct from old.status
      or new.slug is distinct from old.slug
      or new.acronym is distinct from old.acronym
      or new.public_position_status is distinct from old.public_position_status
      or new.public_position_text is distinct from old.public_position_text
      or new.religious_affiliation_status is distinct from old.religious_affiliation_status
      or new.religious_affiliation_text is distinct from old.religious_affiliation_text
      or new.submitter_id is distinct from old.submitter_id
    )
  then
    raise exception 'Organization owners cannot update protected fields';
  end if;

  return new;
end;
$$;

revoke all on function private.protect_owner_managed_fields() from public;
