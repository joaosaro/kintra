# Kintrae Testing Strategy

## Status

- Stage: Active
- Related technical spec:
  [Kintrae Technical Specification](./kintrae-technical-spec.md)
- Last updated: June 13, 2026

## Policy

Do not add automated tests unless the subject is a function that is completely
agnostic to UI, or the test is a narrow Playwright smoke test covered by the
exception below.

An eligible function must:

- Have explicit inputs and outputs
- Be independent of React, hooks, rendering, and component lifecycle
- Be independent of browser and DOM APIs
- Be independent of routes, loaders, actions, and request lifecycle
- Be independent of server clients, database clients, network access, and
  external services
- Require no framework or application mocking

Do not add tests for:

- Components or UI behavior
- Hooks
- Routes, loaders, or actions
- Server handlers
- Database or Supabase behavior
- Browser workflows or end-to-end journeys
- Snapshots, markup, styles, or presentation details

### Lightweight E2E Exception

The repository may keep a minimal Playwright suite for public smoke coverage.
These tests must stay lightweight:

- No local Supabase lifecycle management.
- No Docker dependency.
- No committed authenticated session state.
- No broad journey coverage or exhaustive UI assertions.
- No mocked application server or second app runtime.
- Tests may skip when Supabase environment variables are unavailable.

Use this suite for localized routing and public page smoke checks. Add
authenticated, database-seeded, or moderation workflows only after the project
explicitly adopts a heavier local Supabase-backed E2E strategy.

### Service-Role-Gated Authenticated E2E

The project now also supports a narrow authenticated Playwright suite for
critical-path validation. These tests require all of the following variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

When configured, this suite may create disposable Supabase Auth users, assign
roles through `user_roles`, seed approved organizations and pending submissions,
and clean up the records it creates. It must not rely on committed authenticated
browser state or automate Google OAuth. Disposable test data should include a
unique test id and be deleted in teardown with the service-role helper; cleanup
failures should fail the test run instead of being silently ignored.

Keep this suite focused on critical paths:

- Member save, saved-list, and unsave behavior.
- Contributor pending submission create, edit, and delete behavior.
- Curator approval/rejection and public location privacy behavior.
- Ownership claim review and administrator role-management behavior.

Do not broaden this suite into exhaustive UI coverage. Prefer one stable test
per product-critical path, with service-role setup isolated under `tests/e2e`
helpers. Product code may use the service-role key only for explicit
server-only administrative operations; never expose it to browser code.
