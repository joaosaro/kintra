# React Router and Vanilla Extract Principles

These principles adapt the attached React Router + vanilla-extract guidance to
Kintrae's current structure.

## Core Principles

### Routes Own Screens

A route should own the page entry point, loader/action orchestration, redirects,
and route-level error handling. It may render feature components, but it should
not become the entire business layer.

Good route responsibilities:

- Read params and request data.
- Load data with server helpers.
- Validate action input.
- Call domain functions.
- Return `data()`, `redirect()`, or thrown responses.
- Render the screen component.

Avoid putting hundreds of lines of validation, permissions, data access, and UI
inside a single route file.

In practice, a route should stay near the HTTP boundary:

- auth checks
- request parsing
- response headers
- redirect targets
- status codes
- route-local metadata

If a route starts owning workflow branching, repeated query composition,
field-visibility rules, or mutation intent dispatch, split that work into a
`*.server.ts` helper.

### Features Own Product UI

Kintrae uses `app/features/<feature>` as its domain UI layer. Put screen-level
components, feature-specific components, and feature styles there when more than
one route needs them or when the route would otherwise grow too large.

### Lib Owns Reusable Business Logic

Use `app/lib/<domain>` for reusable domain types, server functions, validation,
permissions, and pure helpers. Keep server-backed functions in `*.server.ts`
files.

For server-side scaling, prefer these helper categories:

- read helpers:
  public projections, privileged projections, signed URLs, locale-aware shaping
- workflow helpers:
  multi-step actions, intent handlers, ownership checks, moderation flows
- boundary helpers:
  privacy transforms, redirect sanitization, slug creation, field-level guards

### Components Own Reusable UI

Use `app/components/ui` for generic UI primitives that are not tied to a Kintrae
domain concept. Shared UI may depend on styles, hooks, and small utilities, but
it should not import routes or server modules.

## Route Organization

Current small routes use flat files such as:

```text
app/routes/submissions.$id.edit.tsx
app/routes/submissions.$id.delete.tsx
```

Continue this for narrow changes.

For substantial new route families, prefer route folders:

```text
app/routes/example-feature/
  route.tsx
  example-feature.css.ts
  example-feature.schema.ts
  example-feature.action.server.ts
  ExampleFeatureForm.tsx
```

Register routes explicitly in `app/routes.ts`; it is the source of truth for
URLs.

## Loader and Action Scaling Rules

Use these thresholds before a route grows too large:

- If a loader needs more than one distinct query path, move query composition
  into `app/lib/<domain>`.
- If an action supports multiple intents, move intent dispatch into a dedicated
  `*.server.ts` helper.
- If a route returns different field visibility for public vs privileged users,
  split the read helpers instead of branching throughout the component tree.
- If privacy, moderation, or editorial rules affect returned fields, enforce
  them in the server helper before the route returns `data()`.
- If the same Supabase select string or post-processing appears in more than one
  place, extract it.

Preferred route shape:

```ts
export async function action({ request, params }: Route.ActionArgs) {
  const { headers, supabase } = createSupabaseServerClient(request);
  const user = await requireSomeAccess(...);
  const formData = await request.formData();

  const result = await handleSomeDomainAction({
    formData,
    params,
    supabase,
    userId: user.id,
  });

  return data(result, { headers });
}
```

## Vanilla Extract Rules

Name style files by their owner:

- `button.css.ts`
- `submission-form.css.ts`
- `layout.css.ts`
- `theme.css.ts`
- `global.css.ts`

Avoid vague names such as `styles.css.ts`, `misc.css.ts`, or `common.css.ts`.

Import styles without the `.ts` extension:

```ts
import * as styles from "./submission-form.css";
```

Use `vars` from `app/styles/theme.css.ts` for colors, spacing, radius,
typography, and z-index whenever the value is part of the design system.

## Import Boundaries

Preferred imports:

- `routes` may import from `features`, `components`, `lib`, `styles`, and
  route-local files.
- `features` may import from `components`, `lib`, `styles`, and feature-local
  files.
- `components/ui` may import from `styles`, hooks, and small utilities.
- `lib` may import from other `lib` modules and small utilities.
- `*.server.ts` may import server-only clients and database helpers.

Forbidden or suspicious imports:

- Shared UI importing route modules.
- Shared UI importing `*.server.ts`.
- `lib` importing route modules.
- Client-rendered components importing server-only modules.
- Generic utilities importing app-specific feature or route code.

Additional server-side guidance:

- Route modules may import domain `*.server.ts` helpers; shared UI must not.
- Avoid server helpers importing route modules for params, constants, or helper
  functions. Move shared logic down into `lib` instead.
- Prefer feature-to-lib imports over feature-to-feature imports when the shared
  concern is server-side behavior rather than presentation.

## Server and Client Naming

Use suffixes consistently:

- `*.server.ts`: server-only code.
- `*.client.ts`: browser-only code.
- `*.css.ts`: vanilla-extract styles.
- `*.stories.tsx`: Storybook stories.
- `*.test.ts`: only when allowed by the testing strategy.

## Growth Rule

When a route crosses a practical readability threshold, split by ownership
instead of by technical layer alone:

- route orchestration stays in the route module;
- domain operations move to `app/lib/<domain>`;
- feature UI moves to `app/features/<feature>/components`;
- shared primitives move to `app/components/ui` only when genuinely reusable.

Concrete triggers to split a route:

- more than one mutation intent
- repeated `FormData` shaping or normalization
- public and privileged read behavior in the same function
- repeated response handling for the same domain operation
- workflow-specific parsing or projection that is not route-local
