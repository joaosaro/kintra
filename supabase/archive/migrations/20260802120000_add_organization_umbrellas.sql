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

insert into public.organizations (
  slug,
  name,
  acronym,
  description,
  organization_legal_form,
  organization_type,
  primary_category,
  categories,
  city,
  neighborhood,
  address,
  postal_code,
  website_url,
  email,
  contact_email,
  phone,
  tags,
  location_visibility,
  status,
  source_url,
  supporting_note,
  is_umbrella,
  umbrella_aliases
)
select
  'cne-corpo-nacional-de-escutas',
  'CNE — Corpo Nacional de Escutas',
  'CNE',
  'O Corpo Nacional de Escutas — Escutismo Católico Português é uma associação juvenil de educação não-formal com agrupamentos locais em Portugal. Este perfil agrega espaços locais do CNE conhecidos pela Kintrae.',
  'association',
  'initiative',
  'education',
  array['education', 'other']::text[],
  'Lisbon',
  'Centro Histórico',
  'Rua Dom Luís I, 34',
  '1200-152 Lisboa',
  'https://escutismo.pt',
  'geral@escutismo.pt',
  'geral@escutismo.pt',
  '+351 218 427 020',
  array['children', 'volunteering', 'registered-association']::text[],
  'neighborhood_only',
  'approved',
  'https://escutismo.pt/o-portal/',
  'Umbrella profile for CNE local scout groups. Child spaces are seeded in the follow-up CNE local spaces migration.',
  true,
  array[
    'CNE',
    'Corpo Nacional de Escutas',
    'Escutismo Católico Português',
    'Escuteiros CNE',
    'Escuteiros Corpo Nacional de Escutas'
  ]::text[]
where not exists (
  select 1
  from public.organizations
  where slug = 'cne-corpo-nacional-de-escutas'
);

update public.organizations
set
  name = 'CNE — Corpo Nacional de Escutas',
  acronym = 'CNE',
  description = 'O Corpo Nacional de Escutas — Escutismo Católico Português é uma associação juvenil de educação não-formal com agrupamentos locais em Portugal. Este perfil agrega espaços locais do CNE conhecidos pela Kintrae.',
  organization_legal_form = 'association',
  organization_type = 'initiative',
  primary_category = 'education',
  categories = array['education', 'other']::text[],
  city = 'Lisbon',
  neighborhood = 'Centro Histórico',
  address = 'Rua Dom Luís I, 34',
  postal_code = '1200-152 Lisboa',
  website_url = 'https://escutismo.pt',
  email = 'geral@escutismo.pt',
  contact_email = 'geral@escutismo.pt',
  phone = '+351 218 427 020',
  tags = array['children', 'volunteering', 'registered-association']::text[],
  location_visibility = 'neighborhood_only',
  status = 'approved',
  source_url = 'https://escutismo.pt/o-portal/',
  supporting_note = 'Umbrella profile for CNE local scout groups. Child spaces are seeded in the follow-up CNE local spaces migration.',
  is_umbrella = true,
  umbrella_aliases = array[
    'CNE',
    'Corpo Nacional de Escutas',
    'Escutismo Católico Português',
    'Escuteiros CNE',
    'Escuteiros Corpo Nacional de Escutas'
  ]::text[]
where slug = 'cne-corpo-nacional-de-escutas';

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
