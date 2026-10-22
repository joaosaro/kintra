# Kintrae Overview

## Status

- Stage: MVP / implemented product snapshot
- Markets: Lisbon Metropolitan Area (primary) and Coimbra, Portugal
- Product surface: Responsive bilingual web application
- Supported UI languages: Portuguese and English
- Last updated: October 22, 2026

## Product Summary

Kintrae is a map-first platform for discovering local communities:
associations, cooperatives, collectives, and other groups, with or without a
fixed space.

The current product helps people explore community life across the Lisbon
Metropolitan Area, inspect organization profiles, save organizations, start or
join new community ideas, and contribute new or corrected entries through a
moderated workflow. This spec also defines a planned member-affiliation layer
for expressing private personal relationships with organizations.

The product is intentionally not a neutral database dump. Kintrae presents
community organizations through curated public records, clear participation
signals, bilingual access, and safety rules for sensitive location and
editorial information.

## Problem

Local community organizations are hard to discover and understand. Information
is often spread across social networks, word of mouth, private groups, and
outdated websites. Standard maps and directories do not explain what these
organizations do, how open they are to participation, or how trustworthy their
public information is.

Kintrae addresses this through spatial discovery, curated profiles, moderated
contributions, and location-privacy controls.

## Product Outcomes

Kintrae should help people:

- Discover relevant community organizations in the Lisbon metropolitan area
  and Coimbra by place,
  category, and context.
- Understand whether an organization is relevant, trustworthy, and open to
  participation.
- Keep track of organizations they may want to revisit.
- Start or join structured community ideas with others nearby.
- Express personal relationships with organizations privately or, in future
  public profile surfaces, selectively.
- Improve the directory by contributing missing or corrected information.
- Trust that public records are reviewed before publication.
- Use the product in Portuguese or English without losing context.

## Current Non-Goals

Kintrae is not currently intended to be:

- A generic business directory
- A social network or feed
- A public review or rating platform
- A messaging product
- An event ticketing product
- A full organization management suite
- A self-serve publishing platform
- A mature multi-city operations product

## Client Model

Kintrae has separate client experiences with different permissions and product
outcomes.

### Public Visitor

A public visitor can browse localized public routes, use the map and result
list, search or filter approved organizations, open organization profiles, share
profiles, and read editorial context. They can discover and understand Kintrae
content without signing in, but saving, contributing, claiming, and management
actions move them into authentication.

### Signed-In Member

A signed-in member has the public visitor experience plus personal account
state. They can save and unsave organizations, revisit saved organizations, see
their profile page, start or join community ideas, mark personal relationships
with organizations, and use safe redirects back to the route that originally
needed authentication.

Member-declared affiliations are personal identity data, not verification,
ownership, ranking, or public popularity signals. The default visibility for a
member affiliation is visible to signed-in members on the organization page,
with private visibility available before and after saving. Anonymous public
visitors do not see affiliation visibility.

Community Ideas are also member-controlled participation data. They should help
people coordinate around practical local ideas without becoming public
popularity rankings, unrestricted feeds, or organization records before
moderation.

### Contributor

A contributor is a signed-in member who proposes new organizations or corrected
records. They provide structured organization details, evidence, contact
information, location visibility, and limited media. Their work enters
moderation instead of becoming public immediately.

### Organization Representative

An organization representative is a signed-in member who asks to manage an
existing public profile. They submit a claim with relationship and verification
details, wait for curator review, and can manage approved organizations once a
claim is accepted.

### Curator

A curator reviews pending organization submissions and ownership claims. They
can edit public-facing records, manage sensitive editorial fields, approve or
reject submissions, and decide whether an organization representative should
receive management access.

### Administrator

An administrator manages member and curator access. Their product surface is
permission management, not public content editing.

## Product Flow Map

