# OpenFreeMap MapLibre Design

## Goal

Replace the coarse Natural Earth-only discovery map with a detailed street
basemap while preserving organization markers, selection, responsiveness, and
accessibility.

## Root Cause

The existing Leaflet map initializes correctly, but it only renders bundled
Natural Earth country geometry. It has no raster or vector street tile layer,
so roads, buildings, neighborhoods, and place labels are absent.

## Architecture

Use MapLibre GL JS as the browser-only map renderer and OpenFreeMap as the
hosted vector basemap provider. Load the OpenFreeMap Liberty style from:

`https://tiles.openfreemap.org/styles/liberty`

The custom hook owns the MapLibre lifecycle. It dynamically imports MapLibre
to preserve server-side rendering, initializes the map once, creates
application-owned circle markers, and updates marker styling when selection
changes.

## Components

- `DiscoveryMap` imports MapLibre CSS and renders the existing map container,
  loading status, search-area control, and organization preview.
- `useMapLibreMap` initializes and removes the map, registers organization
  markers, forwards marker clicks, and updates selected-marker styling.
- Organization fixture data remains the source for marker coordinates and
  category colors.

## Data Flow

`DiscoveryShell` continues to own the selected organization slug. It passes the
selection and filtered organizations to `DiscoveryMap`, which passes them to
`useMapLibreMap`. Marker clicks call the existing `onSelect` callback. Selection
changes update marker appearance without recreating the map.

## Error Handling

The hook catches dynamic-import or initialization failures, leaves the loading
overlay visible, and exposes an error message to `DiscoveryMap`. The component
renders that message as an alert rather than failing silently.

## Attribution

OpenFreeMap's style supplies attribution for OpenMapTiles and OpenStreetMap
data through MapLibre's attribution control. The attribution control remains
visible and is not covered by application UI.

## Testing

Unit tests mock MapLibre and verify:

- the OpenFreeMap Liberty style, Lisbon center, and expected zoom are used;
- marker clicks select the matching organization;
- selection styling updates without recreating the map;
- map and markers are removed during cleanup;
- initialization errors are exposed to the component.

The full test suite, typecheck, production build, and a browser smoke test must
pass before completion.

## Scope

This migration does not add geocoding, directions, clustering, search-area
queries, custom map styling, or self-hosted tiles.
