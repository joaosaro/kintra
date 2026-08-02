# Location Taxonomy Dry Run

The migration `20260802215817_add_location_taxonomy_dry_run.sql` creates
`public.location_taxonomy` as the canonical DB-side region, city, and
neighborhood table for discovery cleanup work.

It also creates `public.location_taxonomy_mismatch_dry_run`, a read-only
operational view that reports organization rows whose `city` and `neighborhood`
values do not match the canonical taxonomy. The view does not update data and
is not granted to `anon` or `authenticated`.

Review summary counts:

```sql
select mismatch_type, count(*) as organization_count
from public.location_taxonomy_mismatch_dry_run
group by mismatch_type
order by organization_count desc, mismatch_type;
```

Review suggested mappings:

```sql
select
  slug,
  name,
  current_city,
  current_neighborhood,
  mismatch_type,
  suggested_city,
  suggested_neighborhood
from public.location_taxonomy_mismatch_dry_run
order by mismatch_type, current_city, current_neighborhood, slug;
```

Treat suggestions as review aids only. A follow-up cleanup migration should
update organization rows only after curator review confirms the intended city
and grouped neighborhood.
