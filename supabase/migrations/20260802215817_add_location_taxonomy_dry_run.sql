create table if not exists public.location_taxonomy (
  id uuid primary key default gen_random_uuid(),
  region_key text not null,
  region_label text not null,
  city text not null,
  city_label text not null,
  neighborhood text not null,
  city_center_latitude double precision not null,
  city_center_longitude double precision not null,
  city_default_zoom smallint not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint location_taxonomy_region_key_check check (nullif(btrim(region_key), '') is not null),
  constraint location_taxonomy_region_label_check check (nullif(btrim(region_label), '') is not null),
  constraint location_taxonomy_city_check check (nullif(btrim(city), '') is not null),
  constraint location_taxonomy_city_label_check check (nullif(btrim(city_label), '') is not null),
  constraint location_taxonomy_neighborhood_check check (nullif(btrim(neighborhood), '') is not null),
  constraint location_taxonomy_city_center_latitude_check check (
    city_center_latitude between -90 and 90
  ),
  constraint location_taxonomy_city_center_longitude_check check (
    city_center_longitude between -180 and 180
  ),
  constraint location_taxonomy_city_default_zoom_check check (
    city_default_zoom between 1 and 22
  ),
  constraint location_taxonomy_city_neighborhood_key unique (city, neighborhood)
);

comment on table public.location_taxonomy is
  'Canonical public region, city, and neighborhood taxonomy used for discovery filters and location cleanup review.';

create index if not exists location_taxonomy_region_city_idx
on public.location_taxonomy (region_key, city);

drop trigger if exists location_taxonomy_set_updated_at
on public.location_taxonomy;

create trigger location_taxonomy_set_updated_at
  before update on public.location_taxonomy
  for each row execute function private.set_updated_at();

alter table public.location_taxonomy enable row level security;

drop policy if exists "location_taxonomy_select_active" on public.location_taxonomy;
create policy "location_taxonomy_select_active"
on public.location_taxonomy
for select
to anon, authenticated
using (is_active);

revoke all on table public.location_taxonomy from anon;
revoke all on table public.location_taxonomy from authenticated;
grant select on table public.location_taxonomy to anon, authenticated;

