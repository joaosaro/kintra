# Discovery

## Purpose

Discovery is the public front door of Kintrae. It helps users explore community
organizations through a synchronized map and results list.

The product promise is not just lookup. Discovery should help a person narrow
the community landscape of a supported region until they find organizations
relevant to a place, interest, or participation need.

## Location Scope

Discovery is organized around two supported regions: the Área Metropolitana de
Lisboa / Lisbon Metropolitan Area and Coimbra. Public location filtering uses
three levels:

1. Region
2. City or municipality
3. Neighborhood

The region layer lets visitors browse across a whole region, such as the Lisbon
metropolitan area or Coimbra. The city or municipality layer narrows discovery
to places such as Lisboa, Almada, Oeiras, Sintra, Setúbal, Vila Franca de Xira,
or Coimbra. The
neighborhood layer remains the local third-level field already used by the
product; outside Lisboa, some neighborhood values may represent grouped
localities broad enough to support useful discovery density.

## Public Visitor Journey

Discovery begins when a public visitor opens the localized home experience. The
page presents organizations from the supported regions through a synchronized map and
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

## Homepage Onboarding Layer

Kintrae should keep the localized home page as a map-first discovery surface.
The page should not become a separate marketing landing page unless discovery
stops being the primary public entry point.

### Discovery Hierarchy

The landing and Ideas directory now share one consistent hierarchy:

1. **Communities / Ideas** is the primary destination switch. It lives in the
   site header (desktop links, mobile drawer) so the landing hero stays
   search-only and does not grow.
2. Each destination has the same hero: a title and one search bar holding the
   query, the place, and quiet type/category (and, for Ideas, stage) options.
   The chosen place is remembered and shared between both destinations.
3. Communities: desktop presents results and the map together; mobile presents
   **List / Map** as a one-tap view change. Ideas is a card list only (no map),
   scoped by the chosen place.
4. Real records begin directly below the controls. Contribution is a compact,
   contextual action beside the results heading.

Only one contribution context is shown in discovery: **Add community** for
Communities and **Start an idea** for Ideas.

### Result Content

Community results lead with identity, type, area, purpose, review status, and a
single profile action. Idea results lead with the proposal, affected area,
stage, supporter count, organizer, freshness, and a single action to open the
idea.

Idea stages are presented in public language rather than moderation language:
new, gathering interest, active, and completed.

### Listing Order

Without a search, community results are ordered by a listing score computed in
`public_directory_entries` (`listing_score`). Points add up:

- Verified owner: 256.
- Updated in the last 30 days: 30.
- People connected: 5 per connection, counting up to 10 people (up to 50).
- Profile fields (up to 165): "how to join" filled in, from support options or
  quote (100); entrance criteria (25); and 5 each for description, short
  description, logo, 2 or more photos, public location, website, email, phone.

A verified owner still outweighs everything else combined (245); the rest add
up together. Curator-set disclosures (public position, religious affiliation)
do not count, because owners cannot edit them. Adding or removing photos bumps
the directory version like other directory changes.

Ties fall back to the number of people connected (uncapped), then the name.

Every community is its own result, including each umbrella community; the list
does not group them. Without a text search (filters included), members of one
umbrella and its own entry are spaced out: each position takes the best-ranked
result whose umbrella is not among the previous 3 cards. When every remaining
umbrella is, the one shown longest ago goes next, so a large umbrella can fill
the end of the list on its own. Kintrae listings take no part in the spacing.
Searches keep pure relevance order; an umbrella-name search lists that
umbrella, then its members, then everything else.

Kintrae's own listings never take one of the first three places: they move
below the third community result, or after the last one when there are fewer.
The exception is a search of at least three characters that is exactly
"Kintrae" or a Kintrae listing's full name or acronym. Without a search they
rank last. With a
search, relevance decides the order and the listing score only breaks ties, so
a complete profile never outranks a better match. The score is cached with the
versioned discovery index, so the recency points refresh on the next directory
change. Adding, changing, or removing a connection is a directory change.

The About page's Transparency tab (`/about?tab=transparency`) explains this
order in plain language with a "last reviewed" date. When the order changes,
update that copy and `listOrderReviewedOn` in
`app/features/about/components/about-content.ts`. The same tab lists money
received and spent (`moneyReceived`, `moneySpent`, `moneyUpdatedOn`).

### Connection Counts

