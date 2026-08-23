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
- **Volunteer**: the user helps the organization through volunteer work.
- **Supporter**: the user supports the organization but may not formally belong.
- **Interested**: the user wants to follow or revisit the organization.
- **Former member**: the user previously belonged to the organization.

These labels are self-declared member profile information. They are not proof of
formal membership, authorization, employment, or representative status.

## Signed-In Member Journey

A signed-in member can mark an organization with one relationship label from the
organization profile. The profile should make the action feel different from
saving:

- **Save** means "I want to revisit this."
- **I'm a member / volunteer / supporter** means "this is part of my community
  identity."

After selecting a relationship, the member chooses its visibility:

- **Private**: visible only to the member.
- **Visible on my profile**: visible on the member's public profile if public
  profile pages are enabled.

The default visibility must be private. Kintrae should never make a user's
declared affiliation public by default.

Members can change the relationship type, change visibility, or remove the
affiliation at any time.

## Organization Profile Journey

Organization profiles should prioritize practical engagement before social
identity. The top profile action area should help a visitor answer:

- How do I contact this organization?
- How do I join, volunteer, or participate?
- Do I want to save this for later?
- Am I already connected to this organization?

For signed-in members, a profile may show a secondary personal action such as
"I'm connected here" or "Add to my profile." The action should open relationship
choices and visibility settings.

For public visitors, the profile may explain that members can save or mark a
relationship after sign-in. Public visitors should not see member names or
personal affiliation controls.

## Public Display Rules

The MVP should not show public member lists on organization pages.

Public organization pages may eventually show privacy-preserving aggregate
signals, such as "Kintrae members are connected here," only when the following
conditions are met:

- the aggregate cannot identify individual users
- the count is high enough to avoid exposing a small group
- the organization type is not sensitive by policy or curator override
- the signal does not imply endorsement, ranking, popularity, or verification

Until those conditions are specified and implemented, organization profiles
should not display affiliation counts or member lists.

## Member Profile Journey

If Kintrae supports public member profiles, affiliations can become part of a
member's public identity. The member profile should group public affiliations by
relationship type, for example:

- Member of
- Volunteers with
- Supports
- Interested in

The display should avoid implying official representation. A public member
profile may say "Member of Associação X" only as a user-declared relationship,
not as verified organizational data.

If public member profiles are not enabled, visible-on-profile settings should
remain unavailable or clearly disabled. Private affiliations can still support a
signed-in member's personal dashboard.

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

- Default all affiliations to private.
- Let members remove affiliations without curator approval.
- Do not expose private affiliations in public discovery, organization pages,
  public APIs, metadata, or search indexes.
- Do not show names of affiliated members on organization pages in the MVP.
- Do not use affiliation counts for public ranking or recommendation.
- Do not let organizations see private member affiliation lists unless a future
  representative-facing feature explicitly defines consent and access.
- Keep sensitive organization categories eligible for stricter visibility rules
  or curator-level aggregate suppression.

## MVP Scope

The first implementation should include:

- signed-in member can add one relationship label to an organization
- relationship defaults to private
- signed-in member can edit or remove the relationship
- organization profile shows the member's own current relationship state
- member account/profile area lists the member's own affiliations
- no public member lists on organization profiles
- no public aggregate counts on organization profiles
- no notifications, invitations, endorsements, or comments

## Future Scope

Future iterations may add:

- public member profile pages with opt-in affiliation display
- organization-page aggregate signals with privacy thresholds
- richer relationship metadata such as start date or role notes
- organization representative confirmation of members or volunteers
- invitation or onboarding flows run by verified representatives
- privacy review tools for curators

## Product Boundaries

- Affiliation is not verification.
- Affiliation is not ownership.
- Affiliation is not a public popularity signal.
- Private affiliations must remain private across all public surfaces.
- Kintrae should support belonging without exposing a person's civic graph by
  default.
