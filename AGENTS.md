# AGENTS.md

This repository is intended to be worked on by AI coding agents and humans.
These instructions are tool-agnostic: follow them whether you are using Codex,
Claude Code, Copilot, Cursor, or another agent.

## Project Snapshot

Kintrae is a React Router 7 Framework Mode application with SSR, React 19,
TypeScript, vanilla-extract, and Supabase. It is a bilingual community-directory
map for discovering civic organizations in Lisbon.

Primary references:

- Product context: `docs/product-specs/README.md`
- Technical context: `docs/tech-specs/kintrae-technical-spec.md`
- Testing policy: `docs/tech-specs/kintrae-testing-strategy.md`
- Agent architecture map: `docs/ai/repository-map.md`
- React Router and vanilla-extract principles: `docs/ai/react-router-vanilla-extract-principles.md`
- Delivery checklist: `docs/ai/delivery-checklist.md`

Specialist roles:

- Legal product advisor: `.agents/legal-product-advisor.md`
- UX copywriter: `.agents/ux-copywriter.md`

For user-facing legal or privacy work, use both roles and have the UX copywriter
review the legal product advisor's proposal before finalizing it.

## Commands

Run only the commands needed for the change.

```bash
npm run dev          # Start development server at http://localhost:5173
npm run build        # Production build
npm run start        # Serve production build
npm run typecheck    # Generate route types and run tsc
npm run lint         # ESLint, zero warnings allowed
npm run lint:fix     # Apply ESLint fixes
npm run format       # Prettier write
npm run format:check # Prettier check
```

Code style is enforced by tools, not prose: ESLint (`eslint.config.js`, including
blank-line and one-CSS-property-per-line rules) and Prettier. A `lefthook`
pre-commit hook fixes staged files and blocks commits with remaining errors, and
the `Checks` workflow runs format, lint, typecheck, and unit tests on every PR.

Environment variables are documented in `.env.example`.

## Non-Negotiable Constraints

- Do not introduce a second styling system. Use vanilla-extract and existing
  tokens from `app/styles/theme.css.ts`.
- Do not bypass localized routing. User-facing pages live under `/:language`.
- Do not create a shared Supabase server client. Create one per request with
  `createSupabaseServerClient(request)` and forward returned headers.
- Do not derive authorization from user-editable metadata. Roles live in
  `user_roles`.
- Do not construct unsafe redirects from raw `next` params. Use
  `getSafeReturnPath`.
- Do not expose hidden location coordinates or moderation-only data through
  public queries.
- Do not let route modules become the default home for multi-step server
  workflows. Move durable server logic into `*.server.ts` helpers.
- Do not add broad test tooling. Follow the repository testing policy.
- Do not rewrite unrelated files or migrate architecture opportunistically.

## Working Style

1. Read the nearest product spec and technical spec before changing behavior.
2. Inspect existing code paths and mirror local patterns before creating new
   abstractions.
3. Keep route modules thin: loaders/actions orchestrate request handling,
   validation, redirects, and calls into feature/lib code.
4. Keep reusable business rules in `app/lib` or `app/features`, not in shared UI
   components.
5. Keep reusable UI under `app/components/ui`; keep feature-specific UI under
   `app/features/<feature>/components`.
6. Keep React components to one component per file. Extract additional
   components into sibling files with named `Props` types; keep pure helper
   functions and type-only files separate when useful.
7. Prefer small, typed functions with clear ownership over generic utilities.
8. Verify with `npm run typecheck` for TypeScript or route changes; add
   `npm run lint` and `npm run build` when the change touches shared behavior,
   routing, SSR, styling, or data access.

## React Router Server-Side Scaling

Keep the server boundary explicit as the app grows:

- Route modules own HTTP concerns:
  params, request parsing, auth gating, redirects, status codes, `data()`
  payload shape, and response headers.
