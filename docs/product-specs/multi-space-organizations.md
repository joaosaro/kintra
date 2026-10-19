# Multi-Space Organizations

## Purpose

Some community entities operate as a recognizable umbrella organization with
multiple local spaces. Kintrae should let visitors discover the umbrella and
still inspect, save, claim, and contact each local space independently.

This avoids forcing records such as CNE scout groups, AEP scout groups, Refood
operations, or similar federated/community networks into a false choice:

- one large organization profile that hides local participation points
- many separate local profiles that lose the relationship to the wider
  organization

## Product Concept

Kintrae should distinguish between:

- **Umbrella organization**: the larger organization, network, federation,
  association, or branded program that connects multiple local spaces.
- **Space profile**: a specific local place, group, hub, operation, or unit
  with its own public profile, local ownership, location, contact details, and
  participation path.

Each space remains a first-class public profile. The umbrella is an additional
discovery and context layer, not a replacement for local records.

At the data-model level, spaces, initiatives, and umbrella organizations are
represented as distinct entities. Umbrella organizations are not initiatives:
they have their own record type for parent/profile context, while concrete
local participation records stay on the space or initiative boundary.

## Initial Use Cases

### Scouts

Scout organizations may have a national or regional umbrella and many local
groups.

Examples:

- CNE
- AEP

Visitor needs:

- Search for "scouts" and see scout options as a recognizable family.
- Search for "CNE" or "AEP" and understand that several local groups may match.
- Search by neighborhood or city and find the specific local group closest to
  them.
- Open a local group profile and see practical details for that group, not only
  national-level information.

### Refood

Refood operates through local community nuclei. A visitor may know the wider
name but need the local place that serves their area or accepts local
volunteers.

Visitor needs:

- Search for "Refood" and see a grouped result with all known local nuclei.
- Filter to a city or neighborhood and see only relevant local spaces.
- Open a specific nucleus profile for local schedule, contact, and
  participation information.

### Similar Patterns

The same model may apply to:

- organizations with several neighborhood branches
- federated associations with local chapters
- community programs with multiple local hubs
- parent organizations that run distinct spaces with separate public access
  details

The model should not be used for ordinary organizations that simply have more
than one address unless the public experience benefits from a named umbrella
relationship.

## Public Discovery Behavior

Discovery should support both umbrella-level and space-level search.

### Default Results

When a search or filter matches multiple spaces under the same umbrella,
Kintrae may show an umbrella result card that summarizes the matched spaces.

The umbrella result should make the relationship explicit:

- umbrella name
- short description or category context
- number of matching spaces
- matched cities or neighborhoods
- a compact list of local spaces
- map markers for the local spaces, subject to location privacy rules

The visitor can either:

- open the umbrella overview
- open a specific space profile directly
- refine by city, neighborhood, category, or text query

### Searching for the Umbrella

When the query matches the umbrella name, aliases, acronym, or known network
name, the result should prioritize the umbrella grouping while still exposing
the underlying spaces.

Example:

- Query: `CNE`
- Result: `CNE` as umbrella, with local scout groups listed beneath it.

### Searching for a Specific Space

When the query clearly matches a specific local space name, neighborhood, or
address, the local space should be directly visible as the primary match.

Example:

- Query: local scout group name or neighborhood
- Result: the matching group profile appears directly, with the umbrella shown
  as context.

### Filter Behavior

Filters apply to spaces first, because spaces carry concrete location,
category, accessibility, and activity data.

Umbrella result counts and child lists should reflect the current filter set.
If only two spaces match the active filters, the umbrella card should say two
matching spaces rather than the total number of spaces in the database.

### Map Behavior

The map should continue to represent actual public locations. Umbrella
organizations without a public visitor location should not create artificial
map pins.

When an umbrella result is focused, the map shows only its matching child
spaces until the focus is cleared. Each child marker must still respect its own
location visibility:

- exact
- neighborhood
- city

### Result Grouping Rules

Grouping should help recognition without hiding useful local matches.

Recommended behavior:

- group when three or more matching spaces share the same umbrella
- show direct space cards when one or two spaces match
- allow the UI to expand the grouped result inline
- never require visitors to visit the umbrella page before opening a space

This threshold is a product default and may change after usability testing.

## Discovery UX Handoff

This handoff turns the multi-space product direction into implementable discovery
behavior for search, results, and map interaction. It does not specify visual
styling or component implementation.

