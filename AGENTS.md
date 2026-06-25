# AGENTS.md

This repository is intended to be worked on by AI coding agents and humans.
These instructions are tool-agnostic: follow them whether you are using Codex,
Claude Code, Copilot, Cursor, or another agent.

## Project Snapshot

Kintra is a React Router 7 Framework Mode application with SSR, React 19,
TypeScript, vanilla-extract, and Supabase. It is a bilingual community-directory
map for discovering civic organizations in Lisbon.

Primary references:

- Product context: `docs/product-specs/README.md`
- Technical context: `docs/tech-specs/kintra-technical-spec.md`
- Testing policy: `docs/tech-specs/kintra-testing-strategy.md`
- Agent architecture map: `docs/ai/repository-map.md`
- React Router and vanilla-extract principles: `docs/ai/react-router-vanilla-extract-principles.md`
- Delivery checklist: `docs/ai/delivery-checklist.md`

## Commands

Run only the commands needed for the change.

```bash
npm run dev          # Start development server at http://localhost:5173
npm run build        # Production build
npm run start        # Serve production build
npm run typecheck    # Generate route types and run tsc
npm run lint         # ESLint
npm run format:check # Prettier check
```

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
6. Prefer small, typed functions with clear ownership over generic utilities.
7. Verify with `npm run typecheck` for TypeScript or route changes; add
   `npm run lint` and `npm run build` when the change touches shared behavior,
   routing, SSR, styling, or data access.

## Current Architecture Notes

This codebase currently uses flat route modules in `app/routes/*.tsx` and
central route registration in `app/routes.ts`. Keep that structure for small
changes. For substantial new route families, prefer a route folder with
route-local components, validation, action/loader helpers, and styles.

The application already uses `app/features` and `app/lib` instead of a generic
`modules` directory. Treat those as the domain-module layer.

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
