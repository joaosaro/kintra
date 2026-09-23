# Accessibility Verification Record

Status: baseline check recorded
Date: 2026-09-23
Owner: product and accessibility reviewer
Scope: public beta legal, discovery, reporting, data-rights, sign-in, account,
moderation and review surfaces

This record supports the accessibility scope and feedback policy. It is a
product verification note, not a formal WCAG conformance statement.

## Checks completed

- Public legal pages expose a persistent policy footer from the localized route
  layout, including privacy, terms, legal identity, data rights, storage,
  reporting, accessibility and editorial standards.
- Legal, reporting and data-rights routes use semantic headings, labels,
  buttons and links. Hidden anti-abuse fields are removed from keyboard order.
- Authentication routes explain the Google sign-in data use and link to the
  relevant legal pages.
- Discovery defaults to the list/results experience and keeps searchable text
  results, profile links and location labels available outside the map.
- Map-only affordances have list alternatives for opening profiles and selecting
  visible results. Mobile users can switch between list and map views.
- Review and moderation routes use ordinary form controls, visible labels,
  status text and recoverable validation paths.
- Dialog-like surfaces and popovers use dismiss controls, `aria-label`,
  `aria-modal` where appropriate, and keyboard handlers where the component owns
  focus behavior.
- CSS inspection found focus-visible styling on repeated result rows and primary
  journey links. Buttons and links inherit browser focus where no custom outline
  is applied.

## Verification commands

- `npm test`
- `npm run typecheck`
- `npm run lint`

`npm run lint` completed with no errors. It reported one existing warning in
`app/features/discovery/hooks/use-maplibre-map.ts` about missing React Hook
dependencies; that warning is unrelated to legal-policy surfaces.

## Manual launch checklist

Before public beta launch, manually spot-check these journeys with keyboard-only
navigation and a screen reader:

- open discovery, search, filter, move between list and map, and open a profile;
- submit a legal notice without an account;
- submit a data-rights request;
- sign in and open account deletion/export actions;
- review a legal notice, a data-rights request and an organization record;
- verify reduced-motion behavior on any animated or map-onboarding surface.

Record blockers as product bugs. Barriers in reporting, data-rights, sign-in,
account deletion, or moderation routes are launch-blocking until fixed or
explicitly risk-accepted by the launch owner.
