# Taxonomy and Safety

## Public Classification Journey

Visitors, members, and contributors encounter taxonomy as human-facing labels
for understanding what kind of organization they are looking at or submitting.
Curators use the same taxonomy to keep public records consistent across
discovery, profiles, and moderation.

Categories are managed by curators and admins in the app (Curator → Categories,
`/review/categories`), not in code. Each category has:

- a **key**, the stable id stored on organizations and community ideas
  (lowercase letters, numbers and hyphens, 2–40 characters). It cannot change
  after the category is created.
- a **Portuguese and an English name**, shown everywhere the category appears.
- an **icon and a colour**, chosen from preset sets defined in the app, so map
  pins, marks and illustrations stay readable and consistent.
- a **position**: the order curators set is the order people see in filters,
  forms and pickers. New categories go just before "Other".

Organizations have one primary category (which drives map pin colour and the
category mark) and may list extra categories or free-text tags. Community ideas
have one category.

Deleting a category always asks for a replacement. Every organization and
community idea that uses the deleted category moves to the replacement in one
step: as its primary category if that was the deleted one, or in its extra
categories (without duplicates). Deletion cannot be undone. Moved organizations
count as recently updated for the listing order.

"Other" is the fallback: if a stored key is ever unknown, it renders as "Other".
Keep an "Other" category; it is seeded with the key `other`.

## Organization Legal Form

Legal forms describe how the organization is constituted. They appear in
discovery/profile context and in contribution or curation workflows:

- Association
- Cooperative
- Informal

## Organization Type

Entity type separates communities centered on a permanent venue from
communities that are not tied to one venue (projects, networks, recurring
groups that meet in different places).

Public copy uses **community** as the only noun and shows the type as an
attribute of the community. The internal values stay `space` and `initiative`.

| Internal value | EN label       | PT label           |
| -------------- | -------------- | ------------------ |
| `space`        | Has a space    | Com espaço próprio |
| `initiative`   | No fixed space | Sem espaço fixo    |

Avoid "spaces and initiatives" or "communities and initiatives" in public copy;
say "communities".

## Location Taxonomy

Kintrae uses a three-level public location taxonomy for discovery:

1. Region
2. City or municipality
3. Neighborhood

The supported regions and their cities or municipalities are defined in
`app/lib/organizations/cities.ts`.

The primary region is `Área Metropolitana de Lisboa` / `Lisbon Metropolitan
Area`. It contains the supported metropolitan cities and municipalities:

- Alcochete
- Almada
- Amadora
- Barreiro
- Cascais
- Lisboa
- Loures
- Mafra
- Moita
- Montijo
- Odivelas
- Oeiras
- Palmela
- Seixal
- Sesimbra
- Setúbal
- Sintra
- Vila Franca de Xira

The second region is `Coimbra`. It currently contains a single municipality,
Coimbra, whose neighborhoods group the city's parishes into recognizable areas:

- Baixa / Centro Histórico
- Alta / Universidade
- Celas / Solum / Norton de Matos
- Olivais / Tovim / Portela
- Santa Clara / Margem Sul
- São Martinho / Ribeira de Frades
- Eiras / Pedrulha / São Paulo de Frades
- Taveiro / Cernache / Sudoeste
- Ceira
- Mondego Este
- Norte Rural de Coimbra

A test-only `Madeira` region (Ilhas Desertas) exists for trying location
scenarios. It is shown only in development or when `VITE_SHOW_TEST_LOCATIONS`
is `"true"`, and must never hold real organizations.

The existing neighborhood field remains the third public location level. In
Lisboa it can represent familiar city neighborhoods or grouped city areas.
Outside Lisboa, neighborhood values may represent grouped localities or parish
clusters when that creates a more useful discovery surface than very small
administrative units.

Grouping principles:

- Keep the hierarchy stable as region -> city or municipality -> neighborhood.
- Do not replace neighborhood fields with a generic area field.
- Prefer recognizable local labels over invented statistical names.
- Group very small localities where needed so filters contain enough
  organizations to be useful.
- Treat location taxonomy as discovery context, not as proof of exact address,
  service boundary, or location visibility.

## Location Visibility Journey

Contributors and curators choose how precise public location information should
be. Public visitors should only receive the level of precision allowed by this
setting:

- `exact`: a pin at the address
- `neighborhood`: the neighborhood's area and its pin, without the address
- `city`: the city's area and its pin, without the address

