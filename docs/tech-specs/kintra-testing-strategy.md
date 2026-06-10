# Kintra Testing Strategy

## Status

- Stage: Future architecture
- Related technical spec:
  [Kintra Technical Specification](./kintra-technical-spec.md)
- Last updated: June 9, 2026

## Purpose

This document defines Kintra's future automated testing policy. The strategy
optimizes for confidence in critical user outcomes without creating a large,
high-maintenance test suite.

This is a future-state specification. It does not require test implementation,
dependency changes, CI changes, or removal of existing tests now.

## Principles

1. Test critical behavior through the application as a user experiences it.
2. Unit-test reusable utility logic at its public interface.
3. Never unit-test React components.
4. Keep the suite small enough that every test has a clear risk it protects.
5. Prefer deterministic data and stable assertions over implementation
   details.
6. Do not use coverage percentages as a target.

## Approved Test Types

Kintra has two default automated test types.

### End-to-End Tests

Cypress is the required end-to-end framework.

End-to-end tests run against the application through a real browser and cover
only critical use cases. A use case is critical when its failure would:

- Prevent a user from completing a primary product goal
- Expose data that should be private
- Allow an unauthorized action
- Corrupt or lose user-submitted data
- Break a staff workflow required to publish trustworthy information

Initial critical journeys are expected to include:

- Discover organizations and open an organization profile
- Respect exact, approximate, and neighborhood-only location visibility
- Sign in and sign out
- Create, edit, and submit a community contribution
- Prevent one user from accessing another user's draft submission
- Review and approve or reject a submission as staff
- Prevent a non-staff user from accessing moderation actions

This list is a starting boundary, not a requirement to test every screen,
filter, validation message, visual state, or content variation.

### Utility Unit Tests

Vitest is the required unit-test runner for utility functions.

A unit test is appropriate when the subject is:

- A pure or effectively pure function
- Independent of React rendering and browser lifecycle
- Reusable outside one component
- Responsible for meaningful transformation, validation, permission, privacy,
  parsing, formatting, or geospatial logic

Examples include:

- Converting database records into public organization models
- Applying location-visibility rules
- Validating submission payloads
- Calculating distances or map bounds
- Normalizing search and filter inputs
- Formatting stable domain values

Utility tests should be colocated with the utility using
`<utility-name>.test.ts`.

## Tests We Do Not Write

Kintra must not add:

- Unit tests for React components
- Component rendering tests
- Component snapshot tests
- Tests that assert CSS classes, markup structure, or internal state
- Unit tests for hooks whose purpose is component lifecycle or rendering
- Tests that mock most dependencies merely to isolate a component
- End-to-end tests for every permutation, edge case, or presentation detail
- Tests written only to increase a coverage percentage

Component behavior belongs in Cypress only when it participates in a critical
user journey. Otherwise it is verified through type checking, code review,
manual review during development, and production observability.

Logic that deserves unit coverage should be extracted from a component into a
framework-agnostic utility with a clear input and output. Extraction should be
driven by actual reuse or meaningful domain complexity, not by a desire to
test trivial implementation details.

## Cypress Architecture

When Cypress is introduced, use this structure:

```text
cypress/
  e2e/
    discovery.cy.ts
    authentication.cy.ts
    submissions.cy.ts
    moderation.cy.ts
  fixtures/
  support/
cypress.config.ts
```

Tests should:

- Use accessible roles, labels, and visible text for selectors when practical
- Use `data-cy` only when no stable user-facing selector exists
- Control test data through explicit setup helpers or seeded fixtures
- Avoid dependencies on test execution order
- Avoid fixed sleeps; wait on observable UI or network outcomes
- Assert user-visible results and authorization boundaries
- Capture screenshots and videos on CI failure

External systems should be controlled at the test-environment boundary.
Cypress tests must not depend on mutable production data or third-party
availability.

## Test Data and Environments

