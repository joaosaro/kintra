# Kintra Product Specification

## Status

- Stage: Proof of concept
- Initial market: Lisbon, Portugal
- Product surface: Responsive web application
- Last updated: June 10, 2026

Technical architecture and implementation details are documented separately in
[Kintra Technical Specification](../tech-specs/kintra-technical-spec.md).

## Product Summary

Kintra is a map-first platform for discovering local associations,
cooperatives, collectives, cultural spaces, and community initiatives.

The product helps people understand the social fabric around them and find
practical ways to participate. It should feel like exploring a neighborhood,
not searching a conventional business directory.

## Problem

Local community organizations are often difficult to discover. Their
information is fragmented across social networks, outdated websites, private
groups, and word of mouth. General-purpose maps do not adequately represent
their purpose, community role, verification state, or ways to participate.

People need a trusted, approachable way to answer:

- What community initiatives exist near me?
- What does each organization do?
- Is its information current and reliable?
- How can I visit, participate, volunteer, donate, or become a member?

Organizations also need a way to be represented accurately without turning
Kintra into an advertising platform.

## Product Goals

1. Make local community initiatives visible through spatial discovery.
2. Help users move from discovery to meaningful participation.
3. Present trustworthy, curated information with clear verification signals.
4. Support exact, approximate, and neighborhood-only locations.
5. Build a reusable city model that can expand beyond Lisbon.
6. Allow community contributions while retaining editorial quality.

## Non-Goals

The initial product is not intended to be:

- A generic business directory
- A social feed
- An event ticketing platform
- A review or rating platform
- A real-time messaging product
- A full organization management suite
- A citywide navigation replacement

## Target Users

### Local Explorer

A resident who wants to understand nearby community activity, discover places,
and find ways to participate.

### New Resident

Someone unfamiliar with the city who wants trusted entry points into local
culture, mutual aid, civic life, and neighborhood communities.

### Community Organization

An association, cooperative, collective, or informal initiative that needs an
accurate public presence and a way to propose updates.

### Curator or Moderator

A Kintra staff member or trusted contributor who verifies sources, reviews
submissions, maintains quality, and handles sensitive location information.

## Core Experience

### Map Discovery

The home page centers the map as the primary navigation surface.

Users should be able to:

- Select a city
- Search organizations, initiatives, and neighborhoods
- Filter by category or organization type
- Explore markers and clusters
- Browse a synchronized results list
- Open a preview before navigating to a full profile
- Understand category differences through restrained visual markers

The map should remain visually dominant. Search, filters, and result lists
support spatial exploration rather than replacing it.

```mermaid
flowchart LR
    A[User arrives] --> B[Map centered on city]
    B --> C{Explore}
    C -->|search text| D[Filtered markers + list]
    C -->|pick category| D
    C -->|pan or zoom| E[Viewport query]
    E --> D
    D --> F[Click marker or result row]
    F --> G[Preview panel]
    G --> H[Full organization profile]
    H -->|back to map| B
```

### Organization Profile

Each public organization profile should communicate:

- Name and alternate name
- Short and full description
- Organization type and categories
- Activity and verification status
- Neighborhood and location
- Contact and external links
- Accessibility information
- Activities or upcoming opportunities
- Ways to participate or provide support
- Public position status and stated public position text, when available
- Related nearby organizations
- Last verified date when available

When `public_position_status` is `has_stated_public_position` and
`public_position_text` is present, the profile should display a "Stated public
position" section. When status is `unknown` or `no_stated_public_position`, the
section may be hidden or omitted unless transparency copy is editorially
desired.

Profiles should provide clear paths back to the map and nearby discovery.

### Community Contributions

Authenticated users should eventually be able to:

- Suggest a new organization
- Suggest a new city presence for an existing organization
- Propose corrections to organization information
- Propose location or participation updates
- Include a source URL and an explanatory note
- Track whether a submission is a draft, pending, approved, or rejected

Submissions must not publish directly. They enter a moderation workflow.

```mermaid
stateDiagram-v2
    [*] --> draft : user creates submission
    draft --> pending_review : user submits
    pending_review --> approved : curator approves
    pending_review --> rejected : curator rejects
    pending_review --> draft : returned for revision
    approved --> [*] : changes published
    rejected --> draft : user revises and resubmits
    draft --> archived : abandoned
    pending_review --> archived : curator archives
```

### Moderation

Staff should eventually be able to:

- Review structured proposed changes
- Compare submissions with current published data
- Check supporting sources
- Approve, reject, or archive submissions
- Leave submitter-visible and internal notes
- Record who made each moderation decision
- Retain an audit trail of significant changes

```mermaid
flowchart TD
    S[Submission arrives\npending_review] --> R[Curator opens review]
    R --> C[Compare proposed vs current data]
    C --> V[Check source URL]
    V --> D{Decision}
    D -->|approve| AP[Apply changes to published record]
    D -->|reject| RJ[Record rejection + note to submitter]
    D -->|return to draft| RT[Send back with revision note]
    D -->|archive| AR[Archive without notifying submitter]
    AP --> AL[Append audit log entry]
    RJ --> AL
    RT --> AL
    AR --> AL
```

## Product Areas

- Authentication and account management
- Saved organizations
- Organization submission and correction forms
- Submission status
- Staff moderation
- City and neighborhood management

## Product Taxonomy

Kintra recognizes the following initial organization types:

- Association
- Informal collective
- Cooperative
- Cultural space
- Grassroots initiative
- Community space
- Other

