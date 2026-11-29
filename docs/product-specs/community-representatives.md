# Community Representatives

Status: implemented. Updated 2026-11-28, when direct adding replaced the earlier
invitation design.

Technical notes:
[community-representatives-plan.md](../tech-specs/community-representatives-plan.md)

## Summary

A space or initiative can have several **representatives**, all with the same
rights. **Only the first one needs a curator's approval.** After that, any
representative can add others, who get access immediately. Curators and admins
can add and remove anyone.

## Terms

- **Representative**: a person with management access to a space or initiative.
  This is the only user-facing term (PT: "representante").
- **Kintrae-managed**: a community with no representatives.

## Who Can Do What

| Action                             | Representative | Curator or admin |
| ---------------------------------- | -------------- | ---------------- |
| Edit profile, logo and photos      | Yes            | Yes              |
| Edit political and religious notes | Yes            | Yes              |
| See representatives                | Names          | Names and emails |
| Add a representative               | Yes            | Yes              |
| Stop managing                      | Own access     | Own access       |
| Remove another representative      | No             | Yes              |
| Request removal of the community   | Yes            | Reviews it       |
| Change status, address or acronym  | No             | Yes              |

## Becoming the First Representative

Through a claim that a curator approves, or direct assignment by a curator.

## Representatives Page

Reached from My organizations ("Add representatives"), the profile's manage bar
and its actions menu. Only the community's representatives and curators can open
it. Umbrella organizations do not have it.

### Add

- Enter the person's account email and choose "Add representative".
- The account must already exist, with a confirmed email. Otherwise the page
  says that no account uses that email.
- Access starts immediately. The person does not need to accept.
- The form says that the new representative has the same rights, including
  adding others, and that only Kintrae can remove them.
- The person's open claims on the community close as approved.
- They are emailed that they now manage the profile, that signed-in users can
  see their name and picture, and how to stop managing.
- Representatives can make at most **10 attempts in 24 hours**, counting
  failures, across all communities. Curators and admins have no limit.

### Stop managing

Each representative can remove their own access, after confirming. Others keep
theirs. When the last one leaves, the community becomes Kintrae-managed.

### Remove

Only curators and admins can remove another person, after confirming. The
removed person's pending removal request is closed. They are not emailed.

## Claims

A signed-in person who is not a representative can still file a claim. A curator
chooses "Add as representative" or "Approve and replace", which removes only the
selected representatives. Replacing someone closes their pending removal
request. The claim page still says "Challenge" for represented communities.

## Removal of a Community

Any representative can ask. A curator decides, and approval archives the
community. All representatives see the request, its status and the curator note.

## Privacy and Safety

- Adding by email tells the representative whether an account uses that
  address. The daily limit restricts this.
- A person can be shown publicly to signed-in users as a representative without
  having agreed first. The email tells them how to leave. This needs privacy
  review.
- Representatives can change sensitive disclosures, and everyone they add can
  too. One careless or compromised account can add others; only curators can
  remove them.
- Additions, curator removals and failed attempts are recorded. Only curators
  can read the history in the database. There is no history screen.
- Account export includes representative access and these records.
- Deleting an account removes its access. A logo stays on a community someone
  else represents.

## Not Included

Invitations and acceptance, roles with different rights, a limit on the number
of representatives, a history screen, and a choice on the claim page between
joining a team and disputing access.

## Open Questions

1. How long should the history be kept? No retention rule exists yet.
2. The privacy notice and retention register need review for adding without
   consent and for the history.
3. When someone deletes their account, their photos are removed but a shared
   logo stays. Is that right?
