# Testing and Security Guidelines

## Environment Variables

### Local Development Setup

Copy `.env.example` to `.env` and fill in Supabase credentials:

```bash
cp .env.example .env
```

For local-only overrides that should not be committed, create `.env.local`:

```bash
# .env.local — ignored by git, never committed
VITE_SUPABASE_URL=https://your-local-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your_local_publishable_key
```

Files are loaded in this order (later overrides earlier):

1. `.env` — shared template (committed to git, use placeholder values only)
2. `.env.local` — local overrides (git-ignored, your real development keys)

### Environment Variable Types

**Public/Browser Variables** (`VITE_*` prefix)

- Safe to include in browser bundles
- Supabase publishable key
- Used by E2E tests and browser auth
- Example: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`

**Server-Only Variables** (no `VITE_*` prefix)

- Never included in browser code
- Supabase service role key
- API keys (Resend, etc.)
- Rate limit secrets
- Example: `SUPABASE_SERVICE_ROLE_KEY`, `RESEND_API_KEY`, `ANONYMOUS_FORM_RATE_LIMIT_SECRET`

**Never commit real secrets to git.** Use `.env.local` for development credentials and GitHub Actions secrets for CI/CD.

## E2E Testing (Playwright)

### Setup

Install Playwright's browser binary once:

```bash
npx playwright install chromium
```

### Running Tests

With auto-started dev server (requires Supabase env vars):

```bash
npm run e2e
```

Against an already-running app:

```bash
PLAYWRIGHT_BASE_URL=http://127.0.0.1:5173 npm run e2e
```

### Test Database and Data

E2E tests use the configured Supabase instance (no local Docker setup or seeding).

**Key constraints:**

- Tests must not mutate database records
- Tests must not create Supabase Auth users
- Tests must not send emails or external notifications. Every Resend email goes through `sendEmail` (`app/lib/email/send-email.server.ts`), which only logs when `EMAIL_DELIVERY=disabled`. The Playwright dev server and the `npm run e2e` scripts set it. A dev server that is already running is reused as it is, so start it with `EMAIL_DELIVERY=disabled npm run dev` (or set it in `.env.local`) before running E2E against it.
- Tests skip if `VITE_SUPABASE_URL` or `VITE_SUPABASE_PUBLISHABLE_KEY` are missing

Never run a throwaway test that creates data without the same local-only guard (`hasLocalSupabase`): without local variables, Playwright loads `.env`, which may point to production.

**Why:** This keeps the E2E suite lightweight, fast, and safe to run against production-like instances without risking data corruption.

**Local-only exceptions (tagged `@local-supabase`):** `tests/e2e/owner-media.spec.ts` creates its own organization owner and organization, signs in as that owner, uploads and removes a logo and photo, then deletes everything. `tests/e2e/organization-claim.spec.ts` creates a user with no roles and an approved organization nobody owns, signs in, submits an ownership claim, checks it appears under the user's organizations, then deletes everything. `tests/e2e/organization-representatives.spec.ts` creates a representative, a colleague, a curator and an organization, adds the colleague, removes and leaves, then deletes everything. They use the service-role key and `docker exec` into the local database, so they run only when `VITE_SUPABASE_URL` points at `127.0.0.1` or `localhost` and is skipped otherwise. Never point it at a hosted project.

To run them locally, start the stack and run the script, which exports the local URL and keys for that run only and applies pending migrations:

```bash
supabase start
npm run e2e:owner
```

`npm run e2e` runs the whole suite: the public tests against your `.env` project, then the `@local-supabase` tests against the local stack if it is running (otherwise it prints a skip notice). `npm run e2e:owner` runs only the `@local-supabase` tests.

In GitHub Actions the `E2E` workflow runs them against a fresh local stack on every PR that touches the app, migrations, or E2E tests.

### Service Role Key Usage

The Supabase service role key (`SUPABASE_SERVICE_ROLE_KEY`) is:

- **Used by:** Server-side code only (never in E2E tests or browser code)
- **Purpose:** Administrative operations like deleting Supabase Auth users
- **Policy:** Only use in server routes/actions with appropriate authorization gates
- **Never:** Expose to client-side code or E2E tests

E2E tests use only the **public publishable key**, which is protected by Supabase Row Level Security (RLS) policies. This ensures tests can verify the app's public data access without admin privileges.

### Test Isolation

Since E2E tests read from a shared Supabase instance:

- Tests are designed to be **idempotent** (safe to run multiple times)
- Tests **skip** if required data is unavailable (e.g., no approved organizations)
- Tests **assert on public data only** (no moderation-specific or private fields)
- Tests **verify boundaries** (e.g., that private data is properly hidden from anonymous requests)

See `docs/tech-specs/kintrae-testing-strategy.md` for the full testing policy.

## Unit Testing

Unit tests cover pure functions with no side effects:

```bash
npm test
```

### Eligible Functions

- Explicit inputs and outputs
- No React, hooks, or rendering
- No browser/DOM APIs
- No routes, loaders, or actions
- No database or network access
- No framework or application mocking

### Ineligible for Testing

- Components or UI behavior
- Hooks
- Routes, loaders, or actions
- Server handlers or database behavior
- Snapshots or presentation details

See `tests/**/*.test.ts` for examples.

## Key Rotation

Rotate Supabase keys periodically in the Supabase dashboard:

1. **Publishable Key**: Rotate if compromised; non-critical to rotate frequently
2. **Service Role Key**: Rotate after any suspected exposure; critical for admin access
3. **Resend API Key**: Rotate if exposed; required only for team email notifications
4. **Rate Limit Secret**: Rotate if exposed; protect like a signing key

After rotation:

1. Update `.env.local` for local development
2. Update GitHub Actions secrets for CI/CD
3. Restart any running dev servers
4. Re-run tests to verify new credentials work

## Optional: Separate Test Database

For projects with many E2E tests or sensitive data, use a separate Supabase project for testing:

1. Create a new Supabase project (e.g., `yourproject-test`)
2. Copy production schema and seed minimal test data
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` to the test project
4. E2E tests now run in isolation without risk to production data

This is optional for lightweight test suites but recommended for large projects with strict data governance.

## CI/CD Testing

The GitHub Actions workflow (`.github/workflows/e2e.yml`) runs on PRs that touch app code, migrations, tests, or configuration. One job runs two passes:

- **Public suite (advisory):** runs against the hosted project in repository secrets. Skipped when the secrets are missing; a failure is reported but does not block merging.
- **Local Supabase tests (blocking):** starts a throwaway local Supabase stack with `supabase start` and runs the `@local-supabase` tests (owner media, organization claim) against it. Needs no secrets.

To enable the public suite in CI, add `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SERVICE_ROLE_KEY` to the repository secrets.

Secrets are never logged and test reports are uploaded as artifacts for manual review.

## Best Practices Summary

1. **Secrets:** Never commit real API keys or credentials to git
2. **Local Overrides:** Use `.env.local` for development-only settings
3. **E2E Tests:** Keep lightweight; no database mutations against hosted projects; read-only public data (the owner media test mutates only a local stack)
4. **Service Role Key:** Server-side admin operations only; in E2E tests only the local stack's key, for the owner media fixture
5. **Key Rotation:** Rotate periodically, especially after any exposure
6. **Test Database:** Optional but recommended for data-intensive projects
7. **Isolation:** Run tests against a test project when possible to avoid data corruption
