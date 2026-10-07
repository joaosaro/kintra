# PRD: Discovery Search Scaling (10k Entries on Free Tiers)

Status: In progress (Phases 1–8 shipped; 10k validated locally; one-week usage review pending)
Owner: João Saro
Last updated: 2026-10-07

Related:

- `docs/product-specs/discovery.md`
- `docs/tech-specs/production-readiness-20k-monthly-visits.md` (Priority 1, §1–§4 and §7)
- `docs/tech-specs/kintrae-technical-spec.md`
- `docs/tech-specs/kintrae-testing-strategy.md`

## 1. Problem

Discovery currently ships the entire directory to every visitor:

- `app/routes/home.tsx` calls `loadDiscovery`
  (`app/lib/discovery/discovery.server.ts`). That fetches every approved row
  from `public_directory_entries`, signs every logo, filters in JavaScript, and
  returns the full `organizations` array as well as the composed `results`.
- The client (`discovery-shell.tsx`) re-filters the full array on every filter
  change.
- Responses use `private, no-store` and `Vary: Cookie`, so nothing is cached.

With 238 entries a request to `/en` already produces 733 KB of HTML (236 KB
gzipped). Both payload and egress grow with the size of the whole directory,
not with what the visitor sees.

**Target load:** 10,000 directory entries and about 100 visitors per day (about
3k visits and about 30k page or filter requests per month), staying on the
**Supabase Free** and **Vercel Hobby** plans.

| Resource                         | Free limit | Current design at 10k             | Target after this work      |
| -------------------------------- | ---------- | --------------------------------- | --------------------------- |
| Supabase DB egress               | 5 GB/mo    | ~450 GB                           | ≤ 3 GB                      |
| Supabase cached (Storage) egress | 5 GB/mo    | logos via per-request signed URLs | ≤ 4 GB (after Phase 8)      |
| Supabase DB size                 | 500 MB     | ~30 MB                            | ~100 MB with search indexes |
| Vercel data transfer             | 100 GB/mo  | ~300 GB                           | ≤ 15 GB                     |
| Vercel Active CPU                | 4 h/mo     | high (serializing 10k rows)       | ≤ 1 h                       |
| Vercel invocations               | 1M/mo      | ~30k                              | ~60k                        |

Vercel Hobby limits are hard caps: going over one disables the feature until
the limit resets. Supabase Free has no usable backups.

## 2. Goals

1. Discovery works at 10k entries and stays within the free-tier budgets above.
2. Category, location, type, legal form, umbrella, public position and
   religious affiliation filters stay **instant**, with no network round trip.
3. Text search becomes indexed, accent-insensitive, prefix-aware and
   typo-tolerant, and is ranked in Postgres.
4. The result list is paginated (24 per page) and still works without
   JavaScript and for search engines.
5. Anonymous discovery traffic is served mostly from the Vercel CDN.
6. The directory database is backed up daily at no cost.

## 3. Non-goals

- An external search engine (Elasticsearch, Meilisearch, Typesense, Algolia).
  Postgres full-text search plus `pg_trgm` covers this scale. Revisit only if
  measurements show quality or latency gaps.
- Viewport (bounding-box) map loading or vector tiles. These are only needed
  well beyond 10k entries.
- Redesigning the discovery UI. Visual changes are limited to a "Show more"
  control and loading skeletons for cards.
- Changing profile, saved, admin or review pages beyond what shared types
  require.
- Logo delivery changes. Those are a separate later phase (Phase 8).

## 4. Solution Overview

The design is a hybrid: a client-side index for the instant structured
filters, plus server-side text search and card details.

```
                        ┌──────────── Vercel CDN (cached by version) ───────────┐
Browser ── HTML (SSR) ──┤ /:lang            anonymous: s-maxage=60, swr=600     │
        ── index ───────┤ /api/discovery/index?v=N    immutable                 │
        ── search ──────┤ /api/discovery/search?q=&v=N immutable                │
        ── cards ───────┤ /api/discovery/cards?ids=&v=N s-maxage=1800 (logos)   │
        ── saved ───────┤ /api/saved/slugs  private, no-store (auth only)       │
                        └──────────────────────────┬────────────────────────────┘
                                                   │ cache miss only
                                             Supabase Postgres
                         directory_meta.version · search_directory() RPC · GIN indexes
```

### 4.1 Versioned, cache-forever data

- `public.directory_meta` holds a single row with `version bigint`. Triggers on
  `spaces`, `initiatives` and `umbrella_organizations` bump it on any insert,
  update or delete. That covers approvals, rejections, edits and removals.
