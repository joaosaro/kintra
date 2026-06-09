# Kintra Technical Specification

## Status

- Stage: Initial architecture
- Related product spec:
  [Kintra Product Specification](../product-specs/kintra-product-spec.md)
- Last updated: June 9, 2026

## Purpose

This document describes Kintra's technical boundaries, current foundation,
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
```

The publishable key is safe for browser use when database access is protected
by appropriate Row Level Security policies. Secret and service-role keys must
never be included in browser bundles.

## Application Routes

### Current

- `/`: Project foundation and environment status

### Planned

- `/`: Map discovery and synchronized organization results
- `/organizations/:slug`: Public organization profile
- `/login`: Authentication
- `/saved`: Saved organizations
- `/submissions/new`: New organization or city presence submission
- `/submissions/:id`: Submission status and editing
- `/staff/submissions`: Moderation queue
- `/staff/submissions/:id`: Submission review

Final route names may change as each feature is specified.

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

### Organizations

Canonical organization identity and content:

- `id`
- `slug`
- `name`
- `alternate_name`
- Short and full descriptions
- Alternate-language descriptions
- `organization_type`
- Website, Instagram, email, and phone
- Accessibility notes
- Created and updated timestamps

An organization is independent of a city because it may have a presence in
multiple cities.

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
- `approximate`
- `neighborhood_only`

Public queries must enforce visibility before returning coordinates. Hiding
coordinates only in the UI is insufficient.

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

## Map Rendering

Kintra uses MapLibre GL JS as its interactive map renderer and OpenFreeMap as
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
production concern, Kintra can self-host OpenFreeMap or migrate the MapLibre
style URL to another compatible vector tile provider without replacing the
application-owned marker layer.

## Geospatial Requirements

The map experience requires:

- Bounding-box or radius organization queries
- Marker clustering
- City and neighborhood filtering
- Distance calculation
- Exact and privacy-preserving approximate coordinates

PostGIS should be used for coordinate storage, spatial indexes, viewport
queries, radius queries, and distance calculation. If approximate points are
materialized, they must be deterministic enough for stable display but must
not reveal the original private coordinate.

Leaflet owns browser rendering and interaction. PostGIS owns server-side
geospatial querying; these responsibilities must remain separate.

## Search and Filtering

Initial filtering dimensions:

- City
- Map viewport
- Free-text query
- Category
- Organization type
- Neighborhood
- Activity status

Search must return only records visible under the caller's RLS policies.
Database-backed search should be preferred over filtering a large client-side
dataset.

## Server Rendering and Data Loading

- Public discovery and organization pages should render meaningful HTML on the
  server.
- React Router loaders own initial page data.
- Mutations use route actions or dedicated resource routes.
- Loader responses that refresh auth cookies must propagate all response
  headers produced by the Supabase server client.
- Authentication-sensitive responses must not be publicly cached.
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

The separate `kintra-poc` repository currently demonstrates:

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

Kintra's future automated testing strategy is intentionally narrow:

- Cypress end-to-end tests cover only critical user journeys.
- Vitest unit tests cover utility functions and other pure, framework-agnostic
  logic.
- Components must never have unit tests. Component behavior is tested only
  when it is part of a critical Cypress journey.
- Route, hook, snapshot, and broad integration suites are outside the default
  strategy.

The current test suite predates this decision. Existing component tests do not
establish a precedent for new tests and should be removed or replaced when the
future testing foundation is implemented. No test migration is required as
part of this specification update.

See the
[Kintra Testing Strategy](./kintra-testing-strategy.md)
for scope, test selection rules, tooling, CI expectations, and migration
guidance.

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
