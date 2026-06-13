# Kintra Testing Strategy

## Status

- Stage: Active
- Related technical spec:
  [Kintra Technical Specification](./kintra-technical-spec.md)
- Last updated: June 13, 2026

## Policy

Do not add automated tests unless the subject is a function that is completely
agnostic to UI.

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

The repository intentionally has no dedicated test runner, direct test
dependencies, test scripts, shared test setup, or test configuration. Do not
add testing tooling preemptively. If an eligible function needs a test,
introduce only the minimum tooling required for that function.