- Every public data URL includes `v=<version>`. When the data changes, the
  version changes, so cached responses never need to be invalidated.
- Public data routes use a **cookie-less, per-request** anon Supabase client.
  They never set cookies, because Vercel does not cache responses with
  `Set-Cookie`.
- Supabase is read about once per directory change per CDN region. Every other
  request reads only the version row.

### 4.2 Discovery index (client-side filtering)

`DiscoveryIndex = { version, entries: DiscoveryIndexEntry[], umbrellas: DiscoveryIndexUmbrella[] }`

- `DiscoveryIndexEntry` holds only what filtering, composition and the map need:
  `id, slug, name, acronym, organizationType, primaryCategory, categories,
city, neighborhood, location, isUmbrella, umbrellaId, organizationLegalForm,
publicPositionStatus, religiousAffiliationStatus`.
- `DiscoveryIndexUmbrella`: `id, slug, name, acronym, aliases, primaryCategory,
categories, relationshipLabel, sortOrder`.
- Coordinates come from `public_directory_entries`, which already applies
  `location_visibility` and coordinate projection. Hidden locations stay hidden.
- Size budget: ≤ 600 KB gzipped at 10k entries.

### 4.3 Text search (Postgres)

- `search_vector tsvector` on each base table, maintained by a trigger. The
  RPC reads the base tables because the public view's `security_barrier` would
  block index use. It uses the `simple` config over unaccented, lowercased
  text, with weights:
  - A: name, acronym, umbrella aliases
  - B: categories, neighborhood, city
  - C: description
- `search_name text` (unaccented `name + acronym`) with a trigram index, for
  typo tolerance.
- The `search_directory(tsq, raw, max_results)` RPC returns ranked
  `(id, rank, via_umbrella)`. Members of a matching umbrella are included with
  a lower rank.
- The query string is built in TypeScript by a pure function that whitelists
  tokens to `[a-z0-9]+`, adds the `:*` prefix and expands scout-family terms.
  This replaces the current string-interpolated `ilike` PostgREST filter.

### 4.4 Cards and pagination

- Results are composed on the client from the index, then paginated 24 at a
  time. An umbrella group counts as one result item.
- Card details (description, logo and so on) for the visible items are fetched
  in batches of up to 24 ids and cached in memory by id.
- "Show more" is a real `<Link to="?page=N+1">`. JavaScript intercepts it and
  extends the list in place. Without JavaScript, the server renders that page.

### 4.5 Server rendering and personal data

- The home loader returns `{ version, firstPage, total, filters }`, not the full
  index.
- The loader fetches the index and search results through the CDN URLs, so a
  cache hit costs no Supabase egress.
- `savedSlugs` moves to a private `api/saved/slugs` route that is called only
  for signed-in users, so anonymous HTML holds no personal data and can be
  cached.
- The duplicate `auth.getUser()` call in the home loader is removed. The loader
  reuses the root loader's user.

## 5. Requirements

### Functional

- **F1.** All existing filters behave as today, including the location filter
  saved in `localStorage` and umbrella grouping.
- **F2.** Text search matches name, acronym, categories, neighborhood, city and
  description, plus umbrella name, acronym and aliases.
- **F3.** Text search ignores accents and case, matches word prefixes ("assoc"
  finds "Associação") and tolerates small typos in names.
- **F4.** Scout-family queries ("escuteiros", "CNE", "AEP", "scouts") keep their
  current grouping and ranking behavior (`search-intent.ts`).
- **F5.** The list shows 24 results, then "Show more". The map shows all
  matching pins.
- **F6.** `?page=N` renders on the server and is crawlable.
- **F7.** Saved state, map focus, onboarding and the landing hero keep working.

### Non-functional

- **N1.** Anonymous home HTML is ≤ 60 KB gzipped.
- **N2.** Search RPC p95 is ≤ 50 ms at 10k rows (Bitmap Index Scan on GIN).
- **N3.** The search response appears ≤ 400 ms after the user stops typing
  (250 ms debounce plus the request).
- **N4.** Public data responses never include `Set-Cookie` or per-user data.
- **N5.** Signed-in responses keep `private, no-store`.
- **N6.** No new styling system or test tooling. Unit tests cover pure
  functions only (`docs/tech-specs/kintrae-testing-strategy.md`).

## 6. Task Breakdown

Each phase is planned as one PR, in order. Check off tasks as they land.

### Phase 1: Database search foundation

