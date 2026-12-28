# Kintrae Technical Specification

## Status

- Stage: Initial architecture
- Related product spec:
  [Kintrae Product Specs Index](../product-specs/README.md)
- Last updated: June 10, 2026

## Purpose

This document describes Kintrae's technical boundaries, current foundation,
proposed data model, security requirements, and implementation decisions. User
needs, product scope, and experience requirements belong in the product spec.

## Current Application Foundation

The production repository currently uses:

- React Router 7.17 in Framework Mode
- Server-side rendering
- React 19 and TypeScript
- Vite 8
- vanilla-extract for zero-runtime CSS
- Supabase JavaScript and SSR clients
- npm

Supabase environment configuration uses:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
SUPABASE_SERVICE_ROLE_KEY=
# Or, for newer Supabase secret keys:
SUPABASE_SECRET_KEY=
```

The publishable key is safe for browser use when database access is protected
by appropriate Row Level Security policies. Secret and service-role keys must
never be included in browser bundles. The service-role or secret key is reserved
for trusted server-only administrative operations, such as deleting Supabase Auth
users, and authenticated E2E cleanup.

## Application Routes

### Current

- `/`: Project foundation and environment status

### Planned

- `/`: Map discovery and synchronized organization results
- `/organizations/:slug`: Public organization profile
- `/login`: Authentication
- `/saved`: Saved organizations
- `/ideas`: Community ideas listing
- `/ideas/new`: New community idea
- `/ideas/:slug`: Community idea detail and interaction
- `/ideas/:slug/edit`: Owner idea editing
- `/profile/ideas`: Member's started and joined ideas
- `/profile/settings`: Member display name and profile picture
- `/submissions/new`: New organization or city presence submission
- `/submissions/:id`: Submission status and editing
- `/staff/submissions`: Moderation queue
- `/staff/submissions/:id`: Submission review
- `/review/ideas`: Community idea review queue

Final route names may change as each feature is specified.

```mermaid
graph TD
    root[/ → /en redirect] --> lang[/:language layout]
    lang --> home["/ — map discovery"]
    lang --> org["/organizations/:slug — public profile"]
    lang --> login["/login — authentication"]
    lang --> saved["/saved — saved organizations"]
    lang --> ideas["/ideas — community ideas"]
    lang --> ideaNew["/ideas/new — start idea"]
    lang --> idea["/ideas/:slug — idea detail"]
    lang --> profileIdeas["/profile/ideas — my ideas"]
    lang --> profileSettings["/profile/settings — edit name and picture"]
    lang --> submNew["/submissions/new — new submission"]
    lang --> submId["/submissions/:id — submission status"]
    lang --> staffQ["/staff/submissions — moderation queue\n🔒 curator only"]
    lang --> staffId["/staff/submissions/:id — submission review\n🔒 curator only"]
    lang --> ideaReview["/review/ideas — idea review\n🔒 curator only"]
```

## Supabase Client Architecture

### Browser Client

The browser client is created with `createBrowserClient` and the public
Supabase URL and publishable key.

Use it for:

- Browser auth state
- Client-initiated queries permitted by RLS
- Realtime features if introduced

### Server Client

A new server client must be created for every request. It reads auth cookies
from the incoming request and writes refreshed cookies and Supabase-provided
anti-cache headers to the outgoing response.

Server loaders and actions must not share a Supabase client across requests.

Use verified user identity for authorization decisions. Do not treat an
unverified session payload as proof of identity.

```mermaid
sequenceDiagram
    participant Browser
    participant Loader/Action
    participant SupabaseServer as Supabase Server Client
    participant DB as Supabase DB

    Browser->>Loader/Action: HTTP request (with auth cookies)
    Loader/Action->>SupabaseServer: createSupabaseServerClient(request)
    SupabaseServer-->>Loader/Action: { supabase, headers }
    Loader/Action->>DB: query / mutation
    DB-->>Loader/Action: data
    Loader/Action-->>Browser: data() or redirect() — includes headers
    Note over Loader/Action,Browser: headers carry refreshed session cookies
```

**Auth flow:**

```mermaid
sequenceDiagram
    participant User
    participant App
    participant Google
    participant Supabase

    User->>App: click "Sign in with Google"
    App->>Google: OAuth redirect (/auth/google)
    Google-->>User: login prompt
    User->>Google: credentials
    Google-->>App: callback with code (/auth/callback)
    App->>Supabase: exchange code → session + user
    Supabase-->>App: session
    App->>DB: lookup user_roles for user.id
    DB-->>App: role (member / curator / admin)
    App-->>User: redirect to ?next= with session cookie
