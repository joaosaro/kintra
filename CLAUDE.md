# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start development server (http://localhost:5173)
npm run build        # Production build
npm run start        # Serve production build (react-router-serve)
npm run typecheck    # Generate route types and run tsc
npm run test         # Run all Vitest tests once
npm run test:watch   # Run Vitest in watch mode
```

Run a single test file:

```bash
npx vitest run app/lib/submissions/validation.test.ts
```

Environment variables required (see `.env.example`):

```
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

## Architecture

Kintra is a React Router 7 (Framework Mode) app with SSR, backed by Supabase. It is a community-directory map for discovering civic organizations.

### Route and Locale Structure

All user-facing routes are nested under a `/:language` prefix (e.g. `/en/submissions`, `/pt/profile`). The `language-layout.tsx` layout validates the locale param. A `root-redirect.ts` loader sends `/` → `/en`. Legacy routes without the language prefix redirect to their localized equivalents via `legacy-redirect.ts`.

Key routes:

- `home.tsx` — discovery map (main entry point, dynamically imports map component)
- `about.tsx` — about page
- `login.tsx` / `logout.ts` — auth UI and sign-out action
- `auth.google.ts` / `auth.callback.ts` — OAuth flow
- `submissions.tsx` / `submissions.new.tsx` / `submissions.$id.tsx` / `submissions.$id.edit.tsx` / `submissions.$id.delete.tsx` — submission CRUD
- `review.tsx` / `review.$id.edit.tsx` — curator review queue and pending-org edit
- `organizations.$slug.tsx` — public organization profile
- `organizations.$slug.edit.tsx` — curator edit for approved organizations
- `profile.tsx` — user profile

Language switching is done via `/locale/:locale?next=` which sets a `kintra_locale` cookie and redirects. Locale resolution priority: URL path → cookie → user profile → Accept-Language header → default (`pt`).

### Supabase Client Pattern

**Server client** — created fresh per request via `createSupabaseServerClient(request)` in `app/lib/supabase.server.ts`. Returns `{ supabase, headers }`. The `headers` object carries refreshed auth cookies and must be forwarded in every loader/action `data()` or `redirect()` response. Never share a server client across requests.

**Browser client** — `app/lib/supabase.client.ts`, used only for client-side auth state.

### Auth and Authorization

Auth is Google OAuth via Supabase. The flow: `auth/google` → Google → `auth/callback` → redirect with `next` param.

Application roles (`member`, `curator`, `admin`) are stored in the `user_roles` table, not in Supabase user metadata. Role is resolved in the root loader and exposed via `AuthUser` type from `app/lib/auth/user.ts`. `AppRole` is `"member" | "curator" | "admin"`.

Route guards:

- `requireUser(request, returnPath)` — redirects to login if unauthenticated
- `requireCurator(request, returnPath)` — additionally checks `user_roles` and throws 403 if not curator/admin

The `/review` routes and `organizations.$slug.edit` are curator-only. Never derive authorization from user-editable metadata.

`getSafeReturnPath(value, fallback)` in `app/lib/auth/redirects.ts` sanitizes redirect targets — always use it when reading a `?next=` param.

### Feature Folders

Business logic, types, and components are organized under `app/features/` and `app/lib/`:

- `app/features/discovery/` — map + results panel (MapLibre + OpenFreeMap, no API token needed)
- `app/features/organizations/` — public organization profile
- `app/features/submissions/` — user submission form, list, detail
- `app/features/review/` — curator review queue and edit form
- `app/features/profile/` — user profile
- `app/lib/organizations/` — `OrganizationSummary`/`OrganizationDetail` types, `CategoryKey`/`TagKey`, `LocationFilter`, `OrganizationFilters`, category/tag definitions, city list
- `app/lib/submissions/` — `SubmissionStatus`, `LocationVisibility`, `SubmissionFormValues`, `SubmissionRecord`, `SubmissionPhoto` types; server CRUD (`submissions.server.ts`); form validation; shared action handler (`action.server.ts`)
- `app/lib/auth/` — `requireUser`, `requireCurator`, `user.ts` (`AuthUser`, `AppRole`, `toAuthUser`), `redirects.ts` (`getSafeReturnPath`)
- `app/lib/i18n.ts` — locale resolution, `translate()` for server-side strings, path helpers, `SupportedLocale` type
- `app/lib/i18n-react.ts` — client hooks: `useLocale()`, `useLocalizedPath()`
- `app/lib/utils/` — shared utilities (e.g. `slugify.ts`)
- `app/components/icons.tsx` — SVG icon components
- `app/components/ui/` — shared UI components (site-header, category-mark, etc.)

### Styling

vanilla-extract is the sole styling system. Each component has a colocated `*.css.ts` file. Design tokens are in `app/styles/theme.css.ts` (exported as `vars`). Do not introduce a second CSS framework.

### i18n

Translation keys are defined in `app/locales/en.ts`. The `translate()` function is for server-side use; components use `useTranslation()` from react-i18next. The i18next type augmentation in `app/lib/i18n.ts` enforces typed keys. For navigation, use `useLocalizedPath()` from `app/lib/i18n-react.ts` rather than constructing `/:language/...` paths by hand.

### Testing Strategy

- **Unit tests (Vitest):** Only for pure, framework-agnostic utility functions. Colocated as `<name>.test.ts`. Do not add component unit tests.
- **E2E tests (Cypress):** Not yet implemented; planned for critical user journeys only.
- Existing component tests predate the current strategy and should not be treated as precedent for new tests.

### Organization Lifecycle

Submissions are stored directly in the `organizations` table — there is no separate `submissions` table. Status drives the lifecycle:

```
draft → pending_review → approved
                      ↘ rejected
```

- Users create `draft` organizations and submit them (→ `pending_review`) via the `submit_organization(id, slug)` DB function.
- Curators approve (`approve_organization(id)`) or reject (`reject_organization(id)`) from the review queue.
- Curator-seeded orgs start as `approved` and have `submitter_id = null`.
- Curators can edit both `pending_review` and `approved` organizations via `organizations.$slug.edit.tsx`.

Key columns added to `organizations` for the submission workflow: `status`, `submitter_id`, `contact_email`, `submitter_relationship`, `source_url`, `supporting_note`, `location_visibility` (`exact | approximate | neighborhood_only`), `submitted_at`. `slug` and `primary_category` are nullable until a curator approves the record.

Photos are stored in the `organization_photos` table (max 3 per org) with objects in the `submission-photos` storage bucket. Curators can manage photos on `pending_review` and `approved` orgs.

### Database Migrations

Migrations live in `supabase/migrations/`. Apply via the Supabase CLI (`supabase db push`) or through the Supabase MCP tools. RLS must be enabled on every table. Roles are stored in `user_roles`; `profiles` stores display name and locale.

### Map

MapLibre GL JS renders the map using OpenFreeMap's Liberty style (no API token). The map component is dynamically imported to avoid SSR — MapLibre depends on browser/WebGL APIs. Attribution controls must remain visible.
