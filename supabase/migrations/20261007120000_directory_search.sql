-- Discovery search foundation (docs/tech-specs/discovery-search-scaling-prd.md, Phase 1).
--
-- Adds indexed, accent-insensitive, prefix-aware and typo-tolerant text search
-- over the approved public directory, plus a directory version that public
-- data URLs use as a cache key.
--
-- The search RPC reads the base tables instead of public_directory_entries:
-- that view is a security_barrier view, which stops non-leakproof predicates
-- such as `@@` from reaching the GIN indexes. The RPC only returns ids and
-- ranks of approved entries, built from fields the public view already exposes.

create extension if not exists unaccent with schema extensions;
create extension if not exists pg_trgm with schema extensions;

create or replace function private.immutable_unaccent(value text)
returns text
language sql
immutable
parallel safe
strict
set search_path = ''
as $$
  select extensions.unaccent('extensions.unaccent'::regdictionary, value)
$$;

revoke all on function private.immutable_unaccent(text) from public;

-- Search fields --------------------------------------------------------------

alter table public.spaces
  add column if not exists search_vector tsvector,
  add column if not exists search_name text;

alter table public.initiatives
  add column if not exists search_vector tsvector,
  add column if not exists search_name text;

alter table public.umbrella_organizations
  add column if not exists search_vector tsvector,
  add column if not exists search_name text;

-- Weights: A = name, acronym (and aliases on umbrellas), B = categories, place
-- (and umbrella aliases on members), C = description.
create or replace function private.set_directory_search_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  aliases text := pg_catalog.array_to_string(coalesce(new.umbrella_aliases, '{}'::text[]), ' ');
  is_umbrella_table boolean := tg_table_name = 'umbrella_organizations';
begin
  new.search_name := private.immutable_unaccent(
    pg_catalog.lower(pg_catalog.concat_ws(' ', new.name, new.acronym))
  );

  new.search_vector :=
    pg_catalog.setweight(
      pg_catalog.to_tsvector(
        'pg_catalog.simple'::regconfig,
        private.immutable_unaccent(pg_catalog.lower(pg_catalog.concat_ws(
          ' ',
          new.name,
          new.acronym,
          case when is_umbrella_table then aliases end
        )))
      ),
      'A'
    )
    || pg_catalog.setweight(
      pg_catalog.to_tsvector(
        'pg_catalog.simple'::regconfig,
        private.immutable_unaccent(pg_catalog.lower(pg_catalog.concat_ws(
          ' ',
          pg_catalog.array_to_string(coalesce(new.categories, '{}'::text[]), ' '),
          new.neighborhood,
          new.city,
          case when not is_umbrella_table then aliases end
        )))
      ),
      'B'
    )
    || pg_catalog.setweight(
      pg_catalog.to_tsvector(
        'pg_catalog.simple'::regconfig,
        private.immutable_unaccent(pg_catalog.lower(coalesce(new.description, '')))
      ),
      'C'
    );

  return new;
end;
$$;

revoke all on function private.set_directory_search_fields() from public;

drop trigger if exists spaces_set_search_fields on public.spaces;
create trigger spaces_set_search_fields
before insert or update of name, acronym, umbrella_aliases, categories, neighborhood, city, description
on public.spaces
for each row execute function private.set_directory_search_fields();

drop trigger if exists initiatives_set_search_fields on public.initiatives;
create trigger initiatives_set_search_fields
before insert or update of name, acronym, umbrella_aliases, categories, neighborhood, city, description
on public.initiatives
for each row execute function private.set_directory_search_fields();

drop trigger if exists umbrella_organizations_set_search_fields on public.umbrella_organizations;
create trigger umbrella_organizations_set_search_fields
before insert or update of name, acronym, umbrella_aliases, categories, neighborhood, city, description
on public.umbrella_organizations
for each row execute function private.set_directory_search_fields();

-- Backfill without touching updated_at.
alter table public.spaces disable trigger spaces_set_updated_at;
alter table public.initiatives disable trigger initiatives_set_updated_at;
alter table public.umbrella_organizations disable trigger umbrella_organizations_set_updated_at;

update public.spaces set name = name;
update public.initiatives set name = name;
update public.umbrella_organizations set name = name;

alter table public.spaces enable trigger spaces_set_updated_at;
alter table public.initiatives enable trigger initiatives_set_updated_at;
alter table public.umbrella_organizations enable trigger umbrella_organizations_set_updated_at;

create index if not exists spaces_search_vector_idx
  on public.spaces using gin (search_vector);
create index if not exists spaces_search_name_trgm_idx
  on public.spaces using gin (search_name extensions.gin_trgm_ops);
create index if not exists initiatives_search_vector_idx
  on public.initiatives using gin (search_vector);
create index if not exists initiatives_search_name_trgm_idx
  on public.initiatives using gin (search_name extensions.gin_trgm_ops);
create index if not exists umbrella_organizations_search_vector_idx
  on public.umbrella_organizations using gin (search_vector);
create index if not exists umbrella_organizations_search_name_trgm_idx
  on public.umbrella_organizations using gin (search_name extensions.gin_trgm_ops);

-- Directory version ----------------------------------------------------------

create table if not exists public.directory_meta (
  id boolean primary key default true check (id),
  version bigint not null default 1,
  updated_at timestamptz not null default now()
);

