# Kintra

Kintra is a React Router 7 Framework Mode application for discovering civic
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
npm run storybook    # Component development
```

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