with seed_rows (
  region_key,
  region_label,
  city,
  city_label,
  neighborhood,
  city_center_latitude,
  city_center_longitude,
  city_default_zoom
) as (
  values
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Centro Histórico', 38.7223, -9.1393, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Centro / Avenidas', 38.7223, -9.1393, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Arroios / Anjos', 38.7223, -9.1393, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Alvalade / Areeiro', 38.7223, -9.1393, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Estrela / Campo de Ourique', 38.7223, -9.1393, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Alcântara / Belém / Ajuda', 38.7223, -9.1393, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Benfica / Carnide / Telheiras', 38.7223, -9.1393, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Lumiar / Santa Clara', 38.7223, -9.1393, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Olivais / Parque das Nações', 38.7223, -9.1393, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Lisbon', 'Lisbon', 'Marvila / Beato / Penha de França', 38.7223, -9.1393, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Alcochete', 'Alcochete', 'Alcochete / Samouco / São Francisco', 38.7553, -8.9607, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Almada', 'Almada', 'Almada / Cova da Piedade / Pragal / Cacilhas', 38.6766, -9.1569, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Almada', 'Almada', 'Caparica / Trafaria', 38.6766, -9.1569, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Almada', 'Almada', 'Charneca da Caparica / Sobreda', 38.6766, -9.1569, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Almada', 'Almada', 'Costa da Caparica', 38.6766, -9.1569, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Almada', 'Almada', 'Laranjeiro / Feijó', 38.6766, -9.1569, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Amadora', 'Amadora', 'Águas Livres', 38.7578, -9.2308, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Amadora', 'Amadora', 'Alfragide / Venteira', 38.7578, -9.2308, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Amadora', 'Amadora', 'Encosta do Sol', 38.7578, -9.2308, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Amadora', 'Amadora', 'Falagueira / Venda Nova', 38.7578, -9.2308, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Amadora', 'Amadora', 'Mina de Água', 38.7578, -9.2308, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Barreiro', 'Barreiro', 'Alto do Seixalinho / Santo André / Verderena', 38.6631, -9.0724, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Barreiro', 'Barreiro', 'Barreiro / Lavradio', 38.6631, -9.0724, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Barreiro', 'Barreiro', 'Santo António da Charneca / Palhais / Coina', 38.6631, -9.0724, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Cascais', 'Cascais', 'Alcabideche', 38.6979, -9.4215, 11),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Cascais', 'Cascais', 'Carcavelos / Parede', 38.6979, -9.4215, 11),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Cascais', 'Cascais', 'Cascais / Estoril', 38.6979, -9.4215, 11),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Cascais', 'Cascais', 'São Domingos de Rana', 38.6979, -9.4215, 11),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Loures', 'Loures', 'Bucelas / Fanhões / Lousa', 38.8309, -9.1681, 11),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Loures', 'Loures', 'Camarate / Unhos / Apelação', 38.8309, -9.1681, 11),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Loures', 'Loures', 'Loures', 38.8309, -9.1681, 11),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Loures', 'Loures', 'Moscavide / Portela', 38.8309, -9.1681, 11),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Loures', 'Loures', 'Sacavém / Prior Velho', 38.8309, -9.1681, 11),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Loures', 'Loures', 'Santa Iria de Azóia / São João da Talha / Bobadela', 38.8309, -9.1681, 11),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Loures', 'Loures', 'Santo Antão do Tojal / São Julião do Tojal', 38.8309, -9.1681, 11),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Loures', 'Loures', 'Santo António dos Cavaleiros / Frielas', 38.8309, -9.1681, 11),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Mafra', 'Mafra', 'Ericeira / Carvoeira / Santo Isidoro', 38.9379, -9.3276, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Mafra', 'Mafra', 'Mafra / Igreja Nova / Cheleiros', 38.9379, -9.3276, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Mafra', 'Mafra', 'Malveira / Milharado / São Miguel de Alcainça', 38.9379, -9.3276, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Mafra', 'Mafra', 'Venda do Pinheiro / Santo Estêvão das Galés', 38.9379, -9.3276, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Mafra', 'Mafra', 'Enxara do Bispo / Gradil / Vila Franca do Rosário / Azueira / Sobral da Abelheira / Encarnação', 38.9379, -9.3276, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Moita', 'Moita', 'Alhos Vedros', 38.6508, -8.9904, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Moita', 'Moita', 'Baixa da Banheira / Vale da Amoreira', 38.6508, -8.9904, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Moita', 'Moita', 'Moita / Gaio-Rosário / Sarilhos Pequenos', 38.6508, -8.9904, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Montijo', 'Montijo', 'Montijo / Afonsoeiro', 38.7053, -8.9739, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Montijo', 'Montijo', 'Atalaia / Alto Estanqueiro-Jardia / Canha / Pegões / Sarilhos Grandes', 38.7053, -8.9739, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Odivelas', 'Odivelas', 'Odivelas', 38.7926, -9.1838, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Odivelas', 'Odivelas', 'Pontinha / Famões', 38.7926, -9.1838, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Odivelas', 'Odivelas', 'Póvoa de Santo Adrião / Olival Basto', 38.7926, -9.1838, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Odivelas', 'Odivelas', 'Ramada / Caneças', 38.7926, -9.1838, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Oeiras', 'Oeiras', 'Algés / Linda-a-Velha / Cruz Quebrada-Dafundo', 38.6971, -9.3015, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Oeiras', 'Oeiras', 'Barcarena / Porto Salvo', 38.6971, -9.3015, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Oeiras', 'Oeiras', 'Carnaxide / Queijas', 38.6971, -9.3015, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Oeiras', 'Oeiras', 'Oeiras / Paço de Arcos / Caxias', 38.6971, -9.3015, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Palmela', 'Palmela', 'Palmela / Poceirão / Marateca', 38.569, -8.9013, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Palmela', 'Palmela', 'Pinhal Novo', 38.569, -8.9013, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Palmela', 'Palmela', 'Quinta do Anjo', 38.569, -8.9013, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Seixal', 'Seixal', 'Amora', 38.6401, -9.1015, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Seixal', 'Seixal', 'Corroios', 38.6401, -9.1015, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Seixal', 'Seixal', 'Fernão Ferro', 38.6401, -9.1015, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Seixal', 'Seixal', 'Seixal / Arrentela / Aldeia de Paio Pires', 38.6401, -9.1015, 12),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sesimbra', 'Sesimbra', 'Castelo / Santiago', 38.4445, -9.1015, 11),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sesimbra', 'Sesimbra', 'Quinta do Conde', 38.4445, -9.1015, 11),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Setúbal', 'Setúbal', 'Azeitão', 38.5244, -8.8901, 11),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Setúbal', 'Setúbal', 'Gâmbia / Pontes / Alto da Guerra / Sado', 38.5244, -8.8901, 11),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Setúbal', 'Setúbal', 'Setúbal Central', 38.5244, -8.8901, 11),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Setúbal', 'Setúbal', 'Setúbal Nascente', 38.5244, -8.8901, 11),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Agualva / Mira-Sintra', 38.8029, -9.3817, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Algueirão-Mem Martins', 38.8029, -9.3817, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Almargem do Bispo / Pero Pinheiro / Montelavar', 38.8029, -9.3817, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Cacém / São Marcos', 38.8029, -9.3817, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Casal de Cambra', 38.8029, -9.3817, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Colares / São João das Lampas / Terrugem', 38.8029, -9.3817, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Massamá / Monte Abraão', 38.8029, -9.3817, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Queluz / Belas', 38.8029, -9.3817, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Rio de Mouro', 38.8029, -9.3817, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Sintra', 'Sintra', 'Sintra', 38.8029, -9.3817, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Vila Franca de Xira', 'Vila Franca de Xira', 'Alhandra / São João dos Montes / Calhandriz', 38.9553, -8.9897, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Vila Franca de Xira', 'Vila Franca de Xira', 'Alverca do Ribatejo / Sobralinho', 38.9553, -8.9897, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Vila Franca de Xira', 'Vila Franca de Xira', 'Póvoa de Santa Iria / Forte da Casa', 38.9553, -8.9897, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Vila Franca de Xira', 'Vila Franca de Xira', 'Vialonga', 38.9553, -8.9897, 10),
  ('lisbon-metropolitan-area', 'Área Metropolitana de Lisboa', 'Vila Franca de Xira', 'Vila Franca de Xira', 'Vila Franca de Xira / Castanheira do Ribatejo / Cachoeiras', 38.9553, -8.9897, 10),
  ('coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Baixa / Centro Histórico', 40.2056, -8.4289, 12),
  ('coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Alta / Universidade', 40.2056, -8.4289, 12),
  ('coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Celas / Solum / Norton de Matos', 40.2056, -8.4289, 12),
  ('coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Olivais / Tovim / Portela', 40.2056, -8.4289, 12),
  ('coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Santa Clara / Margem Sul', 40.2056, -8.4289, 12),
  ('coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'São Martinho / Ribeira de Frades', 40.2056, -8.4289, 12),
  ('coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Eiras / Pedrulha / São Paulo de Frades', 40.2056, -8.4289, 12),
  ('coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Taveiro / Cernache / Sudoeste', 40.2056, -8.4289, 12),
  ('coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Ceira', 40.2056, -8.4289, 12),
  ('coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Mondego Este', 40.2056, -8.4289, 12),
  ('coimbra-region', 'Coimbra', 'Coimbra', 'Coimbra', 'Norte Rural de Coimbra', 40.2056, -8.4289, 12)
)
insert into public.location_taxonomy (
  region_key,
  region_label,
  city,
  city_label,
  neighborhood,
  city_center_latitude,
  city_center_longitude,
  city_default_zoom
)
select
  seed_rows.region_key,
  seed_rows.region_label,
  seed_rows.city,
  seed_rows.city_label,
  seed_rows.neighborhood,
  seed_rows.city_center_latitude,
  seed_rows.city_center_longitude,
  seed_rows.city_default_zoom
