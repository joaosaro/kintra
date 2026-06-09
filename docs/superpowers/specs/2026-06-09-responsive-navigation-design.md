# Responsive Navigation Design

## Goal

Make Kintra's shared header easier to scan on desktop and usable on small
screens without hiding important navigation or contribution actions.

## Desktop Navigation

The desktop header keeps one horizontal row:

- Kintra logo
- Short contextual tagline
- Map
- About
- Saved icon action
- Contribute as the primary outlined action
- Sign in or the authenticated account control

`Contribute` replaces the long `Add a community group or initiative` label in
the header. The destination and authentication behavior remain unchanged.
Signed-out users go through login and return to `/submissions/new`; signed-in
users go directly there.

Map and About remain quiet text links. Saved remains an icon-and-label action.
Contribute has stronger visual emphasis without competing with the dark Sign
in button.

## Mobile Navigation

The mobile header shows:

- Kintra logo
- Menu button

The Menu button opens a right-side drawer containing:

- Map
- About
- Saved
- Contribute

For authenticated users, the bottom account section contains:

- Avatar or initial
- Name and email
- View profile
- My submissions
- Sign out

For anonymous users, the bottom section contains Sign in.

The drawer includes a visible Close button. It closes when:

- Close is activated
- a navigation link is activated
- Escape is pressed

Body scrolling is disabled while the drawer is open and restored when it
closes or the component unmounts.

## Current Page

Internal navigation links use `aria-current="page"` when their destination
matches the current route:

- Map on `/`
- Contribute on `/submissions/new`
- Profile on `/profile`
- My submissions on `/submissions` and its child routes

About and Saved remain placeholders and do not receive route-aware state.

## Accessibility

- Menu and Close are native buttons.
- The drawer is labeled `Mobile navigation`.
- The Menu button exposes `aria-expanded` and `aria-controls`.
- Focus-visible styling uses the global focus treatment.
- Escape closes the drawer.
- Navigation remains available without hover.
- Decorative avatar images keep empty alternative text because adjacent
  identity text names the user.

## Testing

Tests cover:

- compact desktop navigation labels and destinations;
- removal of the long contribution label from the header;
- mobile menu button state;
- opening and closing the drawer;
- Escape dismissal;
- authenticated account actions inside the drawer;
- current-page semantics.

Verification includes typecheck, the full test suite, production build, and a
responsive browser check when local browser policy permits it.