comment on table public.directory_meta is
  'Single-row directory version. Bumped on any change to spaces, initiatives, or umbrella organizations; public discovery data URLs use it as a cache key.';

insert into public.directory_meta (id) values (true) on conflict (id) do nothing;

alter table public.directory_meta enable row level security;

drop policy if exists "Directory meta is public" on public.directory_meta;
create policy "Directory meta is public"
on public.directory_meta
for select
to anon, authenticated
using (true);

revoke all on table public.directory_meta from anon, authenticated;
grant select on table public.directory_meta to anon, authenticated;

create or replace function private.bump_directory_version()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.directory_meta
  set version = version + 1, updated_at = pg_catalog.now()
  where id;

  return null;
end;
$$;

revoke all on function private.bump_directory_version() from public;

drop trigger if exists spaces_bump_directory_version on public.spaces;
create trigger spaces_bump_directory_version
after insert or update or delete on public.spaces
for each statement execute function private.bump_directory_version();

drop trigger if exists initiatives_bump_directory_version on public.initiatives;
create trigger initiatives_bump_directory_version
after insert or update or delete on public.initiatives
for each statement execute function private.bump_directory_version();

drop trigger if exists umbrella_organizations_bump_directory_version on public.umbrella_organizations;
create trigger umbrella_organizations_bump_directory_version
after insert or update or delete on public.umbrella_organizations
for each statement execute function private.bump_directory_version();

-- Search RPC -----------------------------------------------------------------

-- Load pg_trgm in this session so `set pg_trgm.word_similarity_threshold`
-- below refers to a defined, user-settable parameter. Otherwise roles without
-- superuser rights get "permission denied to set parameter".
select extensions.similarity('', '');

-- tsq: a to_tsquery('simple') string built by app/lib/discovery/search-query.ts.
-- raw: the visitor's text, used only for trigram name similarity (typos).
-- Members of a matching umbrella are returned with via_umbrella = true and a
-- lower rank unless they also match directly.
create or replace function public.search_directory(
  tsq text,
  raw text,
  max_results integer default 2000
)
returns table (id uuid, rank real, via_umbrella boolean)
language sql
stable
security definer
set search_path = ''
set pg_trgm.word_similarity_threshold = 0.4
as $$
  with params as (
    select
      case
        when coalesce(pg_catalog.btrim(search_directory.tsq), '') = '' then null
        else pg_catalog.to_tsquery('pg_catalog.simple'::regconfig, search_directory.tsq)
      end as q,
      pg_catalog.left(
        private.immutable_unaccent(pg_catalog.lower(pg_catalog.btrim(coalesce(search_directory.raw, '')))),
        100
      ) as r
  ),
  direct as (
    select s.id, false as is_umbrella, s.search_vector, s.search_name
    from public.spaces s, params p
    where s.status = 'approved'
      and (
        s.search_vector operator(pg_catalog.@@) p.q
        or (pg_catalog.length(p.r) >= 3 and p.r operator(extensions.<%) s.search_name)
      )
    union all
    select i.id, false, i.search_vector, i.search_name
    from public.initiatives i, params p
    where i.status = 'approved'
      and (
        i.search_vector operator(pg_catalog.@@) p.q
        or (pg_catalog.length(p.r) >= 3 and p.r operator(extensions.<%) i.search_name)
      )
    union all
    select u.id, true, u.search_vector, u.search_name
    from public.umbrella_organizations u, params p
    where u.status = 'approved'
      and (
        u.search_vector operator(pg_catalog.@@) p.q
        or (pg_catalog.length(p.r) >= 3 and p.r operator(extensions.<%) u.search_name)
      )
  ),
  ranked as (
    select
      d.id,
      d.is_umbrella,
      (
        coalesce(pg_catalog.ts_rank_cd(d.search_vector, p.q), 0)
        + case
            when pg_catalog.length(p.r) >= 3
              then extensions.word_similarity(p.r, d.search_name)
            else 0
          end
      )::real as rank
    from direct d, params p
  ),
  members as (
    select m.id, (r.rank * 0.5)::real as rank
    from ranked r
    join (
      select s.id, s.umbrella_organization_id
      from public.spaces s
      where s.status = 'approved' and s.umbrella_organization_id is not null
      union all
      select i.id, i.umbrella_organization_id
      from public.initiatives i
      where i.status = 'approved' and i.umbrella_organization_id is not null
    ) m on m.umbrella_organization_id = r.id
    where r.is_umbrella
  ),
  combined as (
    select ranked.id, ranked.rank, false as via_umbrella from ranked
    union all
    select members.id, members.rank, true from members
  )
  select combined.id, pg_catalog.max(combined.rank) as rank, pg_catalog.bool_and(combined.via_umbrella)
  from combined
  group by combined.id
  order by 2 desc, combined.id
  limit least(greatest(coalesce(search_directory.max_results, 2000), 1), 2000);
$$;

comment on function public.search_directory(text, text, integer) is
  'Ranked ids of approved directory entries matching a text query. Returns no row data beyond id, rank, and whether the match came through an umbrella.';

revoke all on function public.search_directory(text, text, integer) from public;
grant execute on function public.search_directory(text, text, integer) to anon, authenticated;
