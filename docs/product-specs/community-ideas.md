# Community Ideas

## Purpose

Community Ideas let signed-in members start new local community ideas and let
other members join them before they become formal organizations, initiatives, or
directory records.

The product value is early participation with structure. Kintrae should help
people find others nearby who can attend, organize, volunteer, offer space, or
offer skills around a practical community idea.

## Product Boundary

Community Ideas are not the same as directory contributions.

- **Add a community** is for submitting an existing community, organization,
  space, or initiative for directory review.
- **Start a community idea** is for proposing something that does not yet have a
  stable public record.

Community Ideas are intentionally not a generic social feed. They are structured
around participation, location scope, safety, and moderation.

## Public Visitor Journey

A public visitor can browse approved community ideas as a card list scoped to a
place (region, city, or neighbourhood), search by title or place, filter by idea
type, category, or stage, sort by supporters or recent activity, and open idea
detail pages. Ideas have no map: they are placed only by city and neighbourhood,
so no exact location is shown. The chosen place is shared with Communities
discovery.

Public visitors can understand what an idea is, where it is intended to happen,
what help is needed, and how many members have joined. Joining and interaction
require sign-in.

## Signed-In Member Journey

A signed-in member can:

- Start a community idea.
- Confirm they are at least 18 before publishing public idea content or visible
  participation.
- Choose whether the idea is for a **space** or an **initiative**.
- Join an approved idea.
- Choose how they can participate: attend, organize, volunteer, offer space, or
  offer skills.
- Add an optional intro note.
- Keep joined participation private.
- Reply to ideas they joined.
- Track started and joined ideas from their profile.

Joined participation is private and visible only to the member. Names, intro
notes, relationship types, and participation counts are not published. Future
audience controls require versioned explicit consent and small-count safeguards.

Idea organizer visibility is not private. An idea can show organizer context to
joined members only or publicly, but the idea itself must keep a responsible
owner. Seeded or imported ideas without a human owner are owned by Kintrae.

## Organizer Journey

The member who starts an idea becomes its organizer. They can edit or delete
the idea and post organizer updates after it is approved.

Organizer updates are for practical progress, such as next steps, meeting
plans, open needs, or a launch decision. They are not intended to become an
unbounded discussion feed.

## Curator Journey

New community ideas are published immediately after a signed-in member submits
them. Curators can still approve or reject any older pending ideas.

Curators should reject ideas that are spammy, unsafe, discriminatory, outside
Kintrae's scope, or too vague to support useful participation.

Curators and administrators can edit any community idea regardless of its
owner or lifecycle status. This access supports moderation corrections and
maintenance of ideas that have already launched, closed, or been rejected.

## Status Lifecycle

```mermaid
stateDiagram-v2
    [*] --> open : member submits
    [*] --> pending_review : older pending idea
    pending_review --> open : curator approves
    pending_review --> rejected : curator rejects
    open --> paused : organizer pauses
    open --> launched : idea becomes active
    open --> closed : organizer closes
    paused --> open : organizer resumes
    launched --> [*]
    closed --> [*]
    rejected --> [*]
```

## Product Boundaries

- Ideas require sign-in to start or join.
- Ideas require an 18+ public-posting confirmation for creation, joining,
  organizer updates, and replies; Kintrae does not collect government ID for
  this check by default.
- Ideas use the same space versus initiative distinction as the public
  directory.
- Public publication does not require curator approval.
- Interaction is structured around participation and updates.
- Joined participation is private and excluded from public member counts.
- Ideas should not expose sensitive exact locations by default.
- Ideas should not rank by public popularity.
- Ideas should not replace organization profiles, submissions, or ownership
  claims.
