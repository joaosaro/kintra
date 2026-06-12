# Map Organization Card Close Design

## Goal

Allow users to dismiss the selected organization card shown over the discovery
map without changing filters, results, or map markers.

## Interaction

- Add a small close button in the top-right corner of the map organization card.
- Use a visible `×` symbol and the accessible label `Close organization card`.
- Clicking it clears the current map selection and removes the card.
- Map markers, filters, search results, and map position remain unchanged.
- Selecting any marker or organization result opens the card again.

## Components

- `OrganizationPreview` accepts an `onClose` callback and renders the button.
- `DiscoveryMap` accepts an `onCloseSelection` callback and passes it to the
  preview.
- `DiscoveryShell` clears `selectedSlug` when the card is closed.
- Compact maps do not render organization cards and require no close control.

## Styling

Position the button absolutely in the card's top-right corner. Keep it visually
small but provide at least a 32 by 32 pixel click target, strong focus styling,
and sufficient contrast against the card background.

## Testing

Add a discovery interaction test that selects an organization, closes the card,
and verifies the selected organization is cleared. Add a component test for the
accessible close button if needed.