Each community in the result list shows a people icon with the
number of people connected to it, for every visitor. Nothing is shown when nobody is connected.
The number is the same total as the profile's "People connected here" panel:
every member affiliation plus the approved owner. Signed-out visitors see that
total on the profile too. Only the aggregate is public; who is connected stays
behind sign-in (see `member-affiliations.md`).

### Responsive And State Behavior

- Desktop always renders the result list and map side by side.
- Mobile defaults to real list results and keeps Map inside the results controls
  so it never covers a card.
- The map state provides a visible List return action over the map.
- Advanced filters use a compact dialog on desktop and a bottom sheet on
  mobile.
- Loading shows lightweight result placeholders.
- An empty directory offers the contextual contribution path.
- A filter set with no matches explains the mismatch and offers Clear filters.

### First-Run Field Guide

On a visitor's first unfiltered visit to the localized home page, discovery
opens a dismissible three-step visual field guide over the real map and result
surface. It demonstrates the connection between map pins and records, shows how
search and filters narrow the city, and explains the path from a profile to
participation or a community idea.

- Completion, Skip, Close, and Escape all dismiss the guide and store a
  versioned device-local preference in `localStorage`.
- Storage is progressive enhancement. Discovery remains usable when browser
  storage is blocked or unavailable.
- Filtered URLs and other discovery routes do not open the guide automatically.
- A persistent **How it works** action in the compact homepage introduction
  lets any visitor reopen it.
- Desktop uses a centered split visual dialog. Mobile uses a bottom-aligned
  sheet while keeping each step and its controls visible within the viewport.
- The guide is keyboard accessible, uses native modal focus behavior, and
  removes nonessential motion when the visitor prefers reduced motion.

### Quick Critique Of The Previous Top Area

- The map and results were useful immediately, but first-time visitors had to
  infer the three core journeys from navigation and scattered controls.
- The contribution CTA only explained missing communities, so community ideas
  felt secondary even though they are a core participation path.
- The phrase "reviewed public records" was present but too terse; it did not
  explain why review matters for trust.
- The mobile contribution CTA could clip because the card tried to keep media,
  copy, and a fixed-width button in too little horizontal space.

### Desktop State

- Keep a two-pane layout with results and onboarding on the left and the map
  prominent on the right.
- On first load, the left panel starts with a compact Communities/Ideas
  destination switch, an introductory heading, and a reviewed-records trust
  line before filters and results.
- In list view, the onboarding layer remains above filters but stays compact
  enough that results are visible without turning the page into a hero.
- In map view, the map keeps the dominant desktop surface; selected organization
  previews appear over the map without hiding the left-panel orientation.

### Mobile State

- Mobile defaults to list view so search, filters, intro, and results are
  accessible before the map.
- The map/list control sits in the results header instead of floating over
  content.
- The contextual contribution action stays compact and secondary to results.
- When the user switches to map view, the intro and list are hidden and the map
  fills the viewport below the header.

### Compact Journey Pattern

- Do not present discovery and contribution as three equivalent cards.
  Discovery is already represented by the list and map, while adding a record
  and starting an idea are actions with different contexts.
- On pages without the landing hero (non-landing discovery), use a compact
  **Communities / Ideas** destination chooser above the page heading. With the
  landing hero, the header's **Communities / Ideas** links carry the switch. Each destination pairs a distinct icon with a short definition:
  communities are groups and spaces that already exist; ideas are proposals
  looking for people. Communities remains the map-first home; Ideas links to
  the separate public ideas directory. The active destination uses its own tinted surface and stronger
  border instead of relying on text weight alone.
- Beside the community results heading, show the compact contextual action
  **Add community**. It links to `/:language/submissions/new`.
- The Ideas page owns its contextual **Start a community idea** action.

### Copy Recommendations

English:

- Destination chooser: "Communities — Groups and spaces that already exist" /
  "Ideas — Proposals looking for people"
- Trust line: "Kintrae uses reviewed public records so you can check where each
  community is and how to participate."
- Contribution prompt: "Something missing or incorrect?" / "Add or correct a
  community"

Portuguese:

- Destination chooser: "Comunidades — Grupos e espaços que já existem" /
  "Ideias — Propostas à procura de pessoas"
- Trust line: "A Kintrae usa registos públicos revistos para poderes confirmar
  onde fica cada comunidade e como participar."
- Contribution prompt: "Falta alguma coisa ou há algo incorreto?" / "Adicionar
  ou corrigir comunidade"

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
- Kintrae is Lisbon metropolitan area-first, with Coimbra as the second
  supported region. Other Portuguese cities should not be treated as operating
  regions until they have real content and operating support.