- `*.server.ts` helpers own domain workflows:
  multi-step reads and writes, intent dispatch, permission-aware mutations,
  privacy projection, and Supabase query composition that more than one route
  can share.
- Public query shaping must happen server-side before data reaches route
  components. Privacy, moderation, and editorial rules are not UI concerns.
- When a route action handles multiple intents, split the intent handling into a
  dedicated server helper instead of continuing to grow the route file.
- Prefer separate public and privileged read helpers when the visible field set
  differs between viewers.
- Keep Supabase query logic close to the domain layer. Avoid scattering repeated
  `.from(...).select(...).eq(...)` chains across routes when a helper can own
  them once.
- Every loader/action that calls `createSupabaseServerClient(request)` and does
  auth-sensitive work must return or redirect with the resulting headers.
- Authentication-sensitive responses should remain uncached unless a route has
  an explicit safe caching policy.
- Prefer deterministic helpers for privacy transforms, projections, and slug
  behavior so SSR and client navigation stay consistent.

## React Component Guidelines

Use these rules when creating or refactoring React components:

- One React component per `.tsx` file. If a file needs another component,
  extract it into a sibling file and import it.
- Keep route components as composition shells. Move substantial UI into
  feature components and substantial server work into `*.server.ts` helpers.
- Keep feature-specific components under `app/features/<feature>/components`.
  Move a component to `app/components/ui` only when it is domain-neutral and
  reusable outside the feature.
- Keep app-shell components that depend on route/root data outside
  `app/components/ui`, such as `app/components/site-header`.
- Use named `Props` types for exported components and for local components with
  more than a trivial prop shape. Prefer type-only files when several sibling
  components share the same prop contracts.
- Avoid prop drilling through more than one layer. Prefer feature-scoped hooks
  or a feature-scoped provider before adding global context.
- Keep browser-only effects in focused hooks or leaf components. Route and page
  components should primarily derive state and compose children.
- Keep pure rendering helpers as plain functions when they are not components.
  Do not use JSX or hooks in helper functions unless they are promoted to a
  component file.
- Keep styling with the owning component or feature using vanilla-extract.
  Do not introduce CSS modules, Tailwind, styled-components, or inline style
  systems.
- Prefer explicit composition over generic component factories. Add an
  abstraction only when it removes real duplication or clarifies ownership.
- Mark rendered personal or unpublished data with `data-replay="mask"` (text) or
  `data-replay="hide"` (photos, maps) so session replay never records it. See
  `app/lib/replay-privacy.ts`.
- Preserve accessibility when extracting components: keep labels,
  `aria-*` attributes, keyboard handlers, focus behavior, and semantic elements
  with the interactive component that owns them.
- After splitting components, run `npm run typecheck` and `npm run lint`.
  Add `npm run build` when route-visible, SSR, shared UI, or styling boundaries
  changed.

## Current Architecture Notes

This codebase currently uses flat route modules in `app/routes/*.tsx` and
central route registration in `app/routes.ts`. Keep that structure for small
changes. For substantial new route families, prefer a route folder with
route-local components, validation, action/loader helpers, and styles.

The application already uses `app/features` and `app/lib` instead of a generic
`modules` directory. Treat those as the domain-module layer.

For larger server-side workflows, prefer this ownership split:

- `app/routes/*.tsx`: loader/action entry point and route component
- `app/lib/<domain>/*.server.ts`: durable server workflows and data access
- `app/features/<feature>/*`: feature-owned UI and any feature-local server
  helper that does not need wider reuse

## Documentation Expectations

Update docs when a change alters product behavior, security boundaries, route
structure, database shape, or agent-facing conventions.

Use this hierarchy:

- `README.md` for human setup and project overview.
- `AGENTS.md` for short agent operating rules.
- `docs/ai/*` for durable AI collaboration guidance.
- `docs/product-specs/*` for user-facing behavior and scope.
- `docs/tech-specs/*` for architecture, data, security, and implementation
  contracts.
