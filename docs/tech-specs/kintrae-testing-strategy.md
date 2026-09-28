# Kintrae Testing Strategy

## Status

- Stage: Active
- Related technical spec:
  [Kintrae Technical Specification](./kintrae-technical-spec.md)
- Last updated: June 13, 2026

## Policy

Run `npm test` for the existing Node test suite. Its Vite entry point discovers
all `tests/**/*.test.ts` and `tests/**/*.test.mjs` files automatically, so new
tests do not require changes to `package.json`. Playwright `*.spec.ts` files
remain separate and run with `npm run e2e`.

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
authenticated, database-seeded, moderation, or administration workflows only
when they can run without committing data to Supabase, creating test users, or
sending messages through user-facing third parties.

E2E tests may exercise the deployed application boundary, but they must not
commit database records, mutate Supabase Auth users, send email or other
notifications, or call user-connected third-party services. Product code may
use the service-role key only for explicit server-only administrative
operations; never expose it to browser code.
