# Database-Backed Organizations Design

## Goal

Replace the six proof-of-concept organization fixtures with an empty Supabase
table that becomes the canonical source for public organization discovery and
profiles. Keep category labels and visual styling in application code.

## Scope

This change covers:

- an empty `public.organizations` table;
- public reads of published organizations through Row Level Security;
- Supabase-backed organization list and profile repository functions;
- removal of the six fixture organization records;
- preservation of the current discovery and profile component contracts; and
- empty discovery results when no organizations have been published.

This change does not add organization creation, editing, moderation, fixture
seeding, or automatic promotion of community submissions.

## Data Model

Use one `public.organizations` table for the current product surface. The table
contains:

- `id`: UUID primary key;
- `slug`: unique public identifier;
- `name` and `acronym`;
- `primary_category`: one of the category keys defined by the application;
- `categories`: additional display labels as a text array;
- `neighborhood` and `city`;
- `short_description` and `description`;
- `activity_label` and `hours_label`;
- `address` and `postal_code`;
- `website_url`, `email`, and `phone`;
- `latitude` and `longitude`;
- `tags`: text array;
- `quote`;
- `activities`, `support_options`, and `recommendations`: JSONB arrays matching
  the existing public profile model;
- `is_published`: publication gate;
- `created_at` and `updated_at`.

Required public discovery fields are non-null. Optional profile and contact
fields use empty strings or empty arrays as defaults so database rows map
directly to the existing `OrganizationDetail` contract.

Latitude and longitude have range constraints. Category values have a check
constraint matching the application category keys. JSONB profile collections
must be arrays.

The migration creates no organization rows.

## Access Control

Enable Row Level Security on `public.organizations`.

Grant `SELECT` to `anon` and `authenticated`. Add a select policy permitting
both roles to read only rows where `is_published = true`.

Do not grant insert, update, or delete access to public application roles in
this change. Future organization management will add explicit staff-only write
paths.

The table remains inaccessible for writes through the public Data API even if
a client attempts to bypass the application repository.

## Application Architecture

Keep `app/lib/organizations/organizations.ts` as the repository boundary.
Change its exported functions to accept a Supabase client dependency:

- `listOrganizations(supabase, filters?)`
- `getOrganizationBySlug(supabase, slug)`

The home and organization profile route loaders create a request-scoped
Supabase server client and pass it to the repository. This preserves cookie
handling and avoids a global server client.

The repository selects published rows, maps snake_case database columns to the
existing camelCase application types, and throws a contextual error when
Supabase returns an error. A missing slug returns `null`.

Search and category filtering happen in the database:

- category uses equality on `primary_category`;
- text search uses case-insensitive matching across name, neighborhood, short
  description, and category labels where supported by the query shape.

The first implementation may use a single escaped `or` filter rather than
introducing a database search function. Search behavior remains equivalent to
the existing case-insensitive substring search.

## Categories And Fixtures

Move category constants and `getCategory` into a category-focused module, or
retain the existing fixture module name temporarily if doing so produces a
smaller safe change. No organization records remain in application code.

Tests that need organizations define local test builders rather than importing
production fixture data. This prevents test data from becoming an accidental
runtime fallback.

## UI Behavior

With an empty database:

- the home loader returns an empty organization array;
- the results panel displays `0 results`;
- the map renders with no organization markers;
- no organization is selected;
- direct visits to unknown organization slugs return the existing 404 response.

No fallback to the previous six organizations is allowed when Supabase is
empty or unavailable. Database errors surface as route errors rather than
silently presenting stale data.

## Testing

Repository tests use a controlled Supabase query double to verify:

- rows map to `OrganizationSummary` and `OrganizationDetail`;
- list filters are applied;
- an empty result returns `[]`;
- a missing slug returns `null`; and
- Supabase errors are propagated with context.

Route tests verify that request-scoped clients are passed through and that the
existing 404 behavior remains intact.

Discovery, map, and profile component tests use local organization builders.
Migration review verifies:

- the table starts empty;
- RLS is enabled;
- anonymous and authenticated users can select only published rows;
- public roles cannot write; and
- constraints reject invalid coordinates, categories, and non-array JSON.

Run focused tests during development, followed by the full test suite,
typecheck, and production build.

## Rollout

Apply the migration before deploying the application code. Once deployed, the
public discovery page intentionally shows zero results until published
organization rows are added through a future trusted administrative workflow
or direct database operation.
