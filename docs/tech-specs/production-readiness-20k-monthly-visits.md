# Production Readiness Assessment for 20k Monthly Visits

## Status

- Stage: Assessment
- Date: September 8, 2026
- Scope: Application code, Supabase, deployment infrastructure, operations,
  security, testing, and expected capacity
- Related references:
  - [Kintrae Technical Specification](./kintrae-technical-spec.md)
  - [Kintrae Testing Strategy](./kintrae-testing-strategy.md)
  - [Delivery Checklist](../ai/delivery-checklist.md)

## Executive Summary

Kintrae should be able to serve 500 active users and approximately 20,000
visits per month on modest infrastructure, provided that "active users" means
monthly or weekly active users rather than 500 simultaneous users.

The expected traffic is not, by itself, a difficult scaling target. Twenty
thousand visits per month averages approximately 667 visits per day. The
current application architecture does not require Kubernetes, microservices,
Redis, database read replicas, or sharding at this scale.

The project is not yet operationally production-ready, however. The main risks
are missing deployment and recovery procedures, non-blocking CI, absent
observability and abuse controls, and public discovery responses that load and
serialize the complete directory on every request.

The recommended production baseline is:

- One always-on Node.js 24 LTS application instance with 1 vCPU and 512 MB to
  1 GB RAM.
- A second application instance only if deployments and restarts must not cause
  brief downtime.
- A CDN or hosting edge for compression and immutable static-asset caching.
- A production Supabase project with managed backups and a separate staging
  project.
- Edge rate limiting, structured error reporting, uptime monitoring, and
  latency/error alerts.
- Blocking CI gates for type checking, linting, building, migrations, and a
  reliable smoke suite.

## Assessment Method

This assessment reviewed:

- React Router loaders, actions, and server helpers.
- Supabase client creation, migrations, RLS policies, indexes, views, storage,
  and privileged functions.
- The Docker image and GitHub Actions workflow.
- Public discovery and community idea query behavior.
- The repository testing policy and Playwright smoke suite.
- Production build output and representative server response behavior.

The following checks were run on September 8, 2026:

| Check               | Result                                        |
| ------------------- | --------------------------------------------- |
| `npm run typecheck` | Passed                                        |
| `npm run lint`      | Passed with one React hook dependency warning |
| `npm run build`     | Passed with a large MapLibre chunk warning    |
| `npm run e2e`       | 5 passed, 1 failed, 1 skipped                 |

The dependency advisory audit could not be verified during this assessment.
Dependency scanning should therefore be added to CI rather than treated as a
completed check.

## Existing Strengths

The project already has several good foundations:

- A new Supabase SSR client is created per request.
- Auth-sensitive responses preserve Supabase response headers and refreshed
  cookies.
- RLS is enabled broadly across exposed application tables.
- The shared `directory_entries` view uses `security_invoker`.
- Privileged database functions generally revoke public execution, explicitly
  grant intended roles, and set a controlled search path.
- Application roles are stored in `user_roles` rather than user-editable
  metadata.
- Public location privacy is projected server-side.
- Uploads have type, count, and size constraints.
- Migrations contain useful indexes for common ownership, moderation, media,
  saved-entry, affiliation, and community-idea queries.
- Type checking and the production build currently succeed.

These controls make the existing architecture a reasonable base to harden. A
rewrite is not warranted for the expected traffic.

## Priority 0: Required Before Production Launch

### 1. Define the production deployment

The repository contains a Dockerfile but no complete deployment definition.
The hosting target also remains listed as pending in the technical
specification.

The deployment needs to define:

- Hosting provider and production region.
- Public domain, TLS, DNS, and CDN behavior.
- Runtime environment variables and secret ownership.
- Minimum and maximum application instances.
- Restart and health-check behavior.
- Deployment promotion and rollback procedure.
- Staging and production environment separation.
- Log retention and access.

The application and Supabase project should normally be placed in nearby
regions to reduce request latency.

