# Profiles

## Purpose

Organization profiles turn discovery into understanding. They explain what an
organization is, where it is, and how a person might engage with it.

A profile should feel like a curated public record, not a raw database row. It
should help visitors judge relevance, trust, location context, and practical
next steps.

## Public Visitor Journey

A visitor usually reaches a profile from discovery. The profile should quickly
answer what the organization is, where it operates, and how someone might
engage. It combines editorial description, taxonomy labels, neighborhood and
city, contact options, activity information, support options, selected media,
and related organizations.

A visitor can return to discovery, use in-page section navigation, and share the
profile through the sharing method available on their device. If they try to
save the profile, they are asked to sign in and then returned safely to the
requested route.

## Signed-In Member Journey

Members start with the name and picture from the account they signed in with.
From their account profile they can change their display name, upload their own
picture or remove it, and later switch back to their sign-in account details.
This name and picture are what other signed-in people see next to connections
and in the site header.

Signed-in members see a small tip once per browser, hanging from their picture
in the header (or from the Menu button on small screens). It shows the name and
picture they appear with, links to edit them, and says how to find Your profile
later. Closing the tip, following its link, or opening profile settings hides it
for good in that browser. Existing members see it too, so they also learn they
can change these details.

Members can download a machine-readable JSON copy of account-linked records and
can permanently delete an ordinary member account after explicit confirmation.
Published directory facts may remain after the account link and submitted media
are removed. Privileged accounts and accounts tied to immutable audit evidence
must use the assisted data-rights workflow.

A signed-in member can save or unsave the organization from the profile and see
that saved state reflected across profile and discovery UI. Saving is personal
bookmarking only; it does not create public signals, collections, rankings, or
recommendations.

A signed-in member can also mark a personal relationship with the organization,
such as member, supporter, or interested. This is
separate from saving. Every signed-in visitor can see all connections, including
approved owners, on space and initiative pages, even without a connection to that
organization. Members can edit or remove their own affiliation. Signed-out
visitors see how many people are connected, with a sign-in link, and nothing
when nobody is; their page data contains no connected identities.

The profile should make the difference clear:

- Save means the user wants to revisit the organization.
- A member affiliation means the user is declaring a personal connection.
- A claim means the user is asking to manage the public profile as a verified
  representative.

## Organization Representative Journey

If a profile is managed by Kintrae, a signed-in organization representative can
start a claim from the profile. If a profile already has a verified owner,
another signed-in representative can challenge that ownership from the same
claim flow. The claim asks for relationship, organization email, role title when
available, and verification notes. Once a curator accepts the claim, the
representative can manage the organization from their profile area and the
profile shows representative-managed status. A community can have several
representatives with the same rights. Any of them can edit the profile and ask
for removal, and all of them see removal requests. Only the first needs a
curator; any representative can then add others by account email. See
[Community Representatives](./community-representatives.md).

The account profile lists the approved spaces and initiatives the signed-in
member manages, with links to view and edit them. The dedicated My organizations
page also shows their ownership claims. These lists are personal, even for
curators and administrators.

From My organizations, a representative can stop managing an organization. Other
representatives keep their access. When the last one leaves, it returns to
Kintrae management without changing the public record. An owner can also
ask for the organization to be removed by giving a reason. Removal is never
immediate: a curator reviews the request, and only an approved request deletes
the organization. The owner sees each request's status and any curator note.

### Profile Completion

Owners see a checklist with a percentage so it is clear what matters. How to
join, description, and entrance criteria are the key items and weigh the most.

| Item                             | Weight |
| -------------------------------- | ------ |
| How to join (key)                | 25     |
| Description (key)                | 20     |
| Entrance criteria (key)          | 15     |
| Logo                             | 10     |
| Contact email or website         | 10     |
| City                             | 5      |
| Photos (at least 2)              | 5      |
| Political alignment disclosure   | 5      |
| Religious affiliation disclosure | 5      |