```mermaid
flowchart LR
    visitor["Public visitor"]
    member["Signed-in member"]
    contributor["Contributor"]
    representative["Organization representative"]
    curator["Curator"]
    admin["Administrator"]

    localized["Bilingual public surface"]
    discovery["Map-first discovery"]
    filters["Search, filters, and map selection"]
    profile["Public organization profile"]
    editorial["About and FAQ editorial context"]

    auth["Google sign-in"]
    saved["Private saved organizations"]
    affiliations["Member affiliations"]
    account["Profile and account area"]

    submissionForm["Contribution form"]
    pendingSubmission["Pending submission"]
    submissionDetail["Contributor submission detail"]

    claimForm["Organization claim"]
    pendingClaim["Pending ownership claim"]
    managedProfile["Managed organization profile"]

    reviewQueue["Curator submission review"]
    curatorEdit["Curator editing and media review"]
    approvedRecord["Approved public record"]
    rejectedRecord["Rejected or unpublished record"]

    claimReview["Curator ownership review"]
    claimApproved["Approved ownership"]
    claimRejected["Rejected or needs information"]

    adminUsers["User administration"]
    roleChanges["Member and curator role changes"]

    visitor --> localized
    localized --> discovery
    localized --> editorial
    discovery --> filters
    filters --> profile
    profile --> discovery

    localized -->|"contribute"| auth
    profile -->|"save, affiliate, or claim"| auth
    visitor -->|"restricted action"| auth
    auth --> member

    member --> saved
    member --> affiliations
    member --> account
    member --> contributor
    member --> representative
    saved --> profile
    affiliations --> account

    contributor --> submissionForm
    submissionForm --> pendingSubmission
    pendingSubmission --> submissionDetail
    submissionDetail -->|"edit or delete while pending"| submissionForm
    pendingSubmission --> reviewQueue

    representative --> claimForm
    claimForm --> pendingClaim
    pendingClaim --> claimReview

    curator --> reviewQueue
    reviewQueue --> curatorEdit
    curatorEdit -->|"approve"| approvedRecord
    curatorEdit -->|"reject"| rejectedRecord
    approvedRecord --> discovery
    approvedRecord --> profile

    curator --> claimReview
    claimReview -->|"approve"| claimApproved
    claimReview -->|"reject or needs information"| claimRejected
    claimApproved --> managedProfile
    managedProfile --> profile

    admin --> adminUsers
    adminUsers --> roleChanges
    roleChanges --> member
    roleChanges --> curator

    classDef public fill:#eaf4e8,stroke:#5b8a57,color:#172017
    classDef auth fill:#edf2ff,stroke:#6574a6,color:#111827
    classDef moderation fill:#fff2df,stroke:#b7791f,color:#1f2937
    classDef outcome fill:#f5f5f5,stroke:#8a8a8a,color:#111827
    classDef admin fill:#f7e8ef,stroke:#9b4d6b,color:#111827

    class visitor,localized,discovery,filters,profile,editorial public
    class auth,member,saved,affiliations,account,contributor,representative auth
    class submissionForm,pendingSubmission,submissionDetail,claimForm,pendingClaim,reviewQueue,curatorEdit,claimReview moderation
    class approvedRecord,rejectedRecord,claimApproved,claimRejected,managedProfile outcome
    class admin,adminUsers,roleChanges admin
```

This map shows the product-level movement between public discovery,
authentication, contribution, moderation, ownership, and administration. The
important product boundary is that saved organizations remain private utility,
member affiliations can be made private by the member, community contributions
reach public discovery only after submission review, and representative
management begins only after ownership review.

## Core Journeys

1. A public visitor discovers organizations in Lisbon, opens a profile, and
   understands what the organization does and how to engage.
2. A signed-in member saves organizations they want to revisit and manages that
   private saved list.
3. A signed-in member marks personal relationships with organizations, with
   private visibility by default and explicit control over any future public
   display.
4. A contributor proposes a missing or corrected organization record and waits
   for editorial review.
5. An organization representative claims an existing profile and, after review,
   helps keep that profile accurate.
6. A curator turns community input into trustworthy public records through
   review, editing, and approval.
7. An administrator manages operational access for members and curators.

## Product Boundaries

- Community submissions are welcome, but public publication remains moderated.
- Representative management requires a reviewed ownership claim.
- Public records must respect location visibility and curator-only safety
  fields.
- Saved organizations are private utility, not public popularity signals.
- Member affiliations can be visible to signed-in members on organization pages
  by default, but must not become public organization member lists in the MVP.
- Kintrae remains Lisbon metropolitan area-first. Coimbra is the second
  supported region; further regions need real content and operating support
  before they are added.

## Current Constraints and Gaps

The following remain outside the current product scope:

- Unreviewed self-service organization management for representatives
- Submitter-facing draft lifecycle in the current route flow
- Return-for-revision moderation state in current review routes
- Public verification history UX on profiles
- Real-time messaging or notifications
- Events as first-class records outside profile content blocks
- Public organization-page member lists
- Public affiliation aggregates without privacy thresholds and safety review
- Multiple auth providers
- Mature multi-city operations