### 2. Harden the production container

The current Dockerfile uses Node.js 20. Node.js marks version 20 as end-of-life
and recommends Active LTS or Maintenance LTS releases for production. Kintrae
should use Node.js 24 LTS consistently in local development, CI, build, and
runtime images.

The image should also:

- Run under an unprivileged user.
- Set the production runtime environment explicitly.
- Expose and document the expected port.
- Include a container health check or integrate with the hosting provider's
  liveness and readiness checks.
- Handle `SIGTERM` and graceful shutdown within the provider's deadline.
- Use a narrowly scoped final image.

The Docker build context currently does not exclude `.env`, `.git`, test
artifacts, or other local files. `.dockerignore` must exclude all `.env*` files
except an explicitly safe example file. Even when a secret is not copied into
the final image, sending it to a remote image builder or retaining it in an
intermediate build layer is an unnecessary exposure.

Reference: [Node.js release schedule](https://nodejs.org/en/about/previous-releases).

### 3. Make CI and deployment checks blocking

The current GitHub Actions workflow is explicitly optional. It can skip when
secrets are absent and uses `continue-on-error` for the E2E command. A failing
browser test therefore does not prevent a merge or deployment.

A required pull-request workflow should run:

1. `npm ci`
2. `npm run format:check`
3. `npm run typecheck`
4. `npm run lint`
5. `npm run build`
6. Supabase migration validation against an isolated local or staging database
7. A deterministic public smoke suite

Production deployment should run only from a protected branch after these
checks pass. Database migrations should be applied by one controlled release
step, not independently by every application replica.

The current smoke failure is assertion drift: the test expects a result label
such as `238 results`, while the product now renders `238 communities`. One
organization-profile test may also skip when its expected selector or fixture
is unavailable. The smoke suite should use stable product semantics and
deterministic data.

### 4. Add observability and alerting

There is no repository-level production observability implementation. Console
output alone is not enough to diagnose intermittent SSR, Supabase, OAuth,
storage, or email failures.

Add:

- Structured server logs with timestamps, severity, route, status, duration,
  environment, and request/correlation ID.
- Central exception reporting with source maps and release identifiers.
- External uptime checks for the public site and a lightweight health route.
- Alerts for elevated 5xx rates, authentication failures, high p95 latency,
  database saturation, storage errors, and failed notifications.
- Dashboards for request volume, p50/p95/p99 latency, error rate, container
  CPU/memory, Supabase query latency, and storage/bandwidth usage.
- Sensitive-data scrubbing for logs and error reports.

Suggested initial service objectives are 99.9% monthly availability, less than
1% server error rate, and a p95 cached public response time below 600 ms. These
targets should be adjusted after observing real traffic.

### 5. Establish backup and recovery procedures

> Status (2026-10-07): partly done. There is a nightly encrypted logical backup to GitHub Actions artifacts (`.github/workflows/db-backup.yml`), with setup and restore steps in the [discovery search PRD](./discovery-search-scaling-prd.md) §9. Still open: a restore drill, an RPO/RTO, and Storage object backups.

The production plan must define a recovery point objective, recovery time
objective, and responsible operator.

At minimum:

- Use managed daily database backups.
- Keep a periodic logical export outside the production project.
- Protect uploaded Storage objects separately.
- Document restoration, secret rotation, and rollback procedures.
- Perform and record a restore drill before launch and periodically afterward.

Supabase's database backup does not include the contents of Storage objects; it
only contains their database metadata. Restoring a database backup will not
restore an object that was deleted from Storage. Kintrae therefore needs a
separate object-storage recovery strategy.

Reference: [Supabase database backups](https://supabase.com/docs/guides/platform/backups).

### 6. Add application-level abuse protection

Supabase Auth rate limits protect Supabase authentication endpoints. They do
not protect Kintrae's custom route actions.

Rate limits and quotas are needed for:

- The anonymous Join the team contact form.
- Organization submissions and edits.
- Community idea creation, joining, replies, updates, and reports.
- Ownership claims.
- Save and affiliation mutations.
- Photo and logo uploads.

Controls should combine IP-based limits, authenticated-user limits, short
burst limits, daily quotas, and payload-size limits. Return `429 Too Many
Requests` with appropriate retry guidance. Apply CAPTCHA or Turnstile to
anonymous forms when abuse risk justifies the extra friction.

The current contact form has a honeypot, which is useful but insufficient as
the only abuse control.

References:

- [Supabase Auth rate limits](https://supabase.com/docs/guides/auth/rate-limits)
- [Supabase CAPTCHA protection](https://supabase.com/docs/guides/auth/auth-captcha)

### 7. Add production security headers and maintenance checks

Define security headers at the application or hosting edge:

- Content Security Policy.
- HTTP Strict Transport Security.
- `X-Content-Type-Options: nosniff`.
- A restrictive framing policy through CSP `frame-ancestors`.
- Referrer Policy.
- Permissions Policy.

The CSP must account for Supabase, Google Fonts, OpenFreeMap, Photon, Nominatim,
and application image sources without using unnecessarily broad wildcards.

Also add:

- Automated dependency and container-image vulnerability scanning.
- Secret scanning and protected deployment secrets.
- Periodic key rotation.
- Explicit origin/CSRF review for every state-changing action.
- A scheduled Supabase Security and Performance Advisor review.

Supabase recommends reviewing RLS, indexes, Advisors, backups, SMTP, and load
behavior before production launch.

References:

- [Supabase production checklist](https://supabase.com/docs/guides/deployment/going-into-prod)
- [Supabase Security and Performance Advisors](https://supabase.com/docs/guides/database/database-advisors)

## Priority 1: Capacity and Performance Work

The execution plan for §1–§4 and the search part of §7 is in
[`discovery-search-scaling-prd.md`](./discovery-search-scaling-prd.md).

### 1. Bound public list queries

> Status (2026-10-07): done for discovery. The page renders 24 rows at a time, filters and text search run server-side, and there's a compact index. See the [discovery search PRD](./discovery-search-scaling-prd.md). Other collections (members, updates, moderation, admin) are still unbounded.

The public directory query returns every approved entry and has no pagination
or hard result limit. The loader then filters much of that data in JavaScript.
Community idea lists and idea detail collections are also unbounded.

This behavior is acceptable for a small seed dataset but scales with total
content rather than with the number of results a visitor can see.

Implement:

- Cursor pagination for result lists.
- Hard maximum page sizes.
- Server-side category, type, location, status, and search filters.
- A compact map projection distinct from full result cards.
- Bounded member, update, reply, moderation, and administration collections.
- Database counts that do not require returning complete rows.

### 2. Reduce the discovery response

> Status (2026-10-07): done. The discovery HTML carries only the requested page and its cards. The full directory moved to a compact, immutable, CDN-cached index route (about 18 KB gzipped for 261 entries).

With 238 visible communities, a representative production-mode request to
`/en` measured:

- 733 KB of uncompressed HTML.
- 236 KB transferred with compression.
- Approximately 380 to 450 ms server response time from the local application
  to the configured remote services.

At one discovery page load per visit, the compressed HTML alone represents
approximately 4.7 GB per month for 20,000 visits. JavaScript, CSS, fonts,
images, and map tiles are additional.

The discovery payload appears to include overlapping full organization and
result collections. It should return one normalized compact dataset or only
the records needed for the current view. Large descriptions and profile-only
fields should not be sent for every map marker.

### 3. Cache anonymous public data

> Status (2026-10-07): done for discovery. Anonymous discovery documents get `s-maxage=60, stale-while-revalidate=600` with `Vary: Cookie`, and the versioned data routes are immutable. Saved state moved to the private `/api/saved/slugs`.

Every server client currently applies `private, no-store` and `Vary: Cookie`.
That is correct for personalized and authentication-sensitive responses but
prevents shared caching of the public directory.

Separate stable public data from personalized state:

- Cache approved directory projections at the CDN or application layer.
- Keep saved state, roles, and member data private and uncached.
- Use short TTLs plus revalidation or cache tags after moderation changes.
- Consider ETags for public directory responses.
- Preserve `no-store` for authentication, profile, review, and administration
  routes.

### 4. Avoid redundant authentication work

> Status (2026-10-07): done for discovery. The home and organizations loaders no longer call `auth.getUser()` and rely on the root loader.

The root loader verifies the user for every request. The home loader then calls
`auth.getUser()` again. Nested routes should reuse one request-scoped auth
result through framework context or middleware so identity verification is not
duplicated.

This is not a capacity blocker at 20,000 visits, but it adds latency and
Supabase requests to the most frequently visited route.

### 5. Improve public media delivery

> Status (2026-10-07): planned as Phase 8 of the [discovery search PRD](./discovery-search-scaling-prd.md).

Directory requests generate signed URLs for approved logos, and profile
requests generate signed URLs for approved photos. Public, approved media
should use a stable cacheable delivery path where the privacy model allows it.
Draft and moderation-only media must remain private.

A good separation is:

- Private bucket or paths for pending uploads.
- Stable CDN-backed public paths for approved media.
- Promotion or copying as part of moderation approval.
- Image dimension limits, metadata stripping, and server-side re-encoding.

### 6. Review client bundle cost

The production build reports a MapLibre JavaScript chunk of approximately
1.03 MB minified and 273 KB gzip. Map code should remain route-split and load
only when the map is visible or about to become visible. The application should
also verify that a list-first mobile experience does not download map code and
tiles unnecessarily.

The lint warning in `use-maplibre-map.ts` should be resolved because missing
effect dependencies can also cause stale map state.

### 7. Verify database behavior against production data

> Status (2026-10-07): discovery search now runs in PostgreSQL (`search_directory`, GIN full-text and trigram indexes). `EXPLAIN` on about 10k seeded rows is still pending (PRD Phase 7).

The migration history includes many relevant indexes and sound RLS patterns,
but production performance cannot be established from migration files alone.

Before launch:

- Run Supabase Security and Performance Advisors.
- Confirm all deployed migrations match version control.
- Inspect `pg_stat_statements` after staging load tests.
- Run `EXPLAIN (ANALYZE, BUFFERS)` for discovery, moderation, affiliation,
  ownership, and idea-detail query patterns.
- Verify foreign-key indexes and RLS policy costs.
- Add trigram or full-text indexes only after the final search query is moved
  into PostgreSQL and measured.

The current `%query%` search and in-memory filtering will become a concern as
the directory grows into the thousands, but it is not currently a reason to
introduce an external search service.

## Testing Strategy Changes

The current testing policy disallows tests for most routes, server workflows,
database behavior, and authenticated journeys. That policy leaves the
highest-risk production boundaries largely unverified.

Retain lightweight tests, but add focused integration coverage for:

- Anonymous versus authenticated RLS reads.
- Member, curator, admin, and owner permissions.
- Location privacy projections.
- Organization submission and moderation transitions.
- Ownership claims and challenges.
- Community idea membership and visibility.
- Storage upload and approval access.
- OAuth callback and safe redirects.
- User deletion and dependent-record cleanup.

These tests should use an isolated local Supabase stack or a disposable staging
project. They must never mutate production data or send real external email.

## Load-Test Plan

Run load tests against staging after pagination, caching, and monitoring are in
place. Use production-like database volume and representative anonymous and
authenticated traffic.

Suggested scenarios:

1. Ramp from 1 to 20 concurrent virtual users over five minutes.
2. Hold 20 to 30 virtual users for fifteen minutes.
3. Spike briefly to 100 virtual users.
4. Mix discovery, organization profiles, ideas, login redirects, and a small
   proportion of authenticated writes.
5. Test uploads separately with strict quotas so they do not dominate the
   normal browsing model.

Measure:

- p50, p95, and p99 application response time.
- Error and timeout rate.
- Supabase API and database latency.
- Database CPU, memory, connections, cache hit rate, and slow queries.
- Application CPU, memory, event-loop delay, and restart count.
- Response and asset bandwidth.
- External tile, geocoding, storage, and email errors.

Pass criteria should be defined before running the test. A reasonable initial
target is less than 1% request failure and p95 below 600 ms for normal server
responses under the expected sustained load, excluding deliberately uncached
third-party map resources.

## External Services and Product Operations

Kintrae depends on services beyond the application and Supabase:

- OpenFreeMap for map styles and tiles.
- Photon and Nominatim for geocoding-related behavior.
- Google Fonts.
- Resend for operational notifications and contact email.
- Google OAuth through Supabase Auth.

Before launch, confirm each service's acceptable-use policy, production quota,
attribution requirements, failure behavior, and monitoring. Define degraded
behavior when a map, geocoder, font, or email provider is unavailable.

Use a custom production SMTP configuration for authentication email if email
authentication or recovery is introduced. Supabase's production checklist
recommends custom SMTP for reliable deliverability.

## Privacy and Data Lifecycle

The technical specification still lists analytics and privacy controls as
pending. Kintrae stores personal profiles, contact details, affiliations,
ownership requests, moderation records, and uploaded media.

Before broad public use, define:

- Privacy notice and terms of service.
- Lawful purpose and retention period for each personal-data category.
- Account deletion and data export behavior.
- Retention for rejected submissions, claims, reports, logs, and backups.
- Administrator access and audit-log retention.
- Analytics consent and data minimization.
- Incident response and user-notification procedure.

This work should be reviewed for the applicable Portuguese and EU legal
requirements. It is a product and legal requirement rather than a scaling
optimization.

## Recommended Delivery Sequence

### Phase 1: Launch controls

1. Choose the host and define staging and production environments.
2. Upgrade the container to Node.js 24 LTS and harden the Docker build.
3. Add required CI checks and repair the smoke suite.
4. Add health checks, structured logs, exception reporting, uptime checks, and
   alerts.
5. Configure security headers, edge rate limiting, and anonymous-form abuse
   protection.
6. Establish database and Storage backup procedures and complete a restore
   drill.

### Phase 2: Capacity improvements

1. Introduce bounded server-side queries and cursor pagination.
2. Reduce and normalize the discovery payload.
3. Split public cacheable directory data from personalized state.
4. Reuse request-scoped authentication state.
5. Improve approved-media caching.
6. Run database Advisors and query-plan reviews.

### Phase 3: Confidence and operations

1. Add critical RLS and workflow integration tests.
2. Run and document the staging load test.
3. Review third-party quotas and degraded modes.
4. Complete privacy, retention, and incident-response documentation.
5. Review real production metrics after the first week and first month.

## Effort Estimate

A credible initial production baseline is approximately one to two engineering
weeks for one experienced developer, excluding legal review, content work, and
provider account approval. Pagination, public-data caching, and broader
integration testing may extend beyond that estimate depending on the chosen
hosting platform and the desired user experience.

## Scaling Triggers for Future Reassessment

Reassess the architecture when any of the following becomes true:

- Peak concurrent users consistently exceed 100.
- The public directory grows into several thousand entries.
- p95 server response time exceeds the agreed objective after query tuning.
- Database CPU, memory, or connection use remains above 70% during ordinary
  peaks.
- Storage or map bandwidth becomes a material cost.
- Background email, media processing, imports, or moderation work begins to
  slow user-facing requests.
- Product requirements demand high availability across infrastructure or
  geographic failures.

At that point, consider additional application replicas, asynchronous jobs,
managed queues, database compute upgrades, read replicas, specialized search,
or regional delivery. None of those are justified solely by the current target
of 500 active users and 20,000 monthly visits.