End-to-end tests require an isolated non-production environment with
deterministic seed data.

The seed must provide:

- An anonymous public dataset
- A standard authenticated user
- A second authenticated user for ownership checks
- A staff user
- Draft and submitted contributions
- Published organizations with each location-visibility level

Tests may mutate their own records but must not rely on state left by another
test. Secrets and credentials belong in CI-managed environment variables and
must not be committed.

## CI Policy

When the future testing foundation is implemented:

- Utility unit tests run on every pull request.
- The critical Cypress suite runs on every pull request against an isolated
  test environment.
- Type checking and production builds remain required checks.
- Failed Cypress runs retain diagnostic artifacts.
- A flaky test is treated as a defect. It must be fixed or removed from the
  required suite; automatic retries must not hide persistent instability.

Proposed commands:

```bash
npm run test:unit
npm run test:e2e
npm run test:e2e:open
npm run typecheck
npm run build
```

Exact CI provider configuration will be defined when the testing foundation is
implemented.

```mermaid
flowchart LR
    PR[Pull Request] --> CI[CI Pipeline]
    CI --> UT["npm run test:unit\nVitest — utility functions"]
    CI --> E2E["npm run test:e2e\nCypress — critical journeys"]
    CI --> TC["npm run typecheck\ntsc"]
    CI --> B["npm run build\nproduction build"]
    E2E --> ENV[Isolated test environment\nwith seeded data]
    ENV --> SEED[(Seed data:\nanon public dataset\nstandard user\nsecond user for ownership checks\nstaff user\ndraft + submitted contributions\npublished orgs at all visibility levels)]
    UT -->|all pass| MERGE[Ready to merge]
    E2E -->|all pass| MERGE
    TC -->|passes| MERGE
    B -->|passes| MERGE
```

## Adding a Test

Before adding a test, the author must identify the risk it protects.

Use this decision:

1. Is this a critical user journey, privacy boundary, or authorization
   boundary? Add or extend a Cypress test.
2. Is this meaningful framework-agnostic utility logic? Add a Vitest unit
   test.
3. Is this React component behavior or a presentation detail outside a
   critical journey? Do not add an automated test.
4. Does the desired test require extensive mocking? Reconsider the boundary;
   test a utility or a critical journey instead.

Every test should fail for one understandable product or domain reason and
should be deleted when that risk no longer exists.

```mermaid
flowchart TD
    A[New test candidate] --> B{Critical user journey,\nprivacy boundary,\nor auth boundary?}
    B -->|Yes| C[Add or extend\na Cypress test]
    B -->|No| D{Meaningful framework-agnostic\nutility logic?}
    D -->|Yes| E[Add a Vitest\nunit test]
    D -->|No| F{React component or\npresentation detail\noutside a critical journey?}
    F -->|Yes| G[Do NOT add\nan automated test]
    F -->|Needs extensive mocking| H[Reconsider the boundary:\nextract a utility or\ntest via a Cypress journey]
```

## Existing Test Migration

The repository currently contains Vitest tests for components, hooks, and
feature rendering. They predate this strategy.

When the future testing foundation is adopted:

1. Inventory existing tests by the risk each test protects.
2. Preserve meaningful pure utility tests.
3. Move critical user behavior into Cypress journeys.
4. Delete component, rendering, snapshot, and lifecycle unit tests.
5. Remove Testing Library and jsdom dependencies if no approved tests require
   them.
6. Update package scripts and CI to expose separate unit and end-to-end
   commands.

Until that migration is scheduled, existing tests may remain operational, but
new component unit tests must not be added.

## Out of Scope

This strategy does not currently define:

- Visual regression testing
- Cross-browser matrices beyond Cypress's selected CI browser
- Performance or load testing
- Continuous accessibility scanning
- Production synthetic monitoring
- Database policy tooling separate from critical Cypress authorization flows

These capabilities require separate risk-based decisions before adoption.