from seed_rows
on conflict (city, neighborhood) do update
set
  region_key = excluded.region_key,
  region_label = excluded.region_label,
  city_label = excluded.city_label,
  city_center_latitude = excluded.city_center_latitude,
  city_center_longitude = excluded.city_center_longitude,
  city_default_zoom = excluded.city_default_zoom,
  is_active = true;

create or replace view public.location_taxonomy_mismatch_dry_run
with (security_invoker = true) as
with organization_locations as (
  select
    organizations.id as organization_id,
    organizations.slug,
    organizations.name,
    organizations.status,
    organizations.city,
    organizations.neighborhood,
    organizations.address,
    organizations.location_visibility,
    organizations.latitude,
    organizations.longitude
  from public.organizations
),
exact_matches as (
  select
    organization_locations.organization_id
  from organization_locations
  join public.location_taxonomy
    on lower(btrim(location_taxonomy.city)) = lower(btrim(organization_locations.city))
   and lower(btrim(location_taxonomy.neighborhood)) = lower(btrim(organization_locations.neighborhood))
   and location_taxonomy.is_active
),
city_matches as (
  select distinct
    organization_locations.organization_id
  from organization_locations
  join public.location_taxonomy
    on lower(btrim(location_taxonomy.city)) = lower(btrim(organization_locations.city))
   and location_taxonomy.is_active
)
select
  organization_locations.organization_id,
  organization_locations.slug,
  organization_locations.name,
  organization_locations.status,
  organization_locations.city as current_city,
  organization_locations.neighborhood as current_neighborhood,
  organization_locations.address,
  organization_locations.location_visibility,
  organization_locations.latitude,
  organization_locations.longitude,
  case
    when nullif(btrim(organization_locations.city), '') is null then 'missing_city'
    when city_matches.organization_id is null then 'unknown_city'
    when nullif(btrim(organization_locations.neighborhood), '') is null then 'missing_neighborhood'
    when suggested_location.city is not null
      and lower(btrim(suggested_location.city)) <> lower(btrim(organization_locations.city))
      then 'neighborhood_matches_different_city'
    else 'unknown_neighborhood_for_city'
  end as mismatch_type,
  suggested_location.region_key as suggested_region_key,
  suggested_location.region_label as suggested_region_label,
  suggested_location.city as suggested_city,
  suggested_location.neighborhood as suggested_neighborhood
