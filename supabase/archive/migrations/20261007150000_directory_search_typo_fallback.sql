-- Make trigram typo matching a fallback in search_directory
-- (docs/tech-specs/discovery-search-scaling-prd.md, Phase 3 acceptance).
--
-- Comparing the new discovery path with today's on production data showed
-- "cne alvalade" also returning unrelated entries named "... Alvalade" through
-- trigram similarity. Typo matching now only runs when full-text search finds
-- nothing. Grants are unchanged (service_role only).

-- Load pg_trgm in this session so `set pg_trgm.word_similarity_threshold`
-- below refers to a defined, user-settable parameter. Otherwise roles without
-- superuser rights get "permission denied to set parameter".
select extensions.similarity('', '');

-- tsq: a to_tsquery('simple') string built by app/lib/discovery/search-query.ts.
-- raw: the visitor's text, used for trigram name similarity (typos) only when
--      the full-text query matches nothing.
-- Members of an umbrella whose name, acronym, or aliases match are returned
-- with via_umbrella = true and a lower rank unless they also match directly.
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
  -- Full-text matches. Trigram name similarity below is only a fallback for
  -- typos: run alongside full-text matching it over-matches multi-word
  -- queries (e.g. "cne alvalade" matching every entry named "... Alvalade").
  text_matches as (
    select s.id, false as is_umbrella, s.search_vector, s.search_name
    from public.spaces s, params p
    where s.status = 'approved' and s.search_vector operator(pg_catalog.@@) p.q
    union all
    select i.id, false, i.search_vector, i.search_name
    from public.initiatives i, params p
    where i.status = 'approved' and i.search_vector operator(pg_catalog.@@) p.q
    union all
    select u.id, true, u.search_vector, u.search_name
    from public.umbrella_organizations u, params p
    where u.status = 'approved' and u.search_vector operator(pg_catalog.@@) p.q
  ),
  typo_matches as (
    select s.id, false as is_umbrella, s.search_vector, s.search_name
    from public.spaces s, params p
    where s.status = 'approved'
      and pg_catalog.length(p.r) >= 3
      and p.r operator(extensions.<%) s.search_name
      and not exists (select 1 from text_matches)
    union all
    select i.id, false, i.search_vector, i.search_name
    from public.initiatives i, params p
    where i.status = 'approved'
      and pg_catalog.length(p.r) >= 3
      and p.r operator(extensions.<%) i.search_name
      and not exists (select 1 from text_matches)
    union all
    select u.id, true, u.search_vector, u.search_name
    from public.umbrella_organizations u, params p
    where u.status = 'approved'
      and pg_catalog.length(p.r) >= 3
      and p.r operator(extensions.<%) u.search_name
      and not exists (select 1 from text_matches)
  ),
  direct as (
    select * from text_matches
    union all
    select * from typo_matches
  ),
  ranked as (
    select
      d.id,
      d.is_umbrella,
      (
        pg_catalog.ts_filter(d.search_vector, '{a}'::"char"[]) operator(pg_catalog.@@) p.q
        or (pg_catalog.length(p.r) >= 3 and p.r operator(extensions.<%) d.search_name)
      ) as matches_identity,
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
    where r.is_umbrella and r.matches_identity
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
revoke execute on function public.search_directory(text, text, integer) from anon, authenticated;
grant execute on function public.search_directory(text, text, integer) to service_role;
