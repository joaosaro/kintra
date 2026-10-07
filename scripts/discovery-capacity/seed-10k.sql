-- Seeds about 10k synthetic approved directory entries for capacity testing
-- (docs/tech-specs/discovery-search-scaling-prd.md, Phase 7).
--
-- NEVER run this against production. It refuses to run unless the database is
-- explicitly marked as a scratch database:
--
--   create table private.kintrae_scratch_database ();
--
-- Run it in the scratch project's SQL Editor (it needs the postgres role to
-- set session_replication_role). Undo with cleanup.sql.
--
-- Entries are clones of the existing approved spaces and initiatives with a
-- "seed-N-" slug, a numbered name, jittered coordinates, and no logo. Only
-- every fourth copy keeps its umbrella, so most seeded rows are independent
-- and the result list is long enough to exercise "Show more".

begin;

do $$
begin
  if to_regclass('private.kintrae_scratch_database') is null then
    raise exception 'Refusing to seed: not a marked scratch database. Run "create table private.kintrae_scratch_database ();" only in a scratch project.';
  end if;
end;
$$;

-- Bulk copy without per-row triggers (owner and umbrella protection, search
-- fields, version bumps); search fields and the version are refreshed below.
set local session_replication_role = replica;

do $$
declare
  target_total constant integer := 10000;
  target_table text;
  approved_count integer;
  copies integer;
  copy_columns text;
  source_columns text;
begin
  select count(*) into approved_count
  from (
    select id from public.spaces where status = 'approved' and slug not like 'seed-%'
    union all
    select id from public.initiatives where status = 'approved' and slug not like 'seed-%'
  ) approved;

  copies := ceil((target_total - approved_count)::numeric / greatest(approved_count, 1));

  foreach target_table in array array['spaces', 'initiatives'] loop
    select
      string_agg(quote_ident(c.column_name), ', ' order by c.ordinal_position),
      string_agg('s.' || quote_ident(c.column_name), ', ' order by c.ordinal_position)
    into copy_columns, source_columns
    from information_schema.columns c
    where c.table_schema = 'public'
      and c.table_name = target_table
      and c.is_generated = 'NEVER'
      and c.column_name not in (
        'id', 'slug', 'name', 'latitude', 'longitude', 'owner_user_id',
        'umbrella_organization_id', 'umbrella_relationship_label',
        'umbrella_sort_order', 'umbrella_aliases',
        'logo_object_path', 'logo_original_name', 'logo_mime_type', 'logo_byte_size',
        'search_vector', 'search_name', 'created_at', 'updated_at'
      );

    execute format(
      $sql$
        insert into public.%1$I (
          slug, name, latitude, longitude,
          umbrella_organization_id, umbrella_relationship_label,
          umbrella_sort_order, umbrella_aliases,
          %2$s
        )
        select
          'seed-' || n || '-' || s.slug,
          s.name || ' ' || n,
          s.latitude + (random() - 0.5) * 0.05,
          s.longitude + (random() - 0.5) * 0.05,
          case when n %% 4 = 0 then s.umbrella_organization_id end,
          case when n %% 4 = 0 then s.umbrella_relationship_label end,
          case when n %% 4 = 0 then s.umbrella_sort_order else 0 end,
          case when n %% 4 = 0 then s.umbrella_aliases else '{}'::text[] end,
          %3$s
        from public.%1$I s
        cross join generate_series(1, %4$s) as n
        where s.status = 'approved' and s.slug not like 'seed-%%'
      $sql$,
      target_table, copy_columns, source_columns, copies
    );
  end loop;
end;
$$;

set local session_replication_role = origin;

-- Fill search fields for the seeded rows (fires the search and version triggers).
update public.spaces set name = name where slug like 'seed-%';
update public.initiatives set name = name where slug like 'seed-%';

analyze public.spaces;
analyze public.initiatives;

commit;

select
  (select count(*) from public.public_directory_entries) as approved_entries,
  (select count(*) from public.spaces where slug like 'seed-%')
    + (select count(*) from public.initiatives where slug like 'seed-%') as seeded_entries,
  (select version from public.directory_meta) as directory_version;
