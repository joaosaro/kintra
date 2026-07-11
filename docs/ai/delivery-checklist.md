# AI Delivery Checklist

Use this checklist before, during, and after implementation.

## Before Editing

- Read `AGENTS.md`.
- Read the nearest product spec for the behavior being changed.
- Read the relevant route, feature, lib, and migration files.
- Check whether the change affects localization, auth, RLS, redirects,
  location privacy, or moderation boundaries.
- Identify the smallest files that should own the change.

## During Implementation

- Keep route modules focused on orchestration.
- Keep reusable domain logic in `app/lib`.
- Keep feature UI in `app/features`.
- Keep shared UI generic and free of server imports.
- Move multi-step loader/action workflows into dedicated `*.server.ts` helpers
  before the route becomes the main business layer.
- Keep public and privileged query paths separate when visibility rules differ.
- Enforce privacy, editorial, and moderation field visibility before data leaves
  the server helper.
- Use vanilla-extract and existing design tokens.
- Add or update both English and Portuguese strings for user-facing copy.
- Forward Supabase server-client headers from loaders/actions.
- Sanitize redirect targets with `getSafeReturnPath`.
- Keep database changes in timestamped Supabase migrations.
- Enable and preserve RLS on public database tables.

## Verification

Choose the smallest verification set that covers the risk:

- TypeScript or route changes: `npm run typecheck`
- Lint-sensitive code changes: `npm run lint`
- Formatting-sensitive docs or broad edits: `npm run format:check`
- Routing, SSR, build, or production behavior: `npm run build`
- Lightweight public smoke coverage: `npm run e2e` when Supabase environment
  variables and Playwright browser binaries are available.
- UI changes: inspect in the browser or Storybook when practical.
- Database changes: review migrations for rollback risk, RLS coverage, and
  privilege boundaries.
- Route-scaling changes: inspect whether loader/action logic became smaller and
  whether shared server workflows now live in `app/lib/**/*.server.ts` or an
  equivalent feature-local server helper.

Follow `docs/tech-specs/kintrae-testing-strategy.md` before adding any test.

## Final Response

Report:

- what changed;
- which files matter most;
- what verification ran;
- any verification that could not run;
- remaining risks or follow-up work only if they are concrete.

Do not claim behavior was verified if it was only inspected.