### Search Behavior

Discovery search should classify multi-space matches by intent:

- **Broad family intent**: generic family terms such as "Escuteiros", "scouts",
  or equivalent localized aliases. Rank a recognizable family or umbrella
  grouped result near the top when three or more matching spaces are available.
- **Umbrella or network intent**: direct umbrella names, aliases, acronyms, and
  network terms such as "CNE", "AEP", or "Refood". Prioritize the relevant
  umbrella grouped result, even when fewer than three child spaces match, while
  keeping child spaces directly accessible.
- **Local intent**: a query that combines a family or umbrella term with a
  neighborhood, city, address, or known local group name, such as "Escuteiros
  Benfica" or "Refood Almada". Rank the matching local space first and show the
  umbrella as context.

Search ranking should treat spaces as the concrete participation units.
Umbrella and family groupings help recognition, but they should not bury a clear
local match. Active filters apply to spaces before grouped result composition.
When a region, city, neighborhood, map viewport, or other location filter is
active, search results should include only spaces inside that location scope.

### Result-List Behavior

The result list may contain two result types:

- **Space card**: a direct local space result with normal organization details
  and a compact relationship label when it belongs to an umbrella.
- **Grouped umbrella card**: a summary card for currently matching child spaces
  under the same umbrella or family query.

Grouped umbrella cards should show:

- umbrella or family name
- short category or relationship context
- count of matching child spaces for the active query and filters
- matched cities or neighborhoods
- compact child-space list with direct links to local profiles
- an affordance to expand the child-space list inline when more children match

The default grouping rule is:

- group when three or more matching spaces share an umbrella
- show direct space cards for one or two matching spaces
- allow an explicit umbrella or network query to show a grouped card with fewer
  than three matching spaces
- never require opening an umbrella page before opening a child space

Grouped card counts must describe the active result set. If the active query and
filters match two Refood nuclei, the card should say two matching spaces, not
the total global Refood network. Global network counts may appear only when
explicitly labeled as total known spaces or total network size.

Location filters are strict for grouped cards. A grouped umbrella card should
summarize and list only child spaces within the active region, city,
neighborhood, map viewport, or location scope. Sibling spaces outside the active
location filter should not appear inside the grouped result unless they are
behind a separate, explicitly labeled affordance such as "View all spaces in
network."

### Map Marker and Focus Behavior

Map markers represent actual public locations where participation happens.
Umbrella organizations do not receive artificial central pins unless they have
their own real public visitor location.

Marker behavior:

- each visible marker belongs to a public space location, not to the umbrella
  relationship itself
- exact, neighborhood, and city visibility rules are preserved per child space
- neighborhood and city spaces appear at their area's center, never at their
  stored coordinates
- marker size is not used solely to communicate multi-space membership
- larger or emphasized markers are reserved for selected, hovered, clustered, or
  active focus states

Focusing a grouped umbrella result should put the map into a grouped focus
state. In that state, only matching child markers are drawn (clustering among
themselves), the viewport fits to them, and hidden-coordinate children remain
represented in the list without leaking coordinates. If none of the children can
be mapped, the map keeps showing everything. A "Show all" control on the map, or
pressing the umbrella's map action again, clears the focus. Focusing a child
inside the group switches focus to that child marker or child location state.

### Mobile Behavior

Mobile discovery should preserve the same active query, filters, and grouping
state across list and map views.

Expected behavior:

- selecting a grouped umbrella result in the list opens or emphasizes the
  grouped result and offers a clear way to view matching markers on the map
- switching to the map from a grouped result highlights the matching child
  markers without resetting the query or filters
- selecting a child space from an expanded grouped card opens the child profile
  or child preview directly
- returning from map to list keeps the grouped card expanded or focused when
  practical
- location-privacy wording remains available when a child has neighborhood or
  city visibility

### States and Edge Cases

- **No matching child spaces**: do not show an umbrella card unless the umbrella
  itself has a public visitor location or public profile that matches the query.
- **Only one or two normal matches**: show direct space cards, with umbrella
  context on each card.
- **Explicit umbrella query with few matches**: show the grouped card, but list
  the child spaces directly within it.
- **Mixed exact and private locations**: focus visible markers only; list
  private-location children with their allowed city or neighborhood wording.
- **Location-filtered umbrella**: show only child spaces inside the active
  location filter. Do not use the grouped card to surface out-of-location
  siblings as normal results.
