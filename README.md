# Kintrae

Kintrae is a React Router 7 Framework Mode application for discovering civic
organizations and community spaces in Lisbon. It uses React 19, TypeScript,
SSR, vanilla-extract, and Supabase.

## Getting Started

Install dependencies:

```bash
npm install
```

Copy environment variables from `.env.example` and fill in the Supabase values:

```env
VITE_SUPABASE_URL=
VITE_SUPABASE_PUBLISHABLE_KEY=
```

Start the development server:

```bash
npm run dev
```

The app runs at `http://localhost:5173`.

## Commands

```bash
npm run dev          # Start development server
npm run build        # Production build
npm run start        # Serve production build
npm run typecheck    # Generate route types and run TypeScript
npm run lint         # ESLint
npm run format:check # Prettier check
npm run e2e          # Lightweight Playwright smoke tests
npm run storybook    # Component development
```

## Lightweight E2E

Kintrae uses a small Playwright smoke suite for public localized pages. This
setup does not start or seed a local Supabase stack and does not require Docker.
It uses whichever Supabase project is configured through `.env` or environment
variables.

Install Playwright's browser binary once:

```bash
npx playwright install chromium
```

Run the suite:

```bash
npm run e2e
```

By default, Playwright starts `npm run dev` at `http://127.0.0.1:5173` when
Supabase environment variables are present. To run against an already-running
app, set `PLAYWRIGHT_BASE_URL`:

```bash
PLAYWRIGHT_BASE_URL=http://127.0.0.1:5173 npm run e2e
```

The smoke tests skip when `VITE_SUPABASE_URL` or
`VITE_SUPABASE_PUBLISHABLE_KEY` is missing because the root loader checks
Supabase auth state on every page.

## Join The Team Email

The About page includes a public Join the team contact form. The app stores
authenticated join requests in Supabase, and can optionally send direct contact
messages through Resend without exposing the destination email in the browser.

To enable email delivery:

1. Create a free Resend account.
2. Create an API key in Resend.
3. Set these server-only environment variables:

```env
RESEND_API_KEY=re_xxxxxxxxx
TEAM_JOIN_NOTIFY_EMAIL=
TEAM_JOIN_FROM_EMAIL=
```

Replace `re_xxxxxxxxx` with your real Resend API key in your local or
deployment environment. Do not commit real API keys.

`TEAM_JOIN_NOTIFY_EMAIL` is the private destination address for incoming
messages. `TEAM_JOIN_FROM_EMAIL` must be a sender address allowed by your
Resend account. During initial testing, Resend's onboarding sender can be used
with the account owner's email; for production, verify a domain in Resend and
use an address on that domain.

Do not set `TEAM_JOIN_FROM_EMAIL` to a Gmail address. Resend requires the
`from` domain to be either `resend.dev` for restricted testing or a domain you
have verified in Resend. User replies are handled through the form submitter's
email as the reply-to address.

## Test Locations

Madeira › Ilhas Desertas is a test-only place: an uninhabited nature reserve,
so no real community can be listed there. Use it to try location scenarios
(exact pins, neighborhood and city areas, several entries in one area).

It always shows in `npm run dev`. On a deployed site (production or a Vercel
preview) it's hidden unless one of these is true:

- **Your browser only:** open the browser's developer tools (right-click the
  page › **Inspect**, or `Cmd+Option+I` on macOS / `Ctrl+Shift+I` on Windows
  and Linux), go to the **Console** tab, and run:

  ```js
  localStorage.setItem("kintrae:show-test-locations", "true");
  location.reload();
  ```

  To hide it again:

  ```js
  localStorage.removeItem("kintrae:show-test-locations");
  location.reload();
  ```

  The setting is saved per browser and per site, so it doesn't affect anyone
  else. It doesn't carry over to a private window or another browser.

- **Everyone on a deployment:** set `VITE_SHOW_TEST_LOCATIONS=true` in that
  environment and redeploy. The value is read at build time.

Vercel previews use the production Supabase project, so test entries you create
anywhere except local development land in the production database. Delete them
when you're done.

## Project Structure

- `app/routes.ts`: React Router route configuration.
- `app/routes/`: loaders, actions, redirects, and route entry components.
- `app/features/`: product feature components and screens.
- `app/lib/`: domain logic, auth, i18n, Supabase clients, and shared helpers.
- `app/components/ui/`: reusable UI primitives.
- `app/styles/`: vanilla-extract globals and design tokens.
- `app/locales/`: typed translation resources.
- `supabase/migrations/`: database schema, RLS, functions, and policies.
- `docs/product-specs/`: product behavior and scope.
- `docs/tech-specs/`: technical architecture and constraints.
- `docs/ai/`: AI-agent collaboration guidance.

## AI Agent Guidance

This repository includes tool-agnostic AI working instructions:

- `AGENTS.md`
- `docs/ai/repository-map.md`
- `docs/ai/react-router-vanilla-extract-principles.md`
- `docs/ai/delivery-checklist.md`

Agents should read `AGENTS.md` first and then follow the linked product and
technical specs relevant to the task.

## Deployment

Build the application:

```bash
npm run build
```

Serve the built app:

```bash
npm run start
```

Docker deployment is supported through the included `Dockerfile`.
