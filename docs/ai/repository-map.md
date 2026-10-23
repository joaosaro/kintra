# Repository Map for AI Agents

Use this as the fast orientation layer before editing code.

## Application Shape

- `app/root.tsx`: required React Router root route, global document shell, root
  loader data.
- `app/routes.ts`: source of truth for URL patterns and route modules.
- `app/routes/`: route modules for loaders, actions, redirects, and page entry
  components.
- `app/features/`: feature-owned screens and components.
- `app/lib/`: reusable domain logic, server utilities, auth, i18n, Supabase
  clients, and typed data helpers.
- `app/components/ui/`: shared reusable UI primitives.
- `app/styles/`: vanilla-extract global styles and design tokens.
- `app/locales/`: typed translation resources.
- `supabase/migrations/`: database schema, RLS, functions, and policies. Starts from a baseline of the production schema (2026-10-07); earlier migrations are in `supabase/archive/migrations/`.
- `docs/product-specs/`: product behavior and scope.
- `docs/tech-specs/`: technical contracts and constraints.

## Route Model

All user-facing routes are localized under `/:language`. `/` redirects to the
default locale. Legacy unlocalized routes redirect to localized equivalents.

Current route registration lives in `app/routes.ts`; do not infer routes from
file names alone.

Important route families:

- Discovery: localized home and organizations routes, plus the public data
  routes `api/discovery/{index,search,cards}` and the private
  `api/saved/slugs`. Server logic lives in `app/lib/discovery/` (index, search,
  shared `composeDiscoveryView`, pagination, HTTP caching rules). Client hooks
  live in `app/features/discovery/hooks/` (`use-discovery-index`,
  `use-directory-search`, `use-discovery-cards`, `use-saved-slugs`). See
  `docs/tech-specs/discovery-search-scaling-prd.md`.
- Organizations: public profiles, edit, and claim flows.
- Submissions: authenticated contribution workflow.
- Review: curator review workflows.
- Profile and saved organizations: authenticated member flows.
- Member profiles: `members/:id`, signed-in only, served by
  `app/lib/members/member-profile.server.ts`.
- Admin users: administrator role management.
- Auth: Google OAuth and callback routes outside the localized layout.

## Data and Auth Boundaries

- Supabase Auth owns identities.
- Application roles are stored in `user_roles`.
- Profiles store display name and locale.
- Submissions are represented by records in `spaces` or `initiatives`; status
  drives the lifecycle. Umbrella organizations live in
  `umbrella_organizations`, not `initiatives`. Shared discovery reads use the
  read-only `directory_entries` union.
- Saved entries, claims, and uploaded media metadata are split into `spaces_*`
  and `initiatives_*` tables. Uploaded media objects still live in the shared
  object storage bucket.
- RLS is the database security boundary. UI checks are never sufficient.

Every server loader/action that creates a Supabase server client must return or
redirect with the headers returned by that client so auth cookies are preserved.

## Server-Side Ownership

Use these layers consistently:

- Route loader/action:
  request parsing, params, auth gating, redirect decisions, status codes,
  `data()` shape, and response headers.
- Domain server helper:
  multi-step workflows, privacy projection, mutation orchestration, and
  Supabase query composition that more than one route can share.
- UI component:
  render concerns and client interaction, never source-of-truth access control.

When a route owns more than one mutation intent or mixes auth logic,
validation, projection, and persistence in one file, split the server path into
a `*.server.ts` helper.

## Query Shapes

Prefer explicit server-side projections over leaking table rows upward:

- Public read helpers should return only fields that public UI is allowed to
  see.
- Privileged read helpers may return a broader shape, but keep them separate
  from public helpers when visibility rules differ.
- Keep one place responsible for transforms such as locale fallback, location
  privacy, signed URL generation, and status-based field exposure.
- If a query shape is reused by multiple routes, extract it instead of cloning
  select strings and post-processing logic.

## i18n Boundaries

- `app/lib/i18n.ts` owns locale resolution, server translation helpers, and
  typed translation resources.
- `app/lib/i18n-react.ts` owns React hooks for locale-aware UI.
- Use `useLocalizedPath()` for navigation paths.
- Add or update translations in both supported locales when adding user-facing
  text.

## Styling Boundaries

vanilla-extract is the only styling system.

- Reusable component styles stay beside the component.
- Feature component styles stay in the feature component folder.
- Route-only styles stay with the route when using route folders.
- Global primitives and tokens stay in `app/styles`.

Prefer design tokens from `app/styles/theme.css.ts`; hard-coded visual values
should be rare and local.

## When You Are Unsure

1. Read the relevant product spec.
2. Read the relevant existing route and feature files.
3. Check the matching Supabase migration and server helper.
4. Make the smallest coherent change.
5. Document assumptions in the final response or in docs if they become durable
   project knowledge.
