# UX Release Readiness Audit

## Status

- Audit date: September 8, 2026
- Scope: Public discovery, profiles, contribution flows, authentication,
  member interactions, moderation, administration, responsive behavior, and
  shared UI primitives
- Release recommendation: Conditional no-go for a broad public release

The product has a strong visual foundation and no P0 failure was found. The
six P1 issues below should be resolved before release, particularly the modal
accessibility, irreversible-action, and form-submission gaps.

## Audit Method

The audit combined:

- Review of the product and technical specifications
- Static inspection of routes, shared components, forms, error boundaries,
  interactive controls, and accessibility attributes
- Manual browser verification of the Portuguese discovery experience,
  contribution form, mobile navigation, responsive layout, landmarks, target
  sizes, and 404 behavior
- A mobile viewport check at 390 by 844 CSS pixels
- TypeScript, lint, production build, and Playwright smoke-test commands

## P1: Resolve Before Release

### 1. Modal focus management is incomplete

The mobile navigation declares itself as modal, but opening it leaves focus on
the background Menu button. Background content remains focusable, focus is not
trapped in the drawer, and focus is not explicitly restored after closing.
The More filters dialog moves focus into its panel but also does not trap focus
or make background content inert.

This makes the visual and keyboard experiences disagree and allows screen
reader and keyboard users to interact with content that is meant to be
unavailable while a modal is open.

Recommended acceptance criteria:

- Opening a modal moves focus to its heading, close button, or first meaningful
  control.
- Tab and Shift+Tab remain inside the modal.
- The rest of the page is inert while the modal is open.
- Escape closes the modal.
- Closing returns focus to the control that opened it.
- The behavior is shared across mobile navigation and filter dialogs.

Evidence:

- `app/components/site-header/index.tsx`
- `app/components/site-header/mobile-navigation-drawer.tsx`
- `app/components/ui/popover/use-portaled-popover.ts`

### 2. Autocomplete semantics are not screen-reader reliable

The contribution-form address input has a visual Address label, but it is a
`span` without a programmatic relationship to the input. Its suggestions do
not support the expected combobox keyboard interaction.

The shared combobox places buttons inside elements with `role="option"`, always
reports `aria-selected="false"`, and does not expose the highlighted option
through `aria-activedescendant`. A sighted keyboard user can see a highlighted
option that assistive technology cannot identify.

Recommended acceptance criteria:

- Every autocomplete input has a programmatic label.
- The input exposes `role="combobox"`, `aria-expanded`, `aria-controls`, and the
  active option through `aria-activedescendant`.
- Options have stable IDs and accurate selection state.
- Arrow keys, Enter, Escape, Tab, pointer selection, and empty results behave
  consistently.
- Loading, errors, and result-count changes are announced politely.

Evidence:

- `app/features/submissions/components/address-autocomplete.tsx`
- `app/features/review/components/address-autocomplete.tsx`
- `app/components/ui/combobox/index.tsx`

### 3. Most write operations lack pending and duplicate-submission protection

Discovery loading and the curator organization-edit form have explicit pending
states. Most contribution, idea, ownership, team, moderation, and profile
actions leave their buttons enabled with no Saving or Submitting feedback.

On a slow connection, users can submit the same action repeatedly or leave the
page because the interface appears unresponsive. This is especially risky for
uploads and moderation actions.

Recommended acceptance criteria:

- Each form derives pending state from the matching navigation or fetcher
  submission, not from unrelated page navigation.
- Only the action being processed is disabled.
- Button width is stable while its label changes.
- Pending state includes contextual text such as `Submitting…`, `Saving…`, or
  `Deleting…` and exposes `aria-busy` where appropriate.
- Completion and failure are announced without requiring the user to find a
  changed message elsewhere on the page.
- Repeated activation cannot create duplicate writes.

Evidence:

- `app/features/submissions/components/submission-form.tsx`
- `app/features/community-ideas/components/community-idea-form.tsx`
- `app/features/ownership/components/claim-organization-page.tsx`
- `app/components/ui/button/button-component.tsx`

### 4. Irreversible actions are inconsistent and sometimes immediate

Deleting a user receives confirmation, but deleting a pending submission posts
immediately. Review, reject, relinquish, remove, and delete actions do not follow
a documented interaction policy based on whether the action can be undone.

Recommended acceptance criteria:

- Permanent deletion requires an accessible confirmation dialog.
- The dialog names the affected record and explains what cannot be recovered.
- The destructive action is visually and semantically distinct from Cancel.
- The action cannot be submitted twice while pending.
- Recoverable removal avoids unnecessary confirmation and offers Undo when
  practical.

