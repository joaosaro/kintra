# Discovery

## Purpose

Discovery is the public front door of Kintrae. It helps users explore community
organizations through a synchronized map and results list.

The product promise is not just lookup. Discovery should help a person narrow
the Lisbon metropolitan community landscape until they find organizations
relevant to a place, interest, or participation need.

## Location Scope

Discovery is organized around the Área Metropolitana de Lisboa / Lisbon
Metropolitan Area. Public location filtering uses three levels:

1. Region
2. City or municipality
3. Neighborhood

The region layer lets visitors browse across the whole Lisbon metropolitan
area. The city or municipality layer narrows discovery to places such as
Lisboa, Almada, Oeiras, Sintra, Setúbal, or Vila Franca de Xira. The
neighborhood layer remains the local third-level field already used by the
product; outside Lisboa, some neighborhood values may represent grouped
localities broad enough to support useful discovery density.

## Public Visitor Journey

Discovery begins when a public visitor opens the localized home experience. The
page presents Lisbon metropolitan organizations through a synchronized map and
result list. The visitor may browse spatially first, search by text, or narrow
the visible organizations by category, legal form, entity type, region, city,
or neighborhood.

Selecting a map marker changes the focused organization in the list. Selecting
a result or preview moves the visitor into the full organization profile. On
mobile, the same journey is split between list and map views so exploration
still works on small screens.

## Signed-In Member Journey

A signed-in member uses the same discovery surface with personal saved state
visible in the UI. Saving is still a private action; it does not reorder public
results, create public popularity signals, or affect recommendations.

## Visual Reference

![Desktop discovery with synchronized map and results list](./assets/discovery-desktop-map-results.png)

The desktop discovery experience should present map exploration and organization
results as one coordinated surface. Visitors can search, filter, inspect result
cards, locate entries on the map, and continue into full profiles without
leaving the discovery context.

## Media Behavior

Discovery may use organization logos, photos, category marks, or fallback
treatments to help visitors recognize entries quickly. Missing media should not
make an organization look broken, incomplete, or less legitimate than other
approved records.

## Product Boundaries

- Discovery shows approved public organizations only.
- The map is the primary navigation surface, not decorative content.
- Search and filters narrow spatial exploration rather than replacing it.
- Mobile and desktop should both support real browsing.
- Locale is part of the product experience and should remain consistent during
  discovery.
- Kintrae is Lisbon metropolitan area-first. Other Portuguese cities should not
  be treated as mature operating regions until they have real content and
  operating support.