```

**Email code flow:** the login route action (`app/routes/login.tsx`) calls
`requestEmailCode` and `verifyEmailCode` from `app/lib/auth/email-code.server.ts`
with the per-request server client, so `verifyOtp` writes the session cookies on
the action response. The client form (`app/features/auth/components/`) then does
a full page load to the safe `next` path. Supabase sends the code through Resend
SMTP; the Confirm signup and Magic Link templates must contain `{{ .Token }}` and
no `{{ .ConfirmationURL }}`.

## Proposed Data Model

The model below is derived from the POC and requires validation through
database migrations and RLS design.

### Cities

- `id`
- `slug`
- `name`
- `country_code`
- `default_latitude`
- `default_longitude`
- `default_zoom`
- `is_active`

### Neighborhoods

- `id`
- `city_id`
- `slug`
- `name`
- `description`
- `alternate_description`
- Optional center coordinates
- `is_active`

### Spaces, Initiatives, And Umbrella Organizations

Kintrae stores public directory entries in separate first-class tables:

- `spaces` for local places, hubs, groups, or units that people can discover
  primarily as a place or local participation point.
- `initiatives` for initiatives, networks, programs, or other entities
  discovered primarily by purpose, affiliation, area, or participation path.
- `umbrella_organizations` for larger organizations, federations, associations,
  or branded programs that connect multiple local spaces.

Umbrella organizations are not initiatives. They have their own database table
and are exposed through `directory_entries` with
`entry_type = 'umbrella_organization'`.

Shared discovery and profile reads use the read-only `directory_entries` union,
which adds `entry_type` for filtering. Writes route to the concrete table
selected by entry type. Public contribution writes currently target `spaces`
or `initiatives`; umbrella organization records are curator-managed.

Shared columns:

- `id`
- `slug`
- `name`
- `alternate_name`
- Description
- Website, Instagram, email, and phone
- Accessibility notes
- `public_position_status` — `public_position_status` enum:
  `neutral`, `unofficial_tendency`, `official_alignment`. Nullable with no
  default. Curator-only field.
- `public_position_text` — nullable explanation text for the selected political
  alignment disclosure level. Curator-only field.
- `religious_affiliation_status` — `religious_affiliation_status` enum:
  `non_religious`, `faith_based`, `official_affiliation`. Nullable with no
  default. Curator-only field.
- `religious_affiliation_text` — nullable explanation text for the selected
  religious affiliation disclosure level. Curator-only field.
- Created and updated timestamps

Future feature-specific fields should prefer the dedicated concrete table
instead of adding more nullable shared columns to both entry kinds.

Representatives are stored in `spaces_representatives` and
`initiatives_representatives`; all have the same rights. Access rules use
`private.is_representative`. Only security definer functions write these tables.
`owner_user_id` is a temporary read-only copy of the earliest representative,
kept by a trigger until it is dropped.

Public profile ownership uses `public_directory_entries.has_verified_owner`, a
boolean derived from having a representative for approved spaces and initiatives
(always false for umbrella organizations). Public profile payloads do not expose
owner account IDs. Viewer ownership is checked separately through the
request-scoped client and RLS, filtered by the authenticated user and entry ID.
The account profile and My organizations page use the same owner-filtered list.

Saved records, member-declared affiliations, ownership claims, and uploaded
media metadata are also split by entry kind:

- `spaces_saved`
- `initiatives_saved`
- `spaces_member_affiliations`
- `initiatives_member_affiliations`
- `spaces_claims`
- `initiatives_claims`
- `spaces_photos`
- `initiatives_photos`

Owner removal requests live in one table, `organization_removal_requests`,
keyed by `organization_id` plus `organization_type` without a foreign key so the
audit row outlives the deleted entry. Owners create requests only through
`request_organization_removal`; curators decide through
`review_organization_removal_request`, which deletes the entry in the same
transaction and returns its storage object paths for server-side cleanup with the
admin client. `relinquish_organization_ownership` removes
only the caller's representative row. The mirror trigger sets
`kintrae.ownership_operation` so `protect_owner_managed_fields` allows its update
of `owner_user_id`.

Authenticated organization viewers can read all member-affiliation rows and
their connected member profiles. Anonymous viewers do not receive affiliation
records; the application shows the aggregate count beside count-matched
blank placeholders.

Submission media remains in the private `submission-photos` bucket. Storage and
photo-metadata policies allow contributors to manage media only on their own
pending submissions, while curators may manage media on pending or approved
directory entries. Upload paths must begin with the authenticated uploader's
user ID and the target directory-entry ID.

Member presentation lives in `profiles.display_name` and `profiles.avatar_url`.
`private.handle_new_user` seeds both from the OAuth identity (`full_name`/`name`,
`avatar_url`/`picture`), so the sign-in account is the default. Members edit them
at `/profile/settings` (`app/lib/profile/profile-settings.server.ts`); "use
sign-in account details" copies the current OAuth values back. Uploaded pictures
are re-encoded server-side to a 512px WebP square and stored in the public-read
`avatars` bucket at `<user id>/<uuid>.webp`; only the owner can insert or delete
in their folder. Replaced uploads are removed, and account deletion removes the
member's avatar folder. The site header reads name and picture from `profiles`,
falling back to OAuth metadata only when no profile row exists.

Community Ideas are stored separately from public directory entries:

- `community_ideas`
- `community_idea_members`
- `community_idea_updates`
- `community_idea_replies`
- `community_idea_reports`

Community ideas do not become public directory entries automatically. New ideas
are publicly visible immediately, and a later product workflow may turn a
launched idea into a formal submitted community or initiative.

`community_ideas.idea_type` uses the existing directory distinction between
`space` and `initiative`. It is used for filtering and for later conversion
paths, but it does not write to the concrete directory tables by itself.

Compliance workflow tables are deliberately separate from public content:

- `media_rights_attestations` records the versioned contributor warranty,
  portrait consent, and child-image confirmation before new media is processed.
- `legal_notices` accepts anonymous/authenticated inserts but permits reads and
  decisions only to curators/admins. It stores precise notice facts and the
  complete reasoned outcome.
- `legal_notice_events` is an append-only curator audit trail for notice status
  changes and decisions.
- `content_moderation_decisions` is an append-only statement-of-reasons record;
  the affected user and privileged moderators can read it.

Image bytes are decoded with Sharp on the server. The decoded format must match
the declared MIME type; accepted JPEG/PNG/WebP inputs are auto-rotated and
re-encoded to WebP. Metadata is not copied, which removes EXIF/IPTC/XMP and GPS
before storage. Browser MIME and filename extensions are never trusted as file
signatures.

Umbrella organizations are not saved, affiliated with, or claimed as
initiatives. Visitors save or mark personal affiliations with concrete local
spaces or initiatives, and representatives claim those concrete records unless
a future product path explicitly adds umbrella-level ownership.

Member affiliation rows use `relationship` values of `member`, `supporter`, or
`interested`. Their `visibility` is either
`organization_page` or `private`; new rows default to `organization_page`.
All authenticated viewers can read the full organization connection list,
regardless of their own relationship, including legacy `private` rows. The
organization connection helper validates the request user and approved entry
before reading identities. Affiliation queries use the request client and RLS,
paginated without a roster cap. Approved ownership is resolved server-side; a
narrow service-role profile read supplies only the owner's display name and avatar
when they have no separate affiliation. Owners are included once and labeled.
Pending/rejected claims do not appear. No wider directory or claim fields are
returned. Auth-sensitive responses remain private and uncached.

Anonymous requests skip all connection and owner-identity reads and return an
empty connection payload. The profile detail query reads the public
`connection_count` aggregate, the same field the discovery index uses. With a
positive count the UI shows that total, up to four blank blurred shapes, and an
accessible localized sign-in link; with none it shows no people section. No
identity reaches anonymous HTML or loader data.

`public_position_status`, `public_position_text`,
`religious_affiliation_status`, and `religious_affiliation_text` are
curator-managed. Submitters cannot set them via the submission form. General
organizational values must not be treated as political alignment unless tied to
a political issue, party, candidate, policy, or campaign. Religious labels must
be based on public organization identity or documented affiliation rather than
curator inference alone. Internal moderation notes about political or religious
sensitivity must not be exposed through public API queries.

### Organization City Presences

City-specific publication and trust state:

- `id`
- `organization_id`
- `city_id`
- `public_slug`
- `verification_status`
- `activity_status`
- `source_summary`
- Published, archived, and last-verified timestamps

### Organization Locations

- `id`
- `organization_city_presence_id`
- Optional `neighborhood_id`
- Address text
- `location_visibility`
- Optional latitude and longitude
- Label and alternate label
- Sort order

Supported visibility values:

- `exact`
- `neighborhood`
- `city`

Public queries must enforce visibility before returning the address. Hiding
it only in the UI is insufficient. Neighborhood and city entries return their
coordinates when set, otherwise their area's center, plus the area to draw.

```mermaid
flowchart TD
    Q[Public query for org location] --> V{location_visibility}
    V -->|exact| EC[Return full lat/lng + address]
    V -->|neighborhood| NC[Return lat/lng or area center\nneighborhood area, no address]
    V -->|city| CC[Return lat/lng or area center\ncity area, no address]
    EC --> RLS{RLS policy check}
    NC --> RLS
    CC --> RLS
    RLS -->|passes| RESP[Return to client]
    RLS -->|fails — private or unpublished| ERR[Row excluded from results]
