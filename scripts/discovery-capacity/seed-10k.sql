-- Seeds 10k synthetic approved directory entries for capacity testing
-- (docs/tech-specs/discovery-search-scaling-prd.md, Phase 7).
--
-- NEVER run this against production. It refuses to run unless the database is
-- explicitly marked as a scratch database:
--
--   create table private.kintrae_scratch_database ();
--
-- Intended for a local Supabase loaded with the baseline migration
-- (`supabase start`, then `supabase db query --local -f ...`). The data is fully
-- synthetic: no users, no personal data, no copies of production rows. Undo
-- with cleanup.sql.
--
-- Shape: 3 umbrellas; 9,000 spaces and 1,000 initiatives across the Lisbon
-- metropolitan area; about a fifth belong to an umbrella, so most rows are
-- independent and the result list is long enough to exercise "Show more".

begin;

do $$
begin
  if to_regclass('private.kintrae_scratch_database') is null then
    raise exception 'Refusing to seed: not a marked scratch database. Run "create table private.kintrae_scratch_database ();" only in a scratch database.';
  end if;
end;
$$;

-- Bulk insert without per-row triggers (umbrella protection, search fields,
-- version bumps); search fields and the version are refreshed below.
set local session_replication_role = replica;

insert into public.umbrella_organizations (
  slug, name, acronym, status, primary_category, categories, city, neighborhood,
  description, umbrella_aliases
)
values
  ('seed-umbrella-escuteiros', 'Seed Escuteiros Nacionais', 'SEN', 'approved', 'education',
   '{education,sports}', 'Lisbon', 'Centro Histórico',
   'Movimento de escutismo com agrupamentos em toda a área metropolitana.', '{escuteiros,escutismo}'),
  ('seed-umbrella-hortas', 'Seed Rede de Hortas', 'SRH', 'approved', 'environment',
   '{environment,food}', 'Lisbon', 'Alvalade / Areeiro',
   'Rede de hortas comunitárias e jardins partilhados.', '{hortas}'),
  ('seed-umbrella-cultura', 'Seed Associações Culturais', 'SAC', 'approved', 'culture',
   '{culture,leisure}', 'Lisbon', 'Arroios / Anjos',
   'Federação de associações culturais e recreativas.', '{coletividades}');

create temporary table seed_places (city text, neighborhood text, latitude double precision, longitude double precision)
on commit drop;

insert into seed_places values
  ('Lisbon', 'Centro Histórico', 38.7110, -9.1366),
  ('Lisbon', 'Centro / Avenidas', 38.7350, -9.1450),
  ('Lisbon', 'Arroios / Anjos', 38.7280, -9.1350),
  ('Lisbon', 'Alvalade / Areeiro', 38.7520, -9.1400),
  ('Lisbon', 'Estrela / Campo de Ourique', 38.7160, -9.1650),
  ('Lisbon', 'Alcântara / Belém / Ajuda', 38.7010, -9.2000),
  ('Lisbon', 'Benfica / Carnide / Telheiras', 38.7550, -9.1950),
  ('Lisbon', 'Lumiar / Santa Clara', 38.7750, -9.1600),
  ('Lisbon', 'Olivais / Parque das Nações', 38.7650, -9.1000),
  ('Lisbon', 'Marvila / Beato / Penha de França', 38.7400, -9.1150),
  ('Almada', '', 38.6790, -9.1570),
  ('Amadora', '', 38.7540, -9.2300),
  ('Barreiro', '', 38.6630, -9.0720),
  ('Cascais', '', 38.6970, -9.4210),
  ('Loures', '', 38.8300, -9.1680),
  ('Odivelas', '', 38.7930, -9.1830),
  ('Oeiras', '', 38.6970, -9.3090),
  ('Seixal', '', 38.6400, -9.1010),
  ('Sintra', '', 38.8030, -9.3810),
  ('Setúbal', '', 38.5240, -8.8880);

create temporary table seed_words (kind text, word text) on commit drop;