- [x] Create `supabase/migrations/20261007120000_directory_search.sql`.
- [x] Enable the `unaccent` and `pg_trgm` extensions in the `extensions` schema.
- [x] Add the immutable wrapper `private.immutable_unaccent(text)`.
- [x] Add `search_vector tsvector` and `search_name text` to `spaces`,
      `initiatives` and `umbrella_organizations`.
- [x] Add the trigger function `private.set_directory_search_fields()` with the
      weighting from §4.3. Attach it `before insert or update` of the searched
      columns on all 3 tables.
- [x] Backfill existing rows, with the `*_set_updated_at` triggers disabled so
      `updated_at` is not touched.
- [x] Add `GIN (search_vector)` and `GIN (search_name gin_trgm_ops)` indexes on
      all 3 tables.
- [x] ~~Recreate `public_directory_entries` with the search columns.~~ Not
      needed: the view is `security_barrier`, which stops `@@` and trigram
      predicates from reaching the GIN indexes. The RPC reads the base tables
      instead (see below), and the view is unchanged.
- [x] Create `public.directory_meta (id boolean primary key default true,
version bigint not null)`. Seed it, enable RLS with a public `select`
      policy, and grant `select` only to `anon` and `authenticated`.
- [x] Add statement-level `security definer` triggers that bump
      `directory_meta.version` on the 3 tables. This includes umbrella edits,
      which change members' context.
- [x] Create the RPC `public.search_directory(tsq text, raw text,
max_results int default 2000)`, returning
      `(id uuid, rank real, via_umbrella boolean)` and granted to `anon` and
      `authenticated`. It is `security definer` over the base tables, filters
      `status = 'approved'` explicitly, and returns only ids and ranks.
      Trigram matching uses `<%` with `word_similarity_threshold = 0.4`, for
      queries of 3 or more characters. `max_results` is clamped to 1–2000.
- [x] Narrow umbrella expansion so members are added only when the umbrella's
      name, acronym or aliases match, not its description
      (`20261007130000_narrow_directory_umbrella_expansion.sql`).
- [x] Add the "escoteiro(s)" and "escotismo" spellings (used by AEP) to the
      scout-family terms.
- [x] Restrict `search_directory` execution to `service_role`
      (`20261007140000_restrict_search_directory_to_service_role.sql`). This
      stops clients bypassing the CDN through `/rest/v1/rpc` and clears the
      Advisor warnings about anon and authenticated executing a SECURITY
      DEFINER function.
- [x] Add pure `app/lib/discovery/search-query.ts` with
      `buildDirectoryTsQuery(query)`, and export `scoutFamilyTerms` and
      `isFamilyToken` from `search-intent.ts`.
- [x] Unit tests (`tests/discovery/search-query.test.ts`) for
      `buildDirectoryTsQuery`: accents, punctuation and operator characters,
      empty input, scout expansion, deduplication and the token cap.
- [x] Apply the migration to the Supabase project `20261007120000` was applied via the SQL editor on 2026-10-07. Apply
      `20261007130000` the same way. Do not use `db push` until the migration
      history is repaired.
- [x] Run Supabase Security and Performance Advisors (2026-10-07). The only
      new findings were the `search_directory` SECURITY DEFINER warnings, now
      resolved. These findings predate this work and are out of scope: - the `public_directory_entries` security-definer view, which is the
      intentional KIN-25 boundary - the curator RPC warnings - leaked-password protection
- [ ] Verify against real data (§6 Phase 1 acceptance).

**Acceptance:**

- `EXPLAIN (ANALYZE, BUFFERS)` on the RPC with 10k seeded rows uses the GIN
  indexes and runs in ≤ 50 ms.
- An approval or status change bumps the version.

### Phase 2: Public data API routes

- [x] Add `createSupabasePublicClient()` to `app/lib/supabase.server.ts`. It is
      created per request, uses the publishable key and has no cookie adapter.
- [x] Add `app/lib/discovery/discovery-index.ts` (pure) with
      `discoveryIndexFields` and `mapDiscoveryIndexEntry`, and
      `app/lib/discovery/discovery-index.server.ts` with `getDirectoryVersion`
      and `loadDiscoveryIndexEntries`.
- [x] Add `app/lib/discovery/discovery-search.server.ts` with
      `searchDirectory(admin, query)`. It uses the service-role client because
      the RPC is not executable by anon.
- [x] Add `listOrganizationSummariesByIds(supabase, ids, admin)` to
      `app/lib/organizations/organizations.ts`. It keeps the order of the
      requested ids, skips unapproved ids, attaches umbrellas and signs logos.
