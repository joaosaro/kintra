# OpenFreeMap MapLibre Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Natural Earth-only Leaflet discovery map with a detailed OpenFreeMap street basemap rendered by MapLibre GL JS.

**Architecture:** Keep the discovery component contract unchanged and replace only the browser map hook and renderer dependency. Dynamically import MapLibre for SSR compatibility, use DOM markers for application-owned organizations, and let the OpenFreeMap style provide detailed vector cartography and required attribution.

**Tech Stack:** React 19, React Router 7, TypeScript, MapLibre GL JS, OpenFreeMap, vanilla-extract, Vitest, Testing Library.

---

## File Structure

- `app/features/discovery/hooks/use-maplibre-map.ts`: MapLibre lifecycle,
  organization markers, selection updates, and initialization errors.
- `app/features/discovery/hooks/use-maplibre-map.test.tsx`: hook behavior and
  regression coverage.
- `app/features/discovery/components/discovery-map.tsx`: MapLibre CSS and error
  presentation.
- `app/features/discovery/components/discovery-map.css.ts`: map and error
  surface styling.
- `package.json` and `package-lock.json`: replace Leaflet/geography packages
  with `maplibre-gl`.
- `docs/tech-specs/kintra-technical-spec.md`: record the new map architecture.

### Task 1: Define the MapLibre Hook Contract

**Files:**
- Create: `app/features/discovery/hooks/use-maplibre-map.test.tsx`
- Delete: `app/features/discovery/hooks/use-leaflet-map.test.tsx`

- [ ] Write a mock MapLibre implementation with map and marker lifecycle
  methods.
- [ ] Assert initialization uses the OpenFreeMap Liberty style, Lisbon center,
  and desktop zoom.
- [ ] Assert marker clicks forward the organization slug.
- [ ] Assert selection updates marker styling without recreating the map.
- [ ] Assert cleanup removes markers and the map.
- [ ] Run `npm test -- app/features/discovery/hooks/use-maplibre-map.test.tsx`
  and confirm failure because the new hook does not exist.

### Task 2: Implement the MapLibre Renderer

**Files:**
- Create: `app/features/discovery/hooks/use-maplibre-map.ts`
- Delete: `app/features/discovery/hooks/use-leaflet-map.ts`
- Modify: `app/features/discovery/components/discovery-map.tsx`
- Modify: `app/features/discovery/components/discovery-map.css.ts`

- [ ] Dynamically import `maplibre-gl` inside the effect.
- [ ] Initialize the map with
  `https://tiles.openfreemap.org/styles/liberty`, Lisbon coordinates, and the
  existing compact/desktop zoom behavior.
- [ ] Build keyboard-accessible marker DOM elements with category colors and
  organization-name labels.
- [ ] Update selected marker size and outline without recreating the map.
- [ ] Remove all markers and the map on cleanup.
- [ ] Catch initialization errors and render an alert.
- [ ] Run the focused hook test and confirm it passes.

### Task 3: Replace Dependencies and Documentation

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Modify: `docs/tech-specs/kintra-technical-spec.md`

- [ ] Run `npm uninstall leaflet topojson-client world-atlas @types/leaflet @types/topojson-client`.
- [ ] Run `npm install maplibre-gl`.
- [ ] Update the technical specification with MapLibre, OpenFreeMap, dynamic
  browser loading, attribution, and provider availability constraints.

### Task 4: Verify the Migration

**Files:**
- Modify only files required by failures found during verification.

- [ ] Run `npm test`.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm run build`.
- [ ] Start the development server and open the discovery route in the in-app
  browser.
- [ ] Confirm street detail, labels, markers, selection, zoom, attribution, and
  absence of console errors.
- [ ] Review the final diff and confirm unrelated worktree changes were not
  modified.
