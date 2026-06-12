# Compact Map Preview Design

## Goal

Make more of the discovery map visible when an organization is selected by
reducing the size of the floating organization preview card.

## Scope

- Change only the organization preview displayed over the discovery map.
- Keep the discovery list width, row density, filters, and map-selection
  behavior unchanged.
- Keep `View profile`, save, and close actions available.

## Desktop Layout

- Reduce the card's maximum width from its current large two-column layout.
- Reduce the image column width and minimum image height.
- Tighten card padding, column gap, heading size, and paragraph spacing.
- Keep the card anchored near the bottom-left of the map.
- Preserve enough text to identify the organization and understand its purpose.

## Mobile Layout

- Keep the card as a bottom overlay within the map viewport.
- Continue hiding the decorative image.
- Tighten internal padding and vertical spacing.
- Keep the close control and primary profile action easy to tap.
- Allow content to scroll only when required by unusually long text.

## Accessibility

- Preserve the existing semantic article, headings, links, buttons, and
  accessible close label.
- Keep interactive targets at least 44 pixels high on mobile.
- Do not reduce text below the existing readable body size.

## Testing And Verification

- Existing discovery interaction tests must remain green.
- Verify the compact card visually at desktop and mobile breakpoints.
- Confirm the map remains usable around the card.
- Confirm close, profile, and save actions remain visible and operable.
- Run the full test suite, typecheck, and production build.
