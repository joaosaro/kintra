-- Capacity checks after seed-10k.sql (docs/tech-specs/discovery-search-scaling-prd.md, Phase 7).
-- Read-only. Run in the scratch project's SQL Editor and record the results in the PRD.

-- Sizes.
select
  (select count(*) from public.public_directory_entries) as approved_entries,
  pg_size_pretty(pg_database_size(current_database())) as database_size,
  pg_size_pretty(pg_total_relation_size('public.spaces')) as spaces_size,
  pg_size_pretty(pg_relation_size('public.spaces_search_vector_idx')) as spaces_fts_index,
  pg_size_pretty(pg_relation_size('public.spaces_search_name_trgm_idx')) as spaces_trgm_index;

-- Full-text path: expect a Bitmap Index Scan on spaces_search_vector_idx.
explain (analyze, buffers)
select id from public.spaces
where status = 'approved' and search_vector @@ to_tsquery('simple', 'associacao:*');

-- Typo path: expect a Bitmap Index Scan on spaces_search_name_trgm_idx.
set pg_trgm.word_similarity_threshold = 0.4;
explain (analyze, buffers)
select id from public.spaces
where status = 'approved' and 'escutero' operator(extensions.<%) search_name;
reset pg_trgm.word_similarity_threshold;

-- End-to-end RPC timings (Execution Time is the number to record).
explain analyze select * from public.search_directory('associacao:*', 'associacao');
explain analyze select * from public.search_directory(
  '(cne:* | aep:* | escuteiro:* | escuteiros:* | escutismo:* | escoteiro:* | escoteiros:* | escotismo:* | scout:* | scouts:* | scouting:*) & alvalade:*',
  'cne alvalade'
);
explain analyze select * from public.search_directory('', 'escutero');
explain analyze select * from public.search_directory('horta:*', 'horta');

-- Index route query (what /api/discovery/index reads on a cache miss).
explain analyze
select id, slug, name, acronym, entry_type, primary_category, categories, city, neighborhood,
  latitude, longitude, is_umbrella, umbrella_aliases, umbrella_organization_id,
  umbrella_relationship_label, umbrella_sort_order, organization_legal_form,
  public_position_status, religious_affiliation_status
from public.public_directory_entries
where status = 'approved'
order by name;