These control how much location precision can appear publicly. Neighborhood
and city entries appear on maps as a soft dot at their pin, or at the area's
center when they have no pin. Selecting one draws a filled circle around its
pin; without a pin, the area's shape, or a circle at the area's center when
Kintrae has no shape for it.
Contributors and curators can clear the pin to keep only the area. Shapes come from OpenStreetMap boundaries, built once into
`app/lib/organizations/location-area-shapes.json` by
`scripts/build-location-areas.ts`, and served to maps by `/api/location-areas`.

Each entry stores the area it is shown in (`location_area`). It is set on save
from, in order: the neighborhood picked from Kintrae's list, the neighborhood
containing the private pin, a neighborhood whose parish has the same name when
that is unambiguous, the city containing the pin, and the city. Profiles keep
the neighborhood text the organization entered.

## Political Alignment Disclosure

Kintrae includes a public position disclosure managed by curators and verified
organization owners. This describes
whether an organization has disclosed a political alignment, or whether public
behavior suggests a non-official tendency.

Meaning:

- `neutral`: the organization is neutral across major political alignments; this
  does not imply that it has no positions on political issues
- `unofficial_tendency`: the organization has no official political alignment,
  but observable public behavior suggests a possible tendency
- `official_alignment`: the organization has explicitly stated or acted on a
  political alignment, such as supporting or opposing a policy, party,
  candidate, movement, government action, or campaign

Product rules:

- Curators and the verified organization owner can set or change it.
- The classification is optional.
- Submission authors and other contributors do not set it.
- An owner's own disclosure counts as a primary source. Curators may still
  correct or remove it if it misrepresents the organization.
- Public profiles show the disclosure only when one has been provided and may
  include neutral explanatory text.
- Curators must use a primary source or two reliable public sources before
  publishing a sensitive public-position label.
- Curators must record the source, source date, reviewer, public wording, and
  next review date in moderation notes.
- Do not infer political alignment from the organization's audience, members,
  geography, funders, partners, or general civic activity alone.
- Disputed labels that may cause harm should be hidden or softened while the
  evidence is reviewed.

## Religious Affiliation Disclosure

Kintrae includes a religious affiliation disclosure managed by curators and
verified organization owners. This
describes whether an organization is non-religious, faith-based, or officially
affiliated with a religious tradition or institution.

Meaning:

- `non_religious`: the organization has no public religious affiliation
- `faith_based`: the organization is informed by a religious tradition or
  faith-based community, but no official affiliation has been verified
- `official_affiliation`: the organization has publicly stated or documented an
  official religious affiliation

Product rules:

- Curators and the verified organization owner can set or change it.
- The classification is optional.
- Submission authors and other contributors do not set it.
- An owner's own disclosure counts as a primary source. Curators may still
  correct or remove it if it misrepresents the organization.
- Public profiles show the disclosure only when one has been provided and may
  include neutral explanatory text.
- Curators must use a primary source or two reliable public sources before
  publishing a religious-affiliation label.
- Curators must record the source, source date, reviewer, public wording, and
  next review date in moderation notes.
- Do not infer religious affiliation from the organization's activities,
  members, audience, funders, or neighborhood alone.
- Disputed labels that may cause harm should be hidden or softened while the
  evidence is reviewed.

## Trust and Safety Rules

- Do not expose more location precision than the selected visibility level
- Do not allow community submissions to publish directly
- Keep curator-only fields and review controls out of the public submission
  surface
- Require sign-in before contribution or saving
- Keep role-restricted views behind member, curator, and admin checks
- Avoid public ratings, rankings, and popularity mechanics

### Location Privacy Rules

- `exact` is the default. Exact locations may include address and coordinates;
  until the address is pinned, the entry is shown by its neighborhood or city
  area
- `neighborhood` locations require a neighborhood and never expose the stored
  address; the public sees the neighborhood's area and the pin, when set
- `city` locations never expose the stored address; the public sees the
  city's area and the pin, when set
- Clearing the pin keeps a neighborhood or city entry at its area's center

### Public Position Safety Rules

- Do not infer a public position from weak or indirect signals
- Do not expose internal sensitivity judgments on public profiles
- Keep public position text in neutral editorial language
- Exclude political parties, electoral campaign structures, and candidate
  platforms from Kintrae's scope
- Prefer no public label over a label that is weakly sourced or not useful for
  discovery
- Provide a correction path through the About contact route or legal notice
  route