- [x] Add types `DiscoveryIndex`, `DiscoveryIndexEntry` and
      `DiscoverySearchHit`. Change from the plan: there is no separate
      umbrellas list. Umbrellas are entries with `isUmbrella`, every entry
      carries its `aliases`, and the per-member umbrella label and sort order
      live on the member entry.
- [x] Add the pure request helpers in `app/lib/discovery/discovery-request.ts`
      (version, query and id parsing), and the shared cache and redirect
      helpers in `app/lib/discovery/discovery-api.server.ts`.
- [x] Add the route `api/discovery/index`:
      `public, max-age=31536000, s-maxage=31536000, immutable`. If the
      directory changes while the index is loading, it redirects instead of
      caching mixed data.
- [x] Add the route `api/discovery/search`. Queries are capped at 100
      characters (400 when longer) and use the same immutable cache.
- [x] Add the route `api/discovery/cards`. It validates UUIDs and allows at
      most 24 ids. Cache: `public, max-age=0, s-maxage=600`, because signed
      logo URLs expire after 15 minutes.
- [x] Each route redirects (302, `s-maxage=5`) a missing or stale `v` to the
      current version.
- [x] Register the routes in `app/routes.ts`.
- [x] Unit tests for index row mapping, including hidden locations and no
      leaked profile fields, and for request parsing.
- [x] Local check against production data: 261 entries; the index is 165 KB
      raw and 17.8 KB gzipped (about 680 KB gzipped estimated at 10k); search
      and cards return the expected results; logos are signed.
- [ ] Add `SUPABASE_SERVICE_ROLE_KEY` to the Vercel Preview environment. Until
      then, preview deployments fail on the home page and on the search and
      cards routes.

**Acceptance:**

- On a Vercel preview, a second `curl -sI` of each route shows
  `x-vercel-cache: HIT`, with no `Set-Cookie` and no `Vary: Cookie`.

### Phase 3: Shared pure logic

Change from the plan: composition and filtering were **not** rewritten for
`DiscoveryIndexEntry`. Index entries are converted to the existing
`OrganizationSummary` shape, with an empty description and no logo until the
entry's card loads. Composition, filtering and the UI therefore keep a single
type, and Phase 4 only changes where the data comes from.

- [x] Add `app/lib/discovery/index-summaries.ts`:
  - `indexEntriesToSummaries(entries)` resolves umbrella context from umbrella
    entries in the index. Members of an umbrella that is not in the index are
    treated as independent.
  - `mergeDiscoveryCard(summary, card)` fills in description and logos.
- [x] Add an optional `searchRanks` to `composeDiscoveryResults`. Server ranks
      add a boost of at most 60, which stays below a name match (70+), so
      description-only matches rank after name, acronym and place matches.
- [x] Add an optional `matchingIds` to `organizationMatchesFilters`
      (`discovery-filtering.ts`). When given with a query, it replaces
      client-side text matching.
- [x] Add `app/lib/discovery/pagination.ts`: `paginateResults(results, page,
pageSize = 24)` (cumulative "Show more" pages, returning the card ids
      each row needs), `getResultCardId`, and `parseDiscoveryPage`.
- [x] Unit tests (`tests/discovery/discovery-composition.test.ts`): index to
      summaries, card merge, umbrella grouping, rank ordering, server-matched
      filtering, pagination and page parsing.
- [x] Acceptance comparison on production data (old path with full summaries
      and client text matching, against the new path with index summaries and
      server matches and ranks):
  - `""`, `escuteiros`, `horta`, `alvalade`: identical.
  - `cultura`: same results; name matches now come before description-only
    matches.
  - `associação`: the `[CNE×151]` group is gone, which is intended (Phase 1's
    narrowed umbrella expansion).
  - `CNE alvalade`: added unrelated "… Alvalade" entries through trigram
    matching. Fixed with
    `20261007150000_directory_search_typo_fallback.sql`: typo matching now
    runs only when full-text search finds nothing. A read-only dry run
    returns 2 results for `cne alvalade`, as before, and 171 for the typo
    `escutero`.
- [ ] Apply `20261007150000_directory_search_typo_fallback.sql` to production.

### Phase 4: Client discovery

This phase also took over the loader part of Phase 5: the server renders the
first page from the index, because the client and the server must agree on the
view.

- [x] Move the filter predicates to `app/lib/discovery/filtering.ts`.
      `discovery-filtering.ts` re-exports them.
- [x] Add `composeDiscoveryView` (`app/lib/discovery/discovery-view.ts`): one
      filter, sort and compose pipeline shared by the server (first page) and
      the client (instant filtering).
