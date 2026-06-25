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
- UI changes: inspect in the browser or Storybook when practical.
- Database changes: review migrations for rollback risk, RLS coverage, and
  privilege boundaries.

Follow `docs/tech-specs/kintra-testing-strategy.md` before adding any test.

## Final Response

Report:

- what changed;
- which files matter most;
- what verification ran;
- any verification that could not run;
- remaining risks or follow-up work only if they are concrete.

Do not claim behavior was verified if it was only inspected.