from organization_locations
left join exact_matches
  on exact_matches.organization_id = organization_locations.organization_id
left join city_matches
  on city_matches.organization_id = organization_locations.organization_id
left join lateral (
  select
    location_taxonomy.region_key,
    location_taxonomy.region_label,
    location_taxonomy.city,
    location_taxonomy.neighborhood
  from public.location_taxonomy
  where location_taxonomy.is_active
    and nullif(btrim(organization_locations.neighborhood), '') is not null
    and (
      lower(btrim(location_taxonomy.neighborhood)) = lower(btrim(organization_locations.neighborhood))
      or position(lower(btrim(organization_locations.neighborhood)) in lower(btrim(location_taxonomy.neighborhood))) > 0
      or position(lower(btrim(location_taxonomy.neighborhood)) in lower(btrim(organization_locations.neighborhood))) > 0
    )
  order by
    case
      when lower(btrim(location_taxonomy.city)) = lower(btrim(organization_locations.city)) then 0
      else 1
    end,
    length(location_taxonomy.neighborhood),
    location_taxonomy.city,
    location_taxonomy.neighborhood
  limit 1
) suggested_location on true
where exact_matches.organization_id is null;

comment on view public.location_taxonomy_mismatch_dry_run is
  'Dry-run report for organization city/neighborhood values that do not match public.location_taxonomy. This view does not mutate organization data.';

revoke all on table public.location_taxonomy_mismatch_dry_run from anon;
revoke all on table public.location_taxonomy_mismatch_dry_run from authenticated;