- [x] Rewrite `loadDiscovery(request, filters, page)` (`discovery.server.ts`):
  - It reads the version.
  - It gets the index from the CDN-cached route, memoized per warm instance.
    It falls back to the database on previews with Vercel Authentication or on
    a timeout.
  - It runs server search when `q` is searchable, composes, paginates and loads
    only that page's cards.
  - It returns `{ version, filters, page, initialView, focus }`. The full
    `organizations` array is gone.
- [x] Update the `home.tsx` and `organizations.tsx` loaders to pass `request`
      and `?page=`.
- [x] Add the hook `use-discovery-index.ts`: fetches the versioned index after
      hydration and shares it across mounts. On failure, the server-rendered
      page stays.
- [x] Add the hook `use-directory-search.ts`:
  - Debounces by 250 ms, aborts stale requests and caches per query.
  - Sends a normalized query, so equivalent queries share a CDN entry.
  - Returns null while a query is pending. The view then uses instant
    client-side name and place matching.
- [x] Add the hook `use-discovery-cards.ts`: an id-keyed card cache seeded with
      the server-rendered cards. It fetches missing ids in batches of 24 and
      retries failed ids on a later render.
- [x] Update `discovery-shell.tsx`:
  - It shows the server-rendered page until the index loads.
  - It then filters, sorts and composes over the index.
  - "Show more" pages reset when the filters change.
  - The selected organization's card is loaded for the preview.
- [x] Add "Show more results" (`ButtonLink` to `?page=N+1`, intercepted on the
      client; en and pt copy). `ResultsPanel` and `DiscoveryResultsList` now
      take counts and pagination instead of the full arrays.
- [x] Map and preview: pins come from the index summaries, and the preview gets
      its description and logo from the card cache.
- [x] Stories: `createMockDiscoveryPayload` preloads summaries, so stories
      don't fetch.
- [x] Unit tests for card merging into rows, the shared view, and server-search
      eligibility (63 tests).
- [x] Browser check on production data (local dev server):
  - The index loads once.
  - Each query sends one debounced search: "associacao" returns 10 rows,
    "escutero" (typo) returns the CNE group, "cultura" 8, "alvalade" 3.
  - Cards are fetched only for rows the server didn't render.
  - No page errors. The public smoke e2e suite passes.
- [ ] "Show more" in a browser. The current data has at most 20 rows, because
      the CNE and AEP groups collapse. This needs a seeded dataset (Phase 7).

**Notes:**

- `InitiativeDiscoveryPane` is unused and unchanged.
- Signed logo URLs in the card cache expired after 15 minutes. Resolved in
  Phase 8.

### Phase 5: Home loader, caching and personal data

- [x] ~~Rewrite the `home.tsx` loader.~~ Done in Phase 4.
- [x] Remove the `.or("name.ilike.%…%")` search branches from
      `listOrganizations`. Already gone on `main`; no callers pass a query.
- [x] Add the route `api/saved/slugs` (private, no-store), reusing
      `listSavedOrganizationSlugs`.
- [x] Add the hook `use-saved-slugs.ts`. It reads signed-in state from the root
      loader and fetches saved slugs only when signed in. It refetches when
      root data revalidates, for example after a save.
- [x] The `home.tsx` and `organizations.tsx` loaders no longer call
      `auth.getUser()` or load saved slugs. `isAuthenticated` comes from the
      root loader, which removes the duplicate auth call.
- [x] Add `app/lib/discovery/discovery-http.ts`:
  - The loader marks requests without an `sb-` auth cookie as anonymous.
  - The route `headers` sends
    `public, max-age=0, s-maxage=60, stale-while-revalidate=600` with
    `Vary: Cookie` only for anonymous responses that set no cookie.
  - Signed-in responses keep `private, no-store`. Root security headers are
    preserved.
- [x] Add `shouldRevalidateDiscovery`: saving or unsaving (a POST to
      `/organizations/:slug`) no longer re-runs the discovery loader.
- [x] Unit tests (`tests/discovery/discovery-http.test.ts`): auth cookie
      detection (plain, chunked, code-verifier), anonymous and signed-in
      headers, no sharing when a cookie is set, and revalidation (68 tests).
- [x] Local check:
  - Anonymous `/pt`, `/en/organizations` and `/pt.data` send the public cache
    header with `Vary: Cookie`.
  - With an `sb-` cookie the response is `private, no-store`.
  - `api/saved/slugs` is private.
  - The public smoke e2e suite passes.