- **Umbrella with its own public visitor location**: render that real location
  as a normal marker for the umbrella profile, separate from child-space
  markers.
- **Multiple umbrellas match a family query**: rank by text relevance, number of
  matching filtered spaces, local intent, and existing discovery ranking
  signals. Do not merge separate umbrellas into one organization unless the data
  model explicitly supports a non-organization family grouping.
- **Duplicate or uncertain relationships**: prefer direct space cards and avoid
  public wording that implies verified affiliation until a curator confirms the
  relationship.

### Suggested Copy Labels

English:

- "Part of {umbrella}"
- "{count} matching spaces"
- "{count} spaces match your search"
- "Matching spaces in {places}"
- "View local spaces"
- "Show on map"
- "Exact address not shared"
- "No public map pin for this organization"

Portuguese:

- "Parte de {umbrella}"
- "{count} espaços correspondentes"
- "{count} espaços correspondem à sua pesquisa"
- "Espaços correspondentes em {places}"
- "Ver espaços locais"
- "Mostrar no mapa"
- "Localização aproximada"
- "Apenas bairro/freguesia"
- "Sem pin público no mapa para esta organização"

### Acceptance Criteria

- Searching "Escuteiros" shows a scout grouped or family result near the top
  when three or more scout spaces match.
- Searching "CNE", "AEP", or "Refood" prioritizes the relevant umbrella
  grouping while still exposing child spaces directly.
- Searching "Escuteiros Benfica" ranks Benfica or locally matching scout spaces
  above the umbrella grouping.
- Searching a specific local group name, neighborhood, city, or address ranks
  matching local spaces before broader umbrella context.
- When one or two spaces match an umbrella through normal filters, the list
  shows direct space cards instead of a grouped card, unless the query is
  explicitly umbrella or network intent.
- Umbrella cards show only child spaces matching the active query and filters.
- With a location filter active, discovery results show only child spaces
  matching that location filter; umbrella grouped cards summarize only those
  in-location spaces and do not list out-of-location siblings.
- Umbrella card counts do not imply total network size unless the copy
  explicitly labels the number as a global or total known count.
- Users can open a local child space directly from a grouped umbrella result.
- Map does not render artificial umbrella pins for organizations without real
  public visitor locations.
- Focusing an umbrella or grouped result shows only its matching child markers
  that are allowed to appear on the map, with a way to show everything again.
- Marker size is not used solely to communicate multi-space membership.
- Exact, neighborhood, and city location visibility rules are preserved in map
  and list behavior.
- Neighborhood and city child spaces use their area's center for group focus,
  clustering, and viewport fitting, never their stored coordinates.
- Mobile supports switching from a grouped list result to focused child markers
  on the map without losing active search or filter context.

## Profile Behavior

### Umbrella Profile

An umbrella profile explains the larger organization and lists public spaces
known to Kintrae.

It should answer:

- What is this umbrella organization?
- What kinds of local spaces does it include?
- Which spaces are known in the Lisbon metropolitan area?
- How should someone choose the right local space?

An umbrella profile may show:

- logo and overview description
- website and central contact, when useful
- category and legal-form context
- local spaces grouped by city or neighborhood
- map of local spaces, respecting each space's visibility
- note that local details may differ by space

Umbrella profiles should avoid pretending to own details that belong to local
spaces, such as schedules, entrances, exact contacts, or address notes, unless
those details are truly shared.

### Space Profile

Each child space keeps its own normal organization profile.

It should show umbrella context near the identity area:

- "Part of CNE"
- "Part of Refood"
- link to the umbrella profile
- nearby sibling spaces when useful

The space profile remains the primary page for:

- local description
- address and map marker
- city and neighborhood
- local contact details
- participation and entrance criteria
- saving
- representative claim
- curator edits

## Ownership and Claims

Ownership stays local by default.

A representative may claim one specific space without gaining access to sibling
spaces or the umbrella profile. This preserves the existing expectation that a
profile can be managed by the people responsible for that public record.

Future umbrella ownership may be added, but it should be a separate role or
claim type with carefully scoped permissions.

Potential ownership levels:

- **Space owner**: can manage one local space profile.
- **Umbrella owner**: can manage umbrella-level description, logo, central
  links, and request edits across child spaces.
- **Curator**: can create, link, unlink, merge, split, and moderate both
  umbrella and space records.

