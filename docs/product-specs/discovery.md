# Discovery

## Purpose

Discovery is the public front door of Kintra. It helps users explore community
organizations through a synchronized map and results list.

## Current Experience

The home page is a map-and-list experience under localized routes such as
`/pt` and `/en`.

Implemented capabilities:

- Responsive map-first browsing
- Desktop split view
- Mobile list/map toggle
- Search across organization name, neighborhood, and short description
- Filters for category, legal form, and entity type
- City and neighborhood selection UI
- Marker selection with synchronized list state
- Organization preview cards from the map
- Navigation from preview/list into full organization profiles
- Redirects from legacy unlocalized routes into localized routes

## Current Constraints

- Discovery is Lisbon-first
- Discovery is based on approved organizations only
- City switching UI exists, but the MVP should still be understood as
  single-city until more cities have real content and operating support

## User Flow

```mermaid
flowchart LR
    A[User opens localized home route] --> B[Discovery shell]
    B --> C[Search or filter]
    B --> D[Pan map or select marker]
    C --> E[Synchronized results list]
    D --> E
    E --> F[Preview or organization profile]
```

## What Matters Product-Wise

- The map is the primary navigation surface, not a decorative add-on
- Search and filters narrow spatial exploration rather than replacing it
- Mobile and desktop should both support real browsing, not just static lookup
- Public discovery should never include unpublished organizations