- [x] ~~Confirm anonymous `/pt` is a CDN HIT.~~ **It isn't, and can't be
      on Vercel.** Vercel's CDN no longer caches responses that vary by
      `Cookie`: it reports `MISS` with `vary_key_denied:cookie`. Dropping
      `Vary: Cookie` would serve the cached anonymous page to signed-in users,
      because the root loader puts the user in every document. So discovery
      HTML stays uncached. That is safe: nothing is shared. The cost is covered
      in §8 "Production verification". The headers stay in place because they
      are correct and harmless, and would work on a CDN that honors
      `Vary: Cookie`. Making the HTML cacheable would require deferring user
      state out of the root loader for discovery routes (§10).
- [ ] Signed in on the preview, check that saved state appears on cards and
      updates after saving.

Found while testing, not fixed here: a malformed `kintrae_locale` cookie (for
example the raw value `pt`) makes `normalizeLocale` throw in the root loader,
which returns a 500 on every page. Cookies set by the app are encoded, so it
only affects hand-made or corrupted cookies.

### Phase 6: Operations and documentation

- [x] ~~Nightly encrypted database backup~~ (`db-backup.yml`). Built and run
      once successfully on 2026-10-07. **Dropped by the owner**: the
      passphrase wasn't kept, so the backup couldn't be decrypted, and backups
      are out of scope for now. The workflow was removed.
- [x] Replace it with `.github/workflows/supabase-keepalive.yml`: a daily
      read of `directory_meta` through the Data API with the publishable key.
      It keeps the Free project from pausing after 7 idle days, uses no
      database password, and exports no data.
- [x] Update `production-readiness-20k-monthly-visits.md` §1–§5 and §7 to point
      at this work.
- [x] Add a "Discovery data and caching" section to `kintrae-technical-spec.md`.
- [x] Update `docs/ai/repository-map.md`.

### Phase 7: Load and capacity validation

- [x] In-memory simulation, no database needed. A synthetic directory of 10k
      entries built from the 261 real index entries, with 3 in 4 copies
      independent so the list is long:

  | Measure                                         | Result                     | Budget / note                             |
  | ----------------------------------------------- | -------------------------- | ----------------------------------------- |
  | Index size (raw / gzip / brotli)                | 6.2 MB / 733 KB / 378 KB   | 600 KB: over with gzip, under with brotli |
  | `indexEntriesToSummaries`                       | 1.1 ms                     | Laptop                                    |
  | `composeDiscoveryView` (default / category)     | 9.2 ms / 6.6 ms            | Laptop; expect 4–5× on slow phones        |
  | Instant text match while search is pending      | 56 ms                      | Laptop                                    |
  | With 2,000 server hits                          | 43 ms                      | Laptop                                    |
  | Default view                                    | 9,148 matching, 6,958 rows | "Show more" gets exercised                |
  | Server-rendered first page rows, **before** fix | 2 MB raw / 118 KB gzip     | ❌ group rows carried every member        |
  | Server-rendered first page rows, **after** fix  | 14 KB raw / 1.6 KB gzip    | ✅                                        |

- [x] Fix: `withoutGroupMembers` drops umbrella group member lists from
      server-rendered rows. They're only used for map focus, which waits for
      the client index; that index rebuilds full groups.
- [x] Add scratch-database scripts in `scripts/discovery-capacity/`:
  - `seed-10k.sql` clones approved entries to about 10k. It refuses to run
    unless `private.kintrae_scratch_database` exists.
  - `checks.sql` holds read-only sizes, `EXPLAIN`s and RPC timings.
  - `cleanup.sql` removes the seeded entries.