```

### Taxonomy

Initial taxonomy tables:

- Categories
- Tags
- Organization categories
- Organization tags
- Organization languages
- Organization accessibility features

Categories drive primary filtering and marker styling. Tags provide more
specific descriptors.

**Categories (implemented).** `public.categories` (`key` primary key, `name_pt`,
`name_en`, `icon`, `palette`, `position`) is curator-managed:

- `primary_category` on `spaces`, `initiatives` and `umbrella_organizations`,
  and `community_ideas.category`, are foreign keys to `categories(key)`
  (`ON DELETE RESTRICT`). The secondary `categories text[]` arrays can also hold
  free-text tags, so they have no foreign key.
- RLS: everyone can read; curators can insert and update (`key` is not
  updatable). There is no delete policy: `public.delete_category(key,
replacement)` (security definer, curator-only) moves primary categories,
  arrays (deduplicated, primary removed) and community ideas to the
  replacement, then deletes the row in one transaction.
  `public.category_usage_counts()` returns per-category usage for curators.
- `icon` and `palette` are ids of presets in `app/lib/categories/presets.ts`;
  unknown ids render with the fallback preset.
- A statement trigger bumps the directory version on any category change.
- The root loader reads the list with the public client and returns it;
  components use `useCategories()` (localized catalog with `get`, `label`,
  `list`), and `meta` functions use `categoryRecordsFromMatches()`. Server
  validation gets valid keys from `listCategoryKeys()`.

### Entity Relationships

```mermaid
erDiagram
    cities ||--o{ neighborhoods : contains
    cities ||--o{ organization_city_presences : hosts

    organizations ||--o{ organization_city_presences : has
    organizations ||--o{ organization_categories : tagged_with
    organizations ||--o{ organization_tags : tagged_with
    organizations ||--o{ organization_languages : speaks
    organizations ||--o{ organization_accessibility_features : offers

    organization_city_presences ||--o{ organization_locations : has
    neighborhoods ||--o{ organization_locations : places

    categories ||--o{ organization_categories : categorizes
    tags ||--o{ organization_tags : describes

    user_profiles ||--o{ submissions : submits
    user_profiles ||--o{ moderation_decisions : decides

    cities ||--o{ submissions : targets
    organizations ||--o{ submissions : modifies
    organization_city_presences ||--o{ submissions : modifies

    submissions ||--o{ moderation_decisions : receives
    submissions ||--o{ audit_log : logged_in
    moderation_decisions ||--o{ audit_log : logged_in
```

### User Profiles

Supabase Auth owns authentication identities. An application profile table can
reference `auth.users.id` and store:

- Display name
- Application role
- Created timestamp

Authorization roles must not be derived from user-editable metadata.

### Submissions

A submission proposes creation or modification without changing published
records directly:

- Target city
- Optional target organization and city presence
- Submitter
- Submission type
- Status
- Submitter note
- Source type and URL
- Structured proposed payload
- Created, updated, and submitted timestamps

Initial statuses:

- `draft`
- `pending_review`
- `approved`
- `rejected`
- `archived`

### Moderation Decisions

Each decision records:

- Submission
- Moderator
- Decision
- Submitter-visible note
- Internal note
- Timestamp

### Audit Log

Staff publication and moderation operations should create append-only audit
records sufficient to identify the actor, operation, target, and time.

## Security and Row Level Security

RLS must be enabled on every table exposed through the Supabase Data API.

Policy goals:

- Anonymous users can read only active, published public data.
- Authenticated users can read and edit only their own draft submissions.
- Submitted records cannot be altered by their submitter while under review,
  unless explicitly returned to draft.
- Staff access is based on trusted application metadata or a protected role
  table, never user-editable metadata.
- Only staff can publish organization changes or create moderation decisions.
- Internal moderation notes and audit records are staff-only.
- Sensitive coordinates are not returned to unauthorized public clients.
- Storage policies follow the same ownership and publication model as database
  records.

Service-role credentials are restricted to trusted server or administrative
environments and should be unnecessary for ordinary request handling.

```mermaid
flowchart LR
    subgraph Roles
        ANON[Anonymous]
        AUTH[Authenticated user]
        CUR[Curator / Admin]
    end

    subgraph Data access
        PUB[Published public data\nread-only]
        OWN[Own draft submissions\nread + edit]
        SUB[Submitted submissions\nread-only while under review]
        MOD[Moderation decisions\nstaff write]
        INT[Internal notes + audit log\nstaff only]
    end

    ANON -->|RLS: select| PUB
    AUTH -->|RLS: select + insert/update| OWN
    AUTH -->|RLS: select| SUB
    CUR -->|RLS: select + insert/update/delete| PUB
    CUR -->|RLS: select + insert| MOD
    CUR -->|RLS: select| INT
```

## Map Rendering

Kintrae uses MapLibre GL JS as its interactive map renderer and OpenFreeMap as
its hosted vector basemap provider:

- MapLibre GL JS for browser rendering and interaction
- OpenFreeMap's Liberty style for streets, buildings, neighborhoods, labels,
  and points of interest
- OpenStreetMap-derived vector data through OpenFreeMap
- Application-owned DOM markers rendered above the basemap
- No Mapbox dependency
- No map API token

The map module dynamically loads MapLibre in the browser because it depends on
browser and WebGL APIs. MapLibre CSS is included once at the map component
boundary.

OpenFreeMap requires attribution for OpenMapTiles and OpenStreetMap data. The
MapLibre attribution control must remain visible and unobstructed.

The public OpenFreeMap instance has no SLA. If provider availability becomes a
production concern, Kintrae can self-host OpenFreeMap or migrate the MapLibre
style URL to another compatible vector tile provider without replacing the
application-owned marker layer.

## Geospatial Requirements

The map experience requires:

- Bounding-box or radius organization queries
- Marker clustering
- City and neighborhood filtering
- Distance calculation
- Exact coordinates, and neighborhood or city areas for entries that do not
  share their address

PostGIS should be used for coordinate storage, spatial indexes, viewport
queries, radius queries, and distance calculation. Neighborhood and city
entries are placed at their area's center from
`app/lib/organizations/location-areas.json`, never at the stored coordinate.

Leaflet owns browser rendering and interaction. PostGIS owns server-side
geospatial querying; these responsibilities must remain separate.

## Search and Filtering

Filtering dimensions: region, city and neighborhood, free-text query,
category, organization type, legal form, umbrella structure, public position,
and religious affiliation.

Search must return only approved public records. Full design, capacity budget
and rollout: `docs/tech-specs/discovery-search-scaling-prd.md`.

### Discovery Data and Caching

Discovery is built to stay within the Supabase Free and Vercel Hobby plans at
about 10k entries. It is a hybrid: a cached client-side index for instant
structured filters, server-side text search, and paged card details.

- **Directory version.** `public.directory_meta.version` is bumped by
  statement triggers on `spaces`, `initiatives`,
  `umbrella_organizations`, and `categories`. Every public discovery data URL carries `?v=` and
  is immutable for that version. A missing or stale `v` redirects (302, 5 s
  cache) to the current one.
- **Index** (`/api/discovery/index`): a compact projection of every approved
  entry from `public_directory_entries` (`DiscoveryIndexEntry`). It has no
  description, contact details or logos. Coordinates are already projected by
  the view. It is cached by browsers and the CDN.
- **Text search** (`/api/discovery/search`, `public.search_directory`):
  - Postgres full-text search over trigger-maintained `search_vector` columns
    (`simple` config, unaccented, weighted). Trigram name similarity is a
    fallback for typos only when full-text matching finds nothing.
  - Members of an umbrella are included when the umbrella's name, acronym or
    aliases match.
  - The RPC is `security definer` over the base tables, because the view's
    `security_barrier` blocks index use. It filters `status = 'approved'`,
    returns only ids and ranks, and is executable only by `service_role`.
  - Query strings are built by `buildDirectoryTsQuery`, which only lets
    `[a-z0-9]` through.
- **Cards** (`/api/discovery/cards`): up to 24 `OrganizationSummary` records,
  immutable per version. Logos point to `/api/logos/:id?k=<key>`, which serves
  192 px WebP thumbnails of **approved** entries only (otherwise 404). Browsers
  cache them for a year; the CDN rechecks daily.
- **Composition.** `composeDiscoveryView` is the single filter, sort and
  compose pipeline used by both the server (first page) and the client
  (instant filtering). Server search ranks boost ordering but never outrank a
  name match. Without a query it spaces members of one umbrella apart
  (`spaceUmbrellaFamilies`).
- **Pages.** Loaders render only the requested cumulative page (24 rows, one per
  entry). They read the index through the CDN-cached
  route and fall back to the database. The client loads the index after
  hydration. "Show more" is a real `?page=N+1` link.
- **Public clients.** Public data routes use `createSupabasePublicClient()`: a
  per-request, cookie-less client, so responses never carry `Set-Cookie`.

## Server Rendering and Data Loading

- Public discovery and organization pages should render meaningful HTML on the
  server.
- React Router loaders own initial page data.
- Mutations use route actions or dedicated resource routes.
- Loader responses that refresh auth cookies must propagate all response
  headers produced by the Supabase server client.
- Authentication-sensitive responses must not be publicly cached.
- Discovery documents (`home`, `organizations`) contain no personal data.
  Signed-in state comes from the root loader, and saved slugs from the private
  `/api/saved/slugs` route. Requests without an `sb-` auth cookie get
  `public, max-age=0, s-maxage=60, stale-while-revalidate=600` with
  `Vary: Cookie` (`app/lib/discovery/discovery-http.ts`). Any response that
  sets a cookie, or any signed-in request, stays `private, no-store`.
  **On Vercel the discovery HTML is never cached anyway**: Vercel's CDN does not
  cache responses that vary by `Cookie`. Caching comes from the versioned data
  routes and logos, and the functions run in `dub1` next to the database
  (`vercel.json`).
- Public metadata should include useful titles and descriptions.

## Styling

vanilla-extract is the production styling system.

- Global resets and tokens belong in shared style modules.
- Route and component styles should remain colocated.
- Category color must not be the sole indicator of meaning.
- Responsive behavior should support full-screen maps and mobile overlays.
- Avoid introducing a second general-purpose styling framework without a
  documented migration reason.

## POC Reference

The separate `kintrae-poc` repository currently demonstrates:

- Lisbon map discovery composition
- Mock organization markers, clusters, previews, and result rows
- Public organization profiles
- Category visual language
- Activities, support options, and recommendations
- Responsive styling
- TypeScript domain concepts
- Early Drizzle/PostgreSQL schema work

It does not provide:

- A detailed street basemap
- Database-backed route loaders
- Supabase integration
- Authentication or authorization
- Functional search and filters
- Saved organizations
- Submission or moderation interfaces
- Image storage
- Automated tests

The POC is a UX and domain reference. Its database schema should not be copied
without adapting it for Supabase Auth, RLS, PostGIS, and the production
repository's migration workflow.

## Testing Strategy

Kintrae does not maintain automated tests for UI, components, hooks, routes,
server handlers, database access, browser behavior, or user journeys.

A test may be added only for a function that is completely agnostic to UI,
frameworks, browser APIs, server/database clients, and application lifecycle.
The repository intentionally has no dedicated test runner or shared test
setup. Testing tooling should be introduced only when an eligible function
actually requires a test.

See the
[Kintrae Testing Strategy](./kintrae-testing-strategy.md)
for the test selection rule.

## Technical Decisions Pending

- Marker clustering implementation
- PostGIS schema and indexing strategy
- Full-text search implementation
- Migration ownership and local Supabase workflow
- Image storage buckets and transformation strategy
- Authorization role storage
- Localization library and content fallback model
- Analytics and privacy controls
- Hosting and deployment target
