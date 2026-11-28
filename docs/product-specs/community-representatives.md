# Community Representatives

Status: proposed, not yet implemented. Written 2026-11-27.

Implementation plan:
[community-representatives-plan.md](../tech-specs/community-representatives-plan.md)

## Summary

A space or initiative can have several **representatives** (until now: one
owner). All representatives have the same rights. Any representative can invite
another person. Only a curator can remove someone else.

Today, one account manages a community. If that person leaves or stops
replying, the community depends on curators, and colleagues can only get access
by challenging ownership, which replaces the current owner.

## Goals

- A community team can share management of one profile.
- A verified representative can add colleagues without waiting for a curator.
- No representative can lock out another.
- Curators can see how each person got access and can undo it.

## Non-Goals

- Admin, editor or other roles with different rights.
- Representatives removing each other.
- Representatives for umbrella organizations (still curator-managed).
- One invitation covering several spaces. Access stays per space or initiative.
- A personal message in invitations.
- An in-app notification center.

## Terms

- **Representative**: a person with verified management access to a space or
  initiative. This is the only user-facing term (PT: "representante"). The
  interface does not say "owner" or "admin".
- **Invitation**: an offer of access sent to one email address.
- **Kintrae-managed**: a community with no representatives.

## Who Can Do What

| Action                             | Representative       | Curator or admin         |
| ---------------------------------- | -------------------- | ------------------------ |
| Edit profile, logo and photos      | Yes                  | Yes                      |
| Edit political and religious notes | Yes                  | Yes                      |
| See representatives                | Yes, names           | Yes, names and history   |
| See pending invitations            | Yes                  | Yes                      |
| Invite a representative            | Yes                  | No, they assign directly |
| Cancel a pending invitation        | Any in the community | Any                      |
| Stop managing                      | Own access only      | Not applicable           |
| Add without invitation             | No                   | Yes, by exact email      |
| Remove another representative      | No                   | Yes, with a reason       |
| Request removal of the community   | Yes                  | Reviews the request      |
| Change status, address or acronym  | No (unchanged)       | Yes (unchanged)          |

## Limits

These are starting values.

- A community has at most **10** representatives and pending invitations
  combined. Curators can add people beyond the limit.
- An invitation expires after **7 days**.
- A representative can send at most **10** invitations in 24 hours, counting
  resends, across all their communities. A community can also receive at most 10
  in 24 hours.
- There is one pending invitation per email address per community.

## Journeys

### Manage representatives

Each community has a **Representatives** page, reached from My organizations
and from the profile's manage actions. Only its representatives and curators can
open it. It shows:

- current representatives, with picture and name, and "You" on the viewer;
- pending invitations, with the email address, who sent it and the expiry date;
- a form to invite someone by email;
- "Stop managing", for the viewer's own access;
- a way to tell the Kintrae team about a problem with someone's access.

Representatives do not see each other's account email addresses.

### Invite

1. A representative enters one email address. Before sending, the form says that
   the person will have the same rights, including editing the profile and
   inviting others, and that only Kintrae can remove them.
2. Kintrae confirms that the invitation was created. The response is the same
   whether or not the address has a Kintrae account.
3. Kintrae emails the address.

If the address already has a pending invitation, the form says so, since the
page already lists it. An invitation to a current representative's address
behaves like any other, so the page does not reveal which address a colleague
uses. Accepting it only says that the person already has access.

A representative can resend or cancel a pending invitation. Resending restarts
the 7 days.

### Accept or decline

1. The email links to the invitation page.
2. A signed-out person signs in or signs up, then returns to the invitation.
3. The page shows the community, who invited them, the access they will get,
   and that signed-in Kintrae users will see their name and picture as a
   representative of this community.
4. They accept or decline.

Rules:

- Only an account whose **confirmed** email matches the invited address can see
  the details or respond. Another account sees a message asking it to sign in
  with the address that received the invitation. The page does not reveal that
  address, the community or the inviter.
- Nobody gets access before accepting. Opening the link changes nothing.
- An expired, cancelled, declined or used invitation cannot be accepted. The
  page explains that it is no longer valid.
- Acceptance fails if the inviter is no longer a representative, the community
  is no longer published, or the limit is reached.
