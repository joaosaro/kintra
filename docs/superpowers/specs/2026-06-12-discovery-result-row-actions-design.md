# Discovery Result Row Actions Design

## Goal

Make the discovery results list predictable: selecting a result focuses that
organization on the map, while opening its full profile remains a separate,
explicit action.

## Interaction Model

- The result row's primary action is `Show on map`.
- Clicking or tapping the row, except for its secondary controls, selects the
  organization and opens its map preview.
- On mobile, selecting a row also switches from the list view to the map view.
- A visible `View profile` link navigates directly to the organization's full
  profile without first switching to the map.
- The save control remains an independent secondary action.
- Results without map coordinates cannot be selected on the map. Their profile
  and save actions remain available.

## Visual Affordance

- Give selectable rows a pointer cursor and a restrained hover and keyboard
  focus treatment.
- Include a small map-pin cue with the utility label `Show on map` so the
  primary behavior is visible before interaction.
- Give the selected row a persistent accent treatment that corresponds to the
  active organization on the map.
- Keep `View profile` visibly styled as a link and place it after the summary
  content.
- Render the organization name as text rather than as a competing link.

The result should remain a compact list, not become a collection of heavily
outlined cards.

## Components And State

- `ResultsPanel` receives `selectedSlug` and uses it to style and identify the
  selected result.
- Its selection callback continues to emit the organization slug.
- `DiscoveryShell` handles selection. It updates `selectedSlug` and, on mobile,
  changes the active view to `map`.
- `DiscoveryShell` passes the current selection into `ResultsPanel`.
- `DiscoveryMap` and the existing organization preview continue to consume the
  same selected organization state.

## Accessibility

- Each selectable row exposes one named control: `Show {{name}} on map`.
- The selected control exposes `aria-pressed="true"` so assistive technology
  can identify the active map result.
- Keyboard users can focus the row control and activate it with Enter or Space.
- `View profile` and save remain separate keyboard targets with distinct
  accessible names.
- Focus-visible styling must be clearly distinguishable from the selected
  state.
- Non-selectable results do not render a disabled or misleading map control.

## Responsive Behavior

- Desktop selection updates the map and preview without navigating away from
  the list.
- Mobile selection updates the same state and immediately displays the map.
- Activating `View profile` or save on mobile does not trigger row selection or
  switch views.

## Testing

Extend the existing discovery interaction tests to verify:

- Selecting a row updates the map selection.
- A selected row exposes its active state.
- Mobile row selection switches to the map view.
- The profile link has a distinct destination and does not invoke map
  selection.
- Save remains independent of row selection.

Run the focused discovery test, full test suite, typecheck, and production
build.
