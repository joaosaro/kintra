# Member Affiliations

## Purpose

Member affiliations let signed-in users express a personal relationship with an
organization, such as being a member, volunteer, supporter, or interested
participant.

This feature creates a lightweight belonging loop without turning Kintrae into a
social network. It should help people remember and present the organizations
they are connected to while preserving privacy for sensitive civic, religious,
political, migrant, and support contexts.

## Relationship Types

Kintrae should support a small set of user-facing relationship labels:

- **Member**: the user currently belongs to the organization.
- **Supporter**: the user supports the organization but may not formally belong.
- **Interested**: the user wants to follow or revisit the organization.

These labels are self-declared member profile information. They are not proof of
formal membership, authorization, employment, or representative status.

## Signed-In Member Journey

A signed-in member can mark an organization with one relationship label from the
organization profile. The profile should make the action feel different from
saving:

- **Save** means "I want to revisit this."
- **I'm a member / volunteer / supporter** means "this is part of my community
  identity."

After selecting a relationship, the connection appears on the organization
page. Anonymous visitors see only how many people are connected; signed-in
visitors see the member list and relationship counts.

Members can change the relationship type or remove the affiliation at any time.

## Organization Profile Journey

Organization profiles should prioritize practical engagement before social
identity. The top profile action area should help a visitor answer:

- How do I contact this organization?
- How do I join, volunteer, or participate?
- Do I want to save this for later?
- Am I already connected to this organization?

For signed-in members, a profile may show a secondary personal action such as
"I'm connected here" or "Add to my profile." The action should open relationship
choices and explain that the connection appears on the organization page.

Public visitors see the connection total and a sign-in link, never who is
connected. Signed-in visitors see the same total and the full list.

All signed-in visitors see the full list of connections for spaces and initiatives,
including every representative. No existing connection, representation, or
curator role is required. A person who is both representative and affiliate
appears once, under Verified representative. Pending and rejected ownership claims are excluded.

The list groups people by how they are connected, in the same order as member
profiles: Verified representative, Members, Supporters, Interested. Each group
heading shows its count, so the counts add up to the total; empty groups are
hidden. Interested is the weakest tie, so three or more interested people fold
behind a short preview (avatars and the first two names) that expands to the
full list.

## Display Rules

All affiliation records are visible to authenticated visitors, including legacy
rows whose stored visibility is `private`. There is no private connection setting
in this flow. The composer explains that names, photos, and connections are
visible to anyone signed in to Kintrae; members may remove their connection.

Signed-out visitors see the real total of people connected, a line saying
names and pictures are visible after sign-in, and a sign-in link. Up to four
blank blurred shapes stand beside the total, one per person; they are
decorative, carry no initials or roles, and are hidden from assistive
technology. When nobody is connected, signed-out visitors see no people
section at all, the same as signed-in visitors and the discovery list. The
total is the aggregate the discovery list already shows every visitor. Real
names, avatar URLs, user IDs, and relationship records are absent from
anonymous HTML and loader data.

## Member Profile Journey

Signed-in visitors can open a member profile at `/:language/members/:id` by
selecting a connected person on a space or initiative page. The profile mirrors
the About team card: picture (or initials), display name, and the member's
Kintrae connections grouped by Representative, Member, Supporter, and
Interested, each linking to the organization page.

- Only signed-in visitors can open a member profile. Signed-out visitors are
  sent to sign in and returned to the profile.
- A profile exists only for people connected to at least one approved
  organization (an affiliation or an approved ownership). Other accounts return
  not found, so the page never widens the audience beyond organization pages.
- The connection list follows the organization-page audience rule: every
  affiliation is listed, including legacy `private` rows.
- The page states that member, supporter, and interested connections are
  self-declared, while representatives are verified. It never implies official
  representation from an affiliation.
- When members view their own profile, it says this is what signed-in people
  see and links to edit their name and photo.
- Member profiles are `noindex` and are not in the sitemap.

## Representative and Ownership Boundary

Member affiliations are separate from ownership claims.

A user who marks "I am a member" does not gain management access, curator trust,
or representative status. Organization management still requires the existing
claim workflow and curator approval.

Profiles should continue to distinguish:

- **Self-declared affiliation**: personal member identity.
- **Verified representative**: approved ownership claim with management access.
- **Curator-managed profile**: Kintrae maintains the public record.

## Privacy and Safety Rules

Affiliations can expose sensitive personal information. The product must treat
them as member-controlled data.

Required rules:

- Show new affiliations on the organization page by default.
- Let members remove affiliations without curator approval.
- Show affiliation records on organization pages to signed-in visitors;
  anonymous visitors see the total only.
- Affiliation counts may raise an entry's discovery listing order, capped so
  they never outweigh ownership, how to join, or recency (see `discovery.md`).
- Let signed-in visitors see the member list.
- Apply the same authenticated audience rule across spaces and initiatives.

## MVP Scope

The first implementation should include:

- signed-in member can add one relationship label to an organization
- relationship is visible on the organization page
- signed-in member can edit or remove the relationship
- organization profile shows the member's own current relationship state
- organization profiles show connection totals and connected member names to
  signed-in visitors
- member account/profile area lists the member's own affiliations
- anonymous visitors see the connection total on organization profiles, not
  who is connected
- no notifications, invitations, endorsements, or comments

## Future Scope

Future iterations may add:

- organization-page aggregate signals with privacy thresholds
- richer relationship metadata such as start date or role notes
- organization representative confirmation of members or volunteers
- invitation or onboarding flows run by verified representatives
- privacy review tools for curators

## Product Boundaries

- Affiliation is not verification.
- Affiliation is not ownership.
- Affiliation is not a public popularity signal.
- Anonymous visitors never receive member details on any public surface; only
  the total is public.
- Kintrae should support belonging while making community connections visible.