- [x] ~~Scratch Supabase project.~~ Done on a **local Supabase (Docker)**
      instead, loaded from the new baseline migration (see "Migration
      baseline" below). `seed-10k.sql` now generates **fully synthetic** data:
      3 umbrellas, 9,000 spaces and 1,000 initiatives across real Lisbon-area
      places, with no users and no copies of production rows. It runs in about
      1.3 s.
- [x] `checks.sql` at 10,003 entries:

  | Check                                                            | Result                                 |
  | ---------------------------------------------------------------- | -------------------------------------- |
  | `search_directory`: associacao / cne alvalade / escutero / horta | 17.6 / 8.8 / 5.1 / 7.8 ms              |
  | Typo path                                                        | Bitmap Index Scan on the trigram index |
  | "associacao" (37 % of rows match)                                | Seq Scan 1.9 ms (planner is correct)   |
  | Index query (CDN miss)                                           | 10.8 ms                                |
  | Database size                                                    | 32 MB (search indexes about 8 MB)      |

- [x] **Bug found and fixed:** Supabase's Data API caps responses at 1,000 rows
      (`max_rows`). At 10k the index route returned only 1,000 entries, and
      search was capped the same way. Fixed with `fetchAllPages`
      (`app/lib/discovery/fetch-all-pages.ts`), which reads stable,
      ordered ranges until the end. The index now returns all 10,003 entries.
- [x] Browser checks at 10k (dev server against the local database):
  - The index arrives about 1.1 s after navigation: 5 MB raw, 533 KB gzip.
  - "Show more" goes 24 → 48 → 72 rows, extended in place, and the header
    shows 10,003.
  - No page errors.
- [x] Typing performance: sort keys are now computed once per item instead of
      in every comparison, normalized search text is cached per summary, and
      recomposition is deferred with `useDeferredValue`. Composition at 10k
      takes 4–35 ms per keystroke on a laptop. On a phone viewport with a
      4× slower CPU (dev build), the list updates 190–260 ms after typical
      keystrokes. Worst cases are about 560 ms for a single letter matching
      half the directory, and about 730 ms when server results arrive. The
      desktop map pane adds more redraw time per keystroke.
- [ ] After a week in production, compare Vercel Usage and the Supabase usage
      dashboard with the budgets in §1, and record the results.

### Migration baseline (2026-10-07)

The local migration files and the production history had drifted apart: about
100 local versions were unrecorded, and about 30 recorded versions had no file.

- `supabase/migrations/20261007160000_baseline.sql` is the production schema
  from `supabase db dump --linked`, plus:
  - what the dump skips: the `submission-photos` bucket, 4 storage policies,
    the `on_auth_user_created` trigger and the retention cron job;
  - reference data: the `directory_meta` row and 93 `location_taxonomy` rows;
  - a default-privilege guard, so fresh databases get production's exact
    grants instead of Supabase's broad defaults.
- Verified on a fresh local database: tables, views, functions, policies,
  triggers, indexes, cron, buckets, and **every object's privileges** match
  production. The only difference is two private tables shown as `default`
  instead of an explicit owner-only grant, which means the same thing.
- The old files moved to `supabase/archive/migrations/`; `tests/migrations/`
  reads them there.
- `supabase/config.toml` was added, so `supabase start` works in the repo.
- [ ] Repair the production history: mark the old versions as reverted and the
      baseline as applied. This changes only the history table.

Possible follow-ups, if the scratch checks warrant them:

- A compact tuple encoding for the index (raw size about −60%).
- Pre-normalized search text per entry, to make instant text matching on
  phones cheaper.

### Phase 8: Logo delivery

Change from the plan: approved logos are **not** copied to a public bucket.
Copying would need sync logic in every approve, reject, upload, remove and
unpublish path. Instead, an app route serves thumbnails of approved logos only,
behind stable, cacheable URLs. Uploads were already re-encoded to WebP with
metadata stripped (`image-processing.server.ts`).

- [x] Add `app/lib/organizations/logo-url.ts`: `getPublicLogoUrl(id, path)`
      returns `/api/logos/:id?k=<key>`. The key is a 64-bit FNV hash of the
      object path: it changes when the logo changes and reveals nothing about
      the path, such as the uploader's id.
- [x] Add the route `api/logos/:id` (`public-logos.server.ts`):
  - It checks the entry is **approved** (service role, all three tables) and
    has a logo. Otherwise it returns 404, cached 60 s.
  - A stale key gets a 302 to the current one.
  - It renders a 192 px WebP thumbnail (`fit: inside`, no enlargement) with
    sharp.
  - Cache: `public, max-age=31536000, s-maxage=86400,
stale-while-revalidate=604800`. Browsers keep it a year; the CDN rechecks
    daily, so an unpublished entry's logo stops being served within a day.
- [x] Summaries (discovery cards, lists, umbrella child spaces) use these URLs
      instead of 15-minute signed URLs (`attachPublicLogoUrls`).
- [x] `api/discovery/cards` is now immutable per directory version. Logo
      changes bump the version through the entry update.
- [x] Unit tests for logo keys and URLs (71 tests).
- [x] Local check:
  - A valid logo returns a 192×192 WebP of about 5 KB.
  - A stale key returns 302.
  - Unknown and malformed ids return 404.
  - **An unapproved entry with a logo returns 404.**
  - In the browser, 15 list logos render from `/api/logos/`, with no signed
    storage URLs.
  - The public smoke e2e suite passes.
- [ ] On the Vercel preview, confirm a second request for a logo is
      `x-vercel-cache: HIT`.

Not changed: the profile page hero logo and photos (`getOrganizationBySlug`)
still use full-size signed URLs.

## 7. Risks and Mitigations

| Risk                                                                  | Mitigation                                                                               |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| A Vercel Hobby hard cap causes an outage after a traffic spike or bot | CDN caching of all public data; watch the Usage page; upgrade path is Pro at ~$20/mo     |
| Vercel Hobby terms are for non-commercial use only                    | Confirm the project qualifies, or apply for Vercel's open-source/nonprofit program       |
| Index grows past its budget                                           | Switch to compact tuple encoding; above ~30k entries, move to viewport-based map loading |
| Signed logo URLs expire while cards are cached                        | Resolved in Phase 8: stable keyed logo URLs, immutable cards                             |
| Stale version URLs pollute the cache                                  | Routes 302 to the current version                                                        |
| Ranking regressions in scout and umbrella search                      | Fixed sample-query comparison in the Phase 3 acceptance                                  |
| Supabase project pauses after 7 idle days                             | Not expected at 100 visitors/day; a scheduled backup job also touches the DB nightly     |
| Data loss on the Free plan                                            | Nightly `pg_dump` workflow (Phase 6)                                                     |

## 8. Measurements

Fill in during Phases 1, 5 and 7.

| Metric                             | Baseline (238 entries) | Target   | Measured at 10k                         |
| ---------------------------------- | ---------------------- | -------- | --------------------------------------- |
| Anonymous HTML (gzip)              | 236 KB                 | ≤ 60 KB  |                                         |
| Index (gzip)                       | n/a                    | ≤ 600 KB | 733 KB gzip / 378 KB brotli (simulated) |
| Search RPC p95                     | n/a                    | ≤ 50 ms  |                                         |
| Server response `/pt` (cache miss) | 380–450 ms             | ≤ 400 ms |                                         |
| Supabase egress / month            | n/a                    | ≤ 3 GB   |                                         |
| Vercel transfer / month            | n/a                    | ≤ 15 GB  |                                         |

### Production verification (2026-10-07, `kintrae.vercel.app`, 261 entries)

| Check                                         | Result                                                          |
| --------------------------------------------- | --------------------------------------------------------------- |
| `/api/discovery/index?v=` second request      | `HIT`, brotli                                                   |
| `/api/discovery/search?v=&q=` second request  | `HIT`, brotli                                                   |
| `/api/discovery/cards?v=&ids=` second request | `HIT`                                                           |
| `/api/logos/:id?k=` second request            | `HIT`, `image/webp`                                             |
| `/pt` document                                | `MISS` every time (`Vary: Cookie` is not cacheable on Vercel)   |
| `/pt` total time (uncached, from Lisbon)      | about 1.35 s with functions in `iad1` and the DB in `eu-west-1` |

Fix: `vercel.json` pins functions to `dub1`, next to the Supabase region
(`eu-west-1`). On the PR preview, `x-vercel-id` shows `dub1`, and the uncached
`/pt` drops to **0.42–0.56 s** warm (2.8 s on a cold start).

Revised budget with uncached discovery HTML (about 30k document requests per
month at 10k entries):

- Vercel: about 30k function invocations, roughly 1 CPU-hour of SSR, and
  about 1–2 GB of HTML transfer.
- The loader's index read goes through the CDN-cached route and is memoized
  per warm instance. Worst case, every request misses the memo: about 12–22 GB
  of internal transfer, still under 100 GB.
- Supabase: the version row plus about 24 card rows per request, roughly
  1 GB/month. Index reads only happen on CDN misses, once per directory
  version per region.

## 9. Backup Restore

Out of scope for now (2026-10-07). The automated encrypted backup was removed
(see Phase 6). Database backups, a restore drill and Storage object backups
remain open in `production-readiness-20k-monthly-visits.md` §5. To restore the
schema into a fresh database, apply `supabase/migrations/` (the baseline
recreates the schema, grants, storage policies, cron job and reference data,
but not content).

## 10. Open Questions

- Cacheable discovery HTML on Vercel would need the root loader to skip user
  state on discovery routes. The header would then load the session
  client-side, for example from an `/api/session` route that also refreshes
  auth cookies. That touches auth, so it should be its own change, and only if
  measured cost or latency calls for it.

- Should the location filter move from `localStorage` into the URL, for
  shareable filtered links? This is not required for this work.
- Should search also match profile fields such as `tags` and `activities`? That
  would add weight-C terms to the trigger.