- The percentage is the done weight over the total weight of the items shown.
- The logo item is left out, and the percentage rescaled, when the person
  cannot upload a logo.
- The two disclosure items appear only to people who can edit them (owners and
  curators).
- On the organization edit page the checklist is a compact bar pinned to the
  bottom of the screen. It shows the percentage and next step, and expands to the
  full checklist with links to each field. It updates live as the form changes.
- The bar is hidden when the profile is already at 100% when the edit page
  opens. It stays visible for someone who reaches 100% while editing, and
  reappears if a field is cleared and the score drops below 100%.
- The add-community form has no completion checklist. It shows a short read-only
  eligibility guide (see contributions spec) and highlights the description and
  entrance criteria with an "Important" tag, without making them required.
- Each organization in My organizations and the account profile shows a compact
  progress bar and its next step.
- The account button shows a count of owned organizations whose key items are
  not both done. The count clears once the description and how to join are
  filled in, not only at 100%.
- Scoring is a pure function in `app/lib/organizations/profile-completion.ts`.
  It is separate from the discovery listing score.

## Curator Journey

Curators see edit entry points for public organizations. They can update
profile content, media, location details, slug, public position disclosure, and
other curator-managed fields. Curator tools must stay out of the public visitor
and ordinary contributor surfaces.

## Visual Reference

![Public organization profile with logo, fallback media, save/share actions, and practical information](./assets/profile-public-fallback-media.png)

The public profile should give visitors enough context to understand the
organization without needing to inspect an internal record. The top area
combines identity, location, save/share actions, optional personal
affiliation state for signed-in members, category context, media or fallback
media, practical information, and navigation to profile sections. Ownership and
management information belongs in the sidebar, without a duplicate chip beside
the profile title.

## Engagement Actions

Organization profiles are the main product surface for turning discovery into
participation. The top profile action area should prioritize practical next
steps:

- save for later
- share the profile
- contact the organization
- open the website or social profile when available
- get directions or understand location visibility when relevant
- mark a personal member affiliation when signed in
- suggest an update when information is missing or stale
- claim the profile when acting as an organization representative, or challenge
  existing ownership when the verified owner looks wrong

The "How to join" section should be visible when joining, volunteering,
membership, participation, or support information exists. If the information is
missing, the profile may invite a signed-in contributor to suggest an update
instead of presenting a dead end.

## Media Behavior

Profile media supports recognition, trust, and public presentation. Profiles
may show an organization logo and selected photos when available. Missing media
should fall back to a coherent visual treatment so the profile still feels
complete and credible.

Media becomes part of the public profile through approved submissions or curator
edits. Public visitors can see approved media, but media management remains part
of the editorial workflow unless representative media controls are explicitly
added to the product.

## Political Alignment Disclosure Display

Profiles may show a political alignment disclosure when a curator or the
verified organization owner has provided a classification and explanation. This
information is optional and not set by ordinary contributors.

## Religious Affiliation Disclosure Display

Profiles may show a religious affiliation disclosure when a curator or the
verified organization owner has provided a classification and explanation. This
information is optional and not set by ordinary contributors.

## Product Boundaries

- Profiles should answer "what is this?" and "how do I engage?" quickly.
- Save and share actions support lightweight participation without turning
  Kintrae into a social platform.
- Member affiliations support belonging but are not proof of membership or
  representative status.
- Organization pages show the full connection list to all signed-in users.
  Each connected person links to their member profile (see
  `member-affiliations.md`).
- Signed-out pages show the real connection total without identities, and no
  people section when nobody is connected.
- Representative-managed status should be visible when a profile has an
  approved organization owner.
- Curator-only controls and safety fields should not appear to public visitors
  or ordinary contributors.

## Email preferences

Members who represent a community see two switches in profile settings:
profile completion reminders (on by default) and invitations to share and be
featured (off by default). Service messages about submissions, claims and
corrections are not affected. Every change is recorded. Other members see no
switches.