insert into seed_words
select 'prefix', unnest(array[
  'Associação', 'Coletivo', 'Clube', 'Centro', 'Grupo', 'Cooperativa', 'Oficina',
  'Casa', 'Rede', 'Movimento', 'Projeto', 'Núcleo'
])
union all
select 'topic', unnest(array[
  'Cultural', 'de Moradores', 'Desportivo', 'de Hortas', 'de Leitura', 'de Jogos',
  'Ambiental', 'de Bicicletas', 'Comunitário', 'de Teatro', 'de Música', 'Solidário',
  'de Bairro', 'de Saúde', 'Intergeracional', 'de Dança'
])
union all
select 'description', unnest(array[
  'Atividades culturais abertas ao bairro todas as semanas.',
  'Horta comunitária com oficinas de compostagem e partilha de sementes.',
  'Encontros de jogos de tabuleiro e noites de convívio.',
  'Apoio a famílias e recolha solidária de alimentos.',
  'Grupo de escuteiros com atividades ao ar livre.',
  'Oficina de reparação de bicicletas e passeios pela cidade.',
  'Aulas de música e ensaios abertos para todas as idades.',
  'Associação de moradores que organiza festas e limpezas do bairro.'
]);

do $$
declare
  umbrella_ids uuid[] := array(
    select id from public.umbrella_organizations where slug like 'seed-umbrella-%' order by slug
  );
  categories text[] := array[
    'food', 'culture', 'environment', 'housing', 'education', 'boardgames',
    'mobility', 'leisure', 'health', 'sports', 'other'
  ];
  target_table text;
  row_count integer;
begin
  foreach target_table in array array['spaces', 'initiatives'] loop
    row_count := case target_table when 'spaces' then 9000 else 1000 end;

    execute format(
      $sql$
        insert into public.%1$I (
          slug, name, status, primary_category, categories, city, neighborhood,
          description, location_visibility, latitude, longitude,
          umbrella_organization_id, umbrella_relationship_label, umbrella_sort_order
        )
        select
          'seed-' || %1$L || '-' || n,
          prefix.word || ' ' || topic.word || ' ' || n,
          'approved',
          category,
          array[category],
          place.city,
          place.neighborhood,
          description.word,
          case when n %% 10 = 0 then 'neighborhood_only' else 'exact' end,
          place.latitude + (random() - 0.5) * 0.03,
          place.longitude + (random() - 0.5) * 0.03,
          case when n %% 5 = 0 then $2[1 + n %% 3] end,
          case when n %% 5 = 0 then 'Grupo' end,
          case when n %% 5 = 0 then n else 0 end
        from generate_series(1, %2$s) as n
        cross join lateral (select $1[1 + (n * 7) %% array_length($1, 1)] as category) c
        cross join lateral (
          select * from seed_places order by city, neighborhood offset (n * 13) %% 20 limit 1
        ) place
        cross join lateral (
          select word from seed_words where kind = 'prefix' order by word offset (n * 3) %% 12 limit 1
        ) prefix
        cross join lateral (
          select word from seed_words where kind = 'topic' order by word offset (n * 5) %% 16 limit 1
        ) topic
        cross join lateral (
          select word from seed_words where kind = 'description' order by word offset n %% 8 limit 1
        ) description
      $sql$,
      target_table, row_count
    )
    using categories, umbrella_ids;
  end loop;
end;
$$;

set local session_replication_role = origin;

-- Fill search fields (fires the search and version triggers).
update public.umbrella_organizations set name = name where slug like 'seed-%';
update public.spaces set name = name where slug like 'seed-%';
update public.initiatives set name = name where slug like 'seed-%';

analyze public.umbrella_organizations;
analyze public.spaces;
analyze public.initiatives;

commit;

select
  (select count(*) from public.public_directory_entries) as approved_entries,
  (select count(*) from public.spaces where slug like 'seed-%')
    + (select count(*) from public.initiatives where slug like 'seed-%') as seeded_entries,
  (select version from public.directory_meta) as directory_version;