Evidence:

- `app/features/submissions/components/submission-detail.tsx`
- `app/features/submissions/components/submissions-list.tsx`
- `app/features/admin/components/admin-users-directory-tab.tsx`

### 5. The global error experience has no recovery path

A manually tested Portuguese 404 displayed only `404` and a localized
sentence. It had no document title, branding, navigation, home or back action,
search entry point, or retry option. Unexpected production errors also display
the raw `Error.message`, which can be technical, confusing, and potentially
reveal internal details.

Recommended acceptance criteria:

- Provide distinct localized 404 and generic-error presentations.
- Set an appropriate document title for each error state.
- Preserve a minimal Kintrae shell and a route back to the map.
- Offer Back and Retry only where those actions are meaningful.
- Send technical details to logging and never display raw production exception
  messages.
- Confirm the error page remains usable when root-loader data is unavailable.

Evidence:

- `app/components/root/root-error-boundary.tsx`
- `app/components/root/root-layout.tsx`

### 6. The public result set does not scale for mobile or keyboard users

The live Portuguese directory rendered all 238 records at once. At the tested
390-pixel viewport, this created approximately 44,700 pixels of document height
and 696 interactive elements. The result is an expensive page to hydrate and a
very long keyboard path. Returning from a profile can also make it difficult to
recover the previous place in the list.

Recommended acceptance criteria:

- Paginate, progressively render, or virtualize the result set using an
  accessibility-safe pattern.
- Retain filters, selection, list position, and mobile list/map mode when users
  return from a profile.
- Announce result-count changes after search or filtering.
- If using Load more, preserve already rendered results and move focus only
  when the user explicitly requests it.
- Verify performance with realistic production data on a mid-range mobile
  device and a throttled network.

Evidence:

- `app/features/discovery/components/discovery-results-list.tsx`
- `app/features/discovery/components/discovery-shell.tsx`

## P2: High-Value Release Polish

### Add a skip link and route-focus management

The app has a visible global focus style, but no Skip to content link and no
deliberate focus or announcement after client-side navigation. The discovery
page also places the site header inside `main`, which suppresses the header's
implicit banner landmark.

Recommended work:

- Add a localized skip link targeting the primary content region.
- Ensure every screen has one primary `main` landmark with a stable ID.
- Keep the site-wide header outside `main`.
- After client-side route changes, focus the main heading or primary content
  container without disrupting browser history restoration.

Evidence:

- `app/features/discovery/components/discovery-shell.tsx`
- `app/styles/global.css.ts`

### Connect every validation message to its field

The shared `Field` component correctly provides `aria-invalid` and
`aria-describedby`. Other forms, especially the community-idea form, render
errors as adjacent paragraphs without associating them with the invalid
control. Some radio and custom-combobox errors have the same problem.

Recommended work:

- Use the shared field behavior consistently.
- Give every error a stable ID and reference it from its control.
- Add an error summary after server validation.
- Move focus to the summary and link each entry to the invalid control.
- Preserve submitted values and avoid clearing unrelated sections.

Evidence:

- `app/components/ui/field/field-component.tsx`
- `app/features/community-ideas/components/community-idea-form.tsx`
- `app/features/submissions/components/submission-entity-type-section.tsx`
- `app/features/submissions/components/submission-location-section.tsx`

### Protect long-form work

Contribution and curator forms have no unsaved-change warning. Accidental
navigation can discard text, selections, coordinates, and image choices.

Recommended work:

- Track whether each long form differs from its initial state.
- Block in-app navigation when dirty and request confirmation.
- Add a `beforeunload` fallback for browser close and reload.
- Do not warn after a successful submission or when no meaningful input
  changed.

### Increase mobile target sizes

Manual measurement found several filter controls at approximately 34 pixels
high, result profile links with roughly 16-pixel text-height targets, and save
controls around 28 by 22 pixels. These are difficult to activate reliably even
where spacing may satisfy the minimum WCAG target-size exception.

Recommended work:

- Aim for a 44 by 44 CSS-pixel interaction area for primary mobile controls.
- Enlarge the hit area without necessarily enlarging icons or visible labels.
- Recheck densely packed filter, sort, save, and result-row actions.

Evidence:

- `app/features/discovery/components/result-row.css.ts`
- `app/components/ui/button/button.css.ts`

### Finish localization at the data-display boundary