Until umbrella ownership is fully specified, only curators should manage
umbrella relationships.

## Contributions

The contribution flow should eventually let contributors indicate whether a
submitted space belongs to a known umbrella organization.

Minimum useful contributor behavior:

- contributor submits a normal organization or space record
- contributor may enter an optional umbrella/network name
- curator decides whether to link it to an existing umbrella, create a new
  umbrella, or leave it unlinked

Contributor-facing language should avoid requiring database concepts. Suggested
field label:

- "Is this space part of a larger organization or network?"

Examples shown near the field:

- "CNE, AEP, Refood, YMCA, local federation, parent association"

## Moderation

Curators need tools to manage umbrella relationships with low risk.

Core curator actions:

- create umbrella organization
- edit umbrella name, aliases, description, logo, category context, and links
- link an existing space to an umbrella
- unlink a space from an umbrella
- review suggested umbrella names from submissions
- merge duplicate umbrellas
- split incorrect umbrella groupings
- decide whether an entity is a true umbrella or just a multi-location
  organization

Moderation should record relationship changes in audit history once audit
history exists for organization edits.

## Taxonomy and Safety

Umbrella relationships should not override child-space taxonomy, activity, or
location privacy.

Rules:

- A child space can have a different category mix from its umbrella when local
  activity differs.
- A child space can have a different activity status from sibling spaces.
- A child space can have different public position disclosure from its
  umbrella when there is a meaningful local difference.
- Hidden or moderation-only child records must not appear on public umbrella
  pages.
- Location privacy is enforced per space.

Public wording should not imply endorsement, legal control, or verified
affiliation beyond what curators have reviewed.

## Data Model Implications

Product-level concepts suggest adding a parent-child relationship rather than
replacing existing organization profiles.

Likely model:

- add an umbrella-capable organization record type, or add an umbrella table
- relate child organization records to one umbrella
- keep child spaces as existing organization/profile records
- add aliases/acronyms for umbrella search matching
- add curated relationship metadata such as relationship label and sort order

Open implementation decision:

- whether umbrellas live in the existing `organizations` table with a new
  entity type, or in a separate `organization_umbrellas` table

The product preference is that public behavior remains simple:

- visitors see umbrella pages and space pages
- representatives own space pages
- curators control relationships

## MVP Scope

MVP should include:

- curator-created umbrella records
- curator linking and unlinking of existing spaces
- search match on umbrella name and aliases
- grouped discovery result for umbrella matches
- umbrella profile listing public child spaces
- child profile showing umbrella context
- per-space ownership unchanged
- per-space location privacy unchanged

MVP should exclude:

- representative-managed umbrella ownership
- contributor-created umbrellas without curator review
- automatic organization clustering
- automatic affiliation inference from names or websites
- public claims that every child space has verified legal affiliation unless
  curators explicitly confirm it

## Success Criteria

This feature is successful when:

- searching "Refood" shows Refood as a recognizable umbrella and exposes local
  spaces
- searching "CNE" or "AEP" helps visitors compare local scout groups without
  losing the wider scout organization context
- searching by city or neighborhood still surfaces specific local spaces
- opening a local space profile gives local ownership and practical details
- curators can correct grouping mistakes without developer intervention
- location privacy and moderation-only data remain protected

## Open Product Questions

1. Should umbrella profiles be public pages from day one, or should MVP only
   show grouped discovery cards that link directly to child spaces?
2. Should a child space be allowed to belong to more than one umbrella, for
   example a local association that participates in a network and is also part
   of a parent organization?
3. For scouts, should CNE and AEP be modeled as separate umbrellas only, or do
   we also need a broader "Scouts" discovery grouping that is not itself an
   organization?
4. What public wording should Kintrae use for the relationship: "part of",
   "member of", "network", "local space of", or curator-selected labels?
5. Should saving an umbrella save all child spaces, save only the umbrella
   overview, or be disabled until umbrella pages have independent value?
6. What evidence should curators require before linking a space to an umbrella:
   official website, public social profile, submitted proof, or curator
   knowledge?
7. Should umbrella contact details appear on child profiles, or only on the
   umbrella page to avoid sending visitors to the wrong channel?
8. How should duplicate cases be handled where one current organization record
   represents a whole umbrella and another represents one local space?
9. Should local spaces inherit umbrella logo/media when they lack their own,
   or should missing local media use the normal Kintrae fallback treatment?
