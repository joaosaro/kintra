# Compact Map Organization Card Design

## Goal

Reduce the organization preview card over the discovery map so it obscures less
of the map while preserving its content, logo/fallback variation, and actions.

## Layout

- Reduce the desktop maximum width from 680px to approximately 520px.
- Use a 150px media column and a smaller gap.
- Reduce media height, heading size, copy spacing, and action dimensions.
- Keep the mobile single-column layout with a media height near 110px.

## Behavior

No interaction or data-flow changes. The close button, profile link, save button,
logo image, and category-accented fallback remain unchanged.

## Verification

Run the preview component tests, changed-file lint, typecheck, and production
build.