Portuguese discovery results expose internal category keys such as
`education / other`. Several imported organization descriptions are also
English, creating a mixed-language result list.

Recommended work:

- Render translated taxonomy labels instead of stored keys.
- Define and communicate the fallback-language behavior for organization
  content that has not been translated.
- Add a language marker or fallback note when mixed-language content is
  intentional.
- Audit server and moderation labels for hard-coded English strings.

Evidence:

- `app/features/discovery/components/organization-result-row.tsx`
- `app/features/review/components/submission-card.tsx`

### Harden map-based form controls

The location-picker map has no accessible name, loading state, or error
fallback. Latitude and longitude inputs provide an alternative, but the map's
own behavior and state are not described to assistive technology.

Recommended work:

- Give the map region a localized accessible name and instructions.
- Show and announce loading and failure states.
- Make the text-field alternative clear and fully functional.
- Avoid map motion when reduced motion is requested.

Evidence:

- `app/features/organizations/components/location-picker-map.tsx`
- `app/features/discovery/components/discovery-map.tsx`

### Expand release-focused automated coverage

The current smoke suite covers localized public pages and authentication gates,
but only configures Desktop Chrome. It does not cover keyboard navigation,
modal focus, error recovery, pending states, destructive confirmation, or
mobile layout.

Recommended work within the repository's lightweight E2E policy:

- Add a public mobile viewport project or a small mobile smoke case.
- Add narrow checks for the skip link, 404 recovery actions, filter-dialog
  keyboard dismissal, and focus restoration.
- Run Storybook accessibility checks for shared primitives in CI if they can be
  kept stable and lightweight.
- Keep authenticated and mutating flows in a documented manual release
  checklist until safe test data and isolation exist.

Evidence:

- `tests/e2e/public-smoke.spec.ts`
- `playwright.config.ts`
- `docs/tech-specs/kintrae-testing-strategy.md`

## Existing Strengths

- Localized routing and the document `lang` value are in place.
- The global keyboard focus treatment is visible.
- Reduced-motion preferences are handled globally and in the discovery guide.
- Discovery includes loading, empty-results, and map-error states.
- The map is complemented by a result-list experience.
- Image uploads announce changes and expose rejection feedback.
- Public screens generally use semantic headings and labeled navigation.
- The tested 390 by 844 viewport had no horizontal page overflow.
- A basic visible-text contrast spot check found no failures in the initial
  mobile discovery viewport.

## Verification Results

| Check                   | Result              | Notes                                                                                                                               |
| ----------------------- | ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `npm run typecheck`     | Passed              | Route types and TypeScript completed successfully.                                                                                  |
| `npm run lint`          | Passed with warning | One existing missing-dependency warning in `app/features/discovery/hooks/use-maplibre-map.ts`.                                      |
| `npm run build`         | Passed with warning | The build reports a MapLibre chunk of approximately 1.03 MB before gzip.                                                            |
| Manual responsive check | Passed with gaps    | No horizontal overflow at 390 by 844; target-size and result-length issues remain.                                                  |
| Manual 404 check        | Gap confirmed       | Localized message rendered, but title and recovery actions were absent.                                                             |
| Playwright smoke suite  | Not verified        | Chromium could not launch because of local environment permission restrictions; this does not indicate an application test failure. |

## Recommended Release Sequence

1. Correct modal focus containment and background isolation.
2. Add pending and duplicate-submission protection to all write actions.
3. Standardize destructive-action confirmation and recovery behavior.
4. Repair autocomplete and validation accessibility semantics.
5. Replace the global error fallback with localized, recoverable screens.
6. Paginate or progressively render discovery results.
7. Add skip navigation, route-focus management, and correct landmarks.
8. Complete target-size, localization, map-control, and unsaved-work polish.
9. Add narrow release-regression coverage and repeat manual keyboard,
   screen-reader, mobile, slow-network, and failure-state checks.

## Release Exit Criteria

The UX release gate can be considered met when:

- All six P1 findings have verified fixes.
- Core public journeys work with keyboard-only navigation.
- Modal focus never escapes into the background.
- All writes communicate pending, success, and failure states and cannot be
  submitted twice.
- Permanent deletion requires clear confirmation.
- 404 and generic errors provide localized recovery actions.
- Discovery remains usable and responsive with the current production-sized
  dataset.
- Typecheck, lint, build, and the available smoke suite pass in the release
  environment.
- A final manual pass covers Portuguese and English at mobile and desktop
  widths, including reduced motion and slow-network conditions.