Locations can be presented at different precision levels:

- Exact
- Approximate
- Neighborhood only

This distinction is required for organizations whose safety or operating model
makes a public exact address inappropriate.

### Public Position Status

Kintra may list organizations that express civic, ideological, advocacy,
rights-based, or political positions connected to their work. Kintra does not
list political parties, electoral campaign structures, candidate platforms, or
primarily electoral-party actors.

The public position status records whether Kintra has assessed and listed a
stated public position for an organization. Kintra does not describe
organizations as "apolitical", "neutral", or "non-political".

```ts
public_position_status:
  | "unknown"
  | "no_stated_public_position"
  | "has_stated_public_position"

public_position_text: string | null
```

**`unknown`** — Kintra has not yet assessed whether the organization has a
stated public civic or political position.

**`no_stated_public_position`** — Kintra has not found an explicit public
civic, ideological, advocacy, rights-based, or political position to list for
the organization.

**`has_stated_public_position`** — The organization publicly expresses a civic,
ideological, advocacy, rights-based, or political position connected to its
mission or work.

#### Product Guidance

- `unknown` should be the default state for imported or incomplete records.
- `unknown` should not be used as a public discovery filter.
- The public profile may hide the public position section when status is
  `unknown`.
- The public profile may hide the section when status is
  `no_stated_public_position`, unless transparency copy is editorially desired.
- When status is `has_stated_public_position` and `public_position_text` is
  available, the profile should show a "Stated public position" section.
- `public_position_text` should summarize the organization's stated position in
  neutral editorial language, based on public sources or organization-provided
  text.
- `public_position_text` should not assign left/right labels, partisan labels,
  or ideological labels unless the organization explicitly uses those terms
  itself.

## Trust and Safety

- Do not expose private or sensitive locations.
- Show location precision according to the organization's visibility setting.
- Do not imply that community-submitted information has been independently
  verified.
- Display verification and recency information in understandable language.
- Require evidence or source context for material updates.
- Keep internal moderation notes private.
- Preserve an audit trail for editorial and moderation actions.
- Avoid public ratings, popularity rankings, or engagement mechanics that
  disadvantage smaller organizations.

### Public Position Trust and Safety

- Do not infer a public position from vague signals, visual identity, social
  media follows, event attendance, or personal affiliations of members.
- Do not set `has_stated_public_position` unless there is explicit public
  evidence or organization-provided text.
- Distinguish civic or political positions from party-political eligibility.
  An organization expressing advocacy views connected to its work is not
  disqualified by that fact alone.
- Political parties, electoral campaign structures, candidate platforms, and
  primarily electoral-party actors remain out of scope regardless of any
  civic position they may also express.
- Community organizations remain eligible when they express civic, ideological,
  advocacy, rights-based, or political views connected to their work.
- Internal moderation notes about political sensitivity should remain private
  and must not be surfaced on public profiles.

## Content and Localization

The data model supports primary and alternate versions of key organization,
location, neighborhood, and accessibility text.

The initial POC uses English UI copy and Lisbon data. A production decision is
still required for:

- Primary locale for Lisbon
- Portuguese and English translation responsibility
- Fallback behavior when alternate content is unavailable
- Whether organization-provided text is translated editorially

## Design Principles

1. **Map first:** Spatial discovery is the emotional and functional center.
2. **Typography first:** Use hierarchy, rhythm, and whitespace before adding
   containers or decoration.
3. **Calm interface:** Avoid heavy cards, persistent borders, and visual noise.
4. **Human scale:** Present information as curated local knowledge rather than
   database records.
5. **Progressive disclosure:** Show enough context to choose, then reveal detail.
6. **Mobile native:** Use full-screen maps, contextual overlays, and bottom
   sheets on small screens.
7. **Accessible restraint:** Muted colors must retain sufficient contrast and
   must not be the only way categories or states are communicated.

## MVP Scope

The first usable release should include:

1. One supported city: Lisbon
2. Published organizations, categories, neighborhoods, and locations
3. Interactive map and synchronized result list
4. Search and category filtering
5. Public organization profiles
6. Verification, activity, and location visibility states
7. Responsive desktop and mobile exploration
8. Basic staff-controlled content publishing

Community submissions, saved organizations, and organization self-service can
follow after the curated discovery experience is reliable.

## MVP Success Criteria

- Users can discover relevant organizations by moving around the map.
- Search and category filters produce understandable, synchronized results.
- Every published marker resolves to a useful organization profile.
- Sensitive locations never expose more precision than their visibility setting.
- Staff can add and maintain published organization data without code changes.
- The primary discovery and profile flows work on desktop and mobile.
- Core pages are server-rendered and have meaningful metadata.

## Open Product Decisions

- What are the final top-level categories and organization types?
- Who is allowed to submit or edit organization information?
- What evidence is required for each verification level?
- How often should active organizations be reverified?
- Should events be first-class records or descriptive profile content?
- What constitutes a saved item, and does saving require an account?
- Which organization data can organization representatives manage directly?
- How should Portuguese and English content be authored and reviewed?
- What analytics are acceptable for a privacy-conscious civic product?
- Should `public_position_status` be visible on public profiles when status is
  `no_stated_public_position`, or should the section be hidden entirely?
- What source evidence is required before setting `has_stated_public_position`?
  Should a source URL be required, or is curator judgment sufficient?
- Who is allowed to edit or approve `public_position_text`? Should it require
  a second curator review before publishing?
- Should an organization flagged for political sensitivity require an additional
  moderation step before approval?