- A person with pending invitations also sees them on My organizations.
- Accepting closes that person's open claims on the community as approved.

### Stop managing

A representative can leave at any time, after confirming. Their pending
invitations are cancelled. The other representatives keep their access. When the
last one leaves, the confirmation says so, and the community becomes
Kintrae-managed. The public record does not change.

### Request removal of the community

Any representative can ask for the community to be removed. Curator approval is
still required, and approval still archives rather than deletes. There is one
pending request per community. All representatives see it, with its reason and
status, and the others are emailed when it is filed and when it is decided. If a curator replaces the
person who filed it, a pending request is closed. If that person leaves
voluntarily, it stays pending.

### Claims

A signed-in person who is not a representative can still file a claim. On a
community that already has representatives, the form asks which applies:

- **I work with the current team** and want access too.
- **I dispute the current access.**

The answer helps the curator. It does not decide the outcome. The curator
reviews the claim and can:

- **Add as representative.** Current representatives keep their access.
- **Approve and replace.** Add the claimant and remove the selected
  representatives. Nobody is selected by default.
- **Request more information.**
- **Reject.**

Claim review shows the current representatives and how each got access.

### Curator management

From the Representatives page of any community, a curator can:

- add an existing account by exact email, with a required reason (this
  extends today's assignment for communities without a representative);
- remove a representative, with a required reason;
- cancel pending invitations;
- see the history of invitations, acceptances, departures and removals.

When removing a representative, the curator sees the people that representative
invited who still have access, and can remove them in the same step. None are
selected by default. The removed person's pending invitations are always
cancelled.

## Emails

All are in English or Portuguese, and none include private claim details.

| Email                          | Recipient                 |
| ------------------------------ | ------------------------- |
| Invitation                     | Invited address           |
| New representative added       | The other representatives |
| Your access was removed        | The removed person        |
| Removal of the community filed | The other representatives |
| Removal request decided        | All representatives       |

- "New representative added" is sent for every route: invitation, claim and
  curator assignment. The person added still gets the existing approval or
  assignment email.
- The invitation names the inviter and the community, explains the access and
  the expiry, says it can be ignored, and says how to contact Kintrae to stop
  or report invitations.
- The invitation uses the recipient's profile language when they have an
  account, otherwise the language the inviter was using.
- "Your access was removed" does not include the curator's internal reason.

## Public Display

- A community with at least one representative shows representative-managed
  status, as today.
- The connected people list shows every representative under "Verified
  representative". A person who is also an affiliate appears once.
- Each representative counts once in the connection total.
- Public pages never expose account IDs, email addresses or invitations.
- Having more representatives does not raise a community's listing position,
  apart from each adding one connection.

## Privacy and Safety

- Representatives can change sensitive disclosures. The invitation form says
  that everyone invited gets this ability.
- An invitation stores the email address of someone who may not have a Kintrae
  account. It is used only to deliver and match the invitation.
- The address is deleted 30 days after an invitation is accepted, declined,
  cancelled or expires. The history keeps who invited and who accepted, by
  account.
- Account data export includes representative access and invitations sent and
  received.
- Deleting an account removes the logos of communities it submitted, except
  where someone else still represents the community. This needs the privacy and
  media-rights review in open question 4.
- Deleting an account removes its representative access and cancels its pending
  invitations. If it was the only representative, the community becomes
  Kintrae-managed.
- The privacy notice and retention register must be updated before release.

## Acceptance Criteria

- Two representatives of one community can both edit its profile, logo and
  photos.
- Neither can change protected fields or remove the other.
- An invitation can be accepted once, only by the invited confirmed email,
  within 7 days.
- A representative who leaves or is removed loses access on their next request.
- Approving a claim without selecting anyone removes nobody.
- Every access change records who did it, when and how.
- Existing owners keep their access after the migration.

## Open Questions

1. Are the limits (10 people, 7 days, 10 invitations a day) right?
2. How long should access history be kept? Proposed: 3 years, matching
   moderation decisions. Needs privacy review.
3. Does the invitation need a "block future invitations" option? Proposed: not
   in the first version; handle requests through Kintrae contact.
4. Today, deleting an account removes the photos that person uploaded. With
   shared management, should a community's photos stay? Needs a privacy and
   media-rights decision.
