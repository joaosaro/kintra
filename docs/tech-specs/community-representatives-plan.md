# Community Representatives: Implementation Plan

Status: phases 0 and 1 implemented on 2026-11-27. Phases 2 to 4 are
proposed.

Phases 0 and 1 are released in three pull requests. See the
[release plan](./community-representatives-release-plan.md).

Product behavior:
[community-representatives.md](../product-specs/community-representatives.md)

## Starting Point

- `spaces.owner_user_id` and `initiatives.owner_user_id` hold one owner.
- RLS update policies, media access, `protect_owner_managed_fields`, the claim,
  assignment, relinquish and removal functions, and the public directory view
  all read that column. Migrations redefine several of these more than once, so
  copy each object from its **latest** definition.
- App reads are in `app/lib/ownership`, `app/lib/member-affiliations`,
  `app/lib/members` and `app/lib/submissions`.
- Approving a claim overwrites the owner.

## Data Model

New migrations only. Never edit applied ones.

### `spaces_representatives` and `initiatives_representatives`

Split by kind, like claims and affiliations, so each has real foreign keys.

| Column                       | Notes                                         |
| ---------------------------- | --------------------------------------------- |
| `space_id` / `initiative_id` | FK, cascade                                   |
| `user_id`                    | FK `auth.users`, cascade                      |
| `source`                     | `legacy`, `claim`, `assignment`, `invitation` |
| `invited_by_user_id`         | Nullable, set null                            |
| `created_at`                 |                                               |

Primary key on entry and user; index on `user_id`.

### `organization_representative_invitations`

One table keyed by `organization_id` and `entry_type`, like
`organization_removal_requests`.

| Column               | Notes                                          |
| -------------------- | ---------------------------------------------- |
| `id`                 | UUID, used in the link                         |
| `organization_id`    | With `entry_type`; no FK                       |
| `email`              | Lowercased and trimmed; set null by retention  |
| `invited_by_user_id` | Set null                                       |
| `status`             | `pending`, `accepted`, `declined`, `cancelled` |
| `locale`             | Inviter's page language                        |
| `expires_at`         | `now() + 7 days`                               |
| `responded_at`       |                                                |
| `accepted_user_id`   | Set null                                       |
| `created_at`         |                                                |

- Partial unique index on `(organization_id, email)` where `status = 'pending'`.
- Expired means pending with `expires_at <= now()`. No job flips the status.
  The invite function cancels an expired pending row before inserting another.
- **No secret token.** The link carries only the ID. Authorization is the
  signed-in account's confirmed email matching `email`, so a forwarded link is
  useless to anyone else.

### `organization_representative_events`

Append-only history: organization, entry type, event (`invited`, `resent`,
`cancelled`, `accepted`, `declined`, `added`, `left`, `removed`), actor ID,
subject user ID, invitation ID, reason, timestamp. It never stores email
addresses. Curator read only. Invitation limits count `invited` and `resent`
rows here.

Keep `organization_owner_assignments` as it is, for past records. New curator
additions write events.

### Claims

Add `claim_intent text` (`join` or `dispute`, nullable) to both claim tables.

## Database Functions and RLS

All three new tables have RLS on, no direct insert, update or delete for
`anon` or `authenticated`, and writes only through `security definer`
functions with `search_path = ''`. Revoke execute from `public` and `anon`.

Add `private.is_representative(entry_id uuid)`: true when `auth.uid()` has a
row for an **approved** entry. Every access rule uses it.

Select policies:

- Representative tables: own rows, representatives of the same entry (through
  the helper, to avoid recursive RLS), and curators.
- Invitations: representatives of the entry and curators. Invitees read their
  own through a function.

### Replace

| Object                                                                        | Change                                                                                                                                      |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `spaces_update_owner`, `initiatives_update_owner`                             | Use the helper                                                                                                                              |
| `spaces_select_scoped`, `initiatives_select_scoped`                           | Representatives can read their entry                                                                                                        |
| `private.is_directory_entry_owner`, `private.can_update_directory_entry_logo` | Use the helper; media policies then follow                                                                                                  |
| `private.protect_owner_managed_fields`                                        | Apply to **every** representative                                                                                                           |
| `submit_organization_claim`                                                   | Reject representatives. Phase 2: accept intent                                                                                              |
| `review_organization_claim`                                                   | Add the claimant; remove only `replace_user_ids`. An omitted list keeps the old replace behavior until Migration B                          |
| `assign_organization_owner`                                                   | Phase 1: write to the new tables and still refuse a represented community. Phase 2: allow adding, once the Representatives page exists      |
| `relinquish_organization_ownership`                                           | Delete only the caller's row                                                                                                                |
| `request_organization_removal`                                                | Any representative                                                                                                                          |
| Removal request select policy                                                 | All representatives of the entry, so they see a colleague's pending request                                                                 |
| `private.archive_directory_entry`                                             | Phase 3: cancel pending invitations                                                                                                         |
| `public_directory_entries`                                                    | Connection count adds representatives who are not affiliates. `has_verified_owner` reads the mirror until Migration B, which must switch it |

`protect_owner_managed_fields` is the main security risk. It currently checks
`old.owner_user_id = auth.uid()`. If the update policy allows all
representatives but the trigger is not changed, the second representative can
change status, slug, acronym and submitter. Change both in the same migration.

The baseline policies `spaces_claims_insert_own` and
`initiatives_claims_insert_own` also test `owner_user_id IS NULL`. Claims are
created through `submit_organization_claim`, so drop both policies after
confirming that nothing inserts claims directly. Migration B cannot drop the
column while they depend on it.

Changing a function's arguments creates an overload. Drop the old signature in
the same migration and give new arguments defaults.

### Add

- `invite_organization_representative(org_id, invitee_email, invite_locale)`
- `resend_representative_invitation(invitation_id)`
- `cancel_representative_invitation(invitation_id)`
- `get_representative_invitation(invitation_id)`: details only when the email
  matches; otherwise just a "wrong account" or "not found" result
- `list_my_representative_invitations()`
- `respond_to_representative_invitation(invitation_id, decision)`
- `remove_organization_representatives(org_id, user_ids, reason)`: curator only

Invite, resend, accept, leave and remove first lock the space or initiative row
(`for update`). That serializes limit checks and stops an invitation being
accepted while its inviter is being removed.

The invite function enforces everything in the database, since a user can call
it without the UI: caller is a representative, entry approved, community limit,
both daily limits, valid email. An invitation to a current representative's
email is created and sent like any other, so the response reveals nothing.
Accepting it closes the invitation and changes no access.

Accept checks again: pending, not expired, `auth.users.email` matches and
`email_confirmed_at` is set, inviter still a representative, entry approved,
limit not reached. It then inserts the representative, closes the user's open
claims as approved, and writes the event, in one transaction.

An `after delete` trigger on each representative table cancels that user's
pending invitations for the entry. This covers leaving, curator removal and
account deletion.

## Migration and Rollout

The database and app do not deploy at the same instant, so keep
`owner_user_id` for one release as a **read-only mirror**.

**Apply Migration A before deploying the new app.** The new app reads the
representative tables, so organization pages fail for signed-in visitors
without them. This includes preview deployments, which use the production
database. The [release plan](./community-representatives-release-plan.md) has
the order, checks and rollback steps.

**Migration A (expand)**

1. Create the tables, indexes, RLS and helper.
2. Copy every non-null `owner_user_id` into the representative tables
   (`source = 'legacy'`), including archived entries.
3. Add a trigger that keeps `owner_user_id` equal to the earliest
   representative, or null. It sets `kintrae.ownership_operation` for its own
   update so the protection trigger allows it, and restores the old value.
4. Replace policies and functions. After this, only the trigger writes the
   column.

The old app keeps working because the column stays filled, and because its claim
approval still replaces the owner. It cannot create a second representative.

Before applying to production, back up the database and compare counts: every
entry with an owner has exactly one representative with the same user ID.

Rollback before any second representative exists: restore the previous function
and policy definitions in a new migration. The column is still correct. After
people have been added, prefer fixing forward.

**Migration B (contract)**, after the new app is stable: remove the mirror
trigger, rebuild `directory_entries` and `public_directory_entries` without
`owner_user_id` (add `has_representative` to `directory_entries` for curator
screens), then drop the column and its indexes.

## Application Changes

### Server (`app/lib/ownership`)

| File                                     | Change                                                                                                          |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `representatives.server.ts` (new)        | List representatives and pending invitations; leave; curator add and remove                                     |
| `invitations.server.ts` (new)            | Invite, resend, cancel, load, respond                                                                           |
| `representative-actions.server.ts` (new) | Intent dispatch for the new route                                                                               |
| `invitations.ts` (new)                   | Pure parsing, expiry state and error mapping                                                                    |
| `ownership.server.ts`                    | `isRepresentative`, `getRepresentativeUserIds`, managed list from the new tables; claim intent and replacements |
| `owner-assignment*.ts`                   | New "already a representative" error                                                                            |
| `ownership-review-actions.server.ts`     | Parse `replace_user_ids`                                                                                        |
| `my-organizations-actions.server.ts`     | Leave confirmation; respond to invitations                                                                      |

Names of other representatives come from a narrow service-role profile read
(ID, display name, avatar), made only after checking that the viewer is a
representative or curator. This follows the connected-people pattern.

### Other reads of the single owner

- `app/lib/member-affiliations/member-affiliations.server.ts`: take a set of
  representative IDs in `summarizeAffiliationConnections` and the member list.
- `app/lib/members/member-profile.server.ts`: replace the
  `owner_user_id` filter.
- `app/lib/submissions/review.server.ts`: `ownerAccess` uses
  `isRepresentative`.
- `app/lib/submissions/submissions.server.ts`, `types.ts`, and
  `organization-edit-form.tsx`: `ownerUserId` becomes `hasRepresentative`.
- `owner-assignment.server.ts`: the unowned list filters on no
  representatives (the mirror column until Migration B).
- `app/lib/team/current-team.server.ts`, `session.server.ts`, `profile.tsx`:
  use the updated managed list; verify only.
- `app/lib/legal/account-data.server.ts`: export representative rows and
  invitations sent. Export and delete invitations addressed to the account's
  confirmed email, matched by email rather than user ID.

Account deletion keeps the logo of a submitted entry that someone else still
represents. Photos the person uploaded are still removed (spec open question
4), and the kept logo needs the same privacy and media-rights review.

### Routes and UI

Register in `app/routes.ts`, under `:language`:

- `organizations/:slug/representatives`: representatives and curators. Others
  get 403.
- `invitations/:id`: uses `requireUser` with a new login context,
  `representative-invitation`, so the login page explains why. The return path
  goes through `getSafeReturnPath`. Confirm it survives email code, Google,
  Discord and first sign-up.

Both are `noindex`, uncached, return Supabase headers, and check same origin on
actions with `isSameOriginRequest`. Accepting is a POST only.

Components, one per file, in `app/features/ownership/components`:
representative list, pending invitation list, invite form, curator removal
form, invitation page.

Also update:

- My organizations: Representatives link, pending invitations, new "Stop
  managing" confirmation, including the last-representative warning.
- Claim page: join or dispute choice instead of "Challenge ownership" copy.
- Claim review: current representatives, "Add as representative", and
  "Approve and replace" with unchecked boxes.
- Profile actions and connected people: several representatives; entry point to
  the new page. `isOwner` can become `isRepresentative`.
- `app/locales/en.ts` and `pt.ts`: all new copy.

### Emails

Add the five emails from the spec in
`app/lib/notifications/representative-notifications.server.ts`, sent through
`sendEmail`. As today, a failed send does not undo the action. For invitations,
the page should say that the email could not be sent and offer Resend.

Fix first: `review-outcome-notifications.server.ts` calls Resend directly, so
`EMAIL_DELIVERY=disabled` does not suppress it, although `docs/testing.md` says
every email goes through `sendEmail`. Move it to `sendEmail` before adding E2E
coverage that approves claims.

Escape the community and inviter names in HTML. Keep email addresses out of
logs.

### Retention

In a new migration, extend `private.enforce_retention`:

- 30 days after an invitation is closed or expired, set `email` to null. Mark
  expired pending rows `cancelled` in the same step.
- Delete events older than the approved period (proposed: 3 years).

Add matching rules to `app/lib/legal/retention-policy.ts`.

## Delivery Phases

Each phase is one PR.

| Phase | Content                                                                                        | Done when                                                                              |
| ----- | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| 0     | Move review outcome emails to `sendEmail`                                                      | Disabled delivery suppresses them                                                      |
| 1     | Migration A and all reads moved to the new tables. Claim review UI gets add or replace.        | Existing journeys work; two representatives (added by SQL locally) have correct access |
| 2     | Representatives page, leave, curator add and remove, claim intent, history                     | Curators can manage a team                                                             |
| 3     | Invitations, invitation route, all new emails, retention, data export and deletion, legal copy | Spec acceptance criteria pass                                                          |
| 4     | Migration B                                                                                    | No code or database object references `owner_user_id`                                  |

Phase 1 includes the claim review UI so the rollout restriction above ends with
that deploy. Do not release invitations (phase 3) before curator removal (phase
2).

## Verification

Follow [the testing strategy](./kintrae-testing-strategy.md): no component,
route or broad database tests.

- **Unit tests** (pure functions): invitation state and expiry, form parsing,
  error mapping, connected-people grouping and merging with several
  representatives.
- **Update** `tests/organizations/ownership.test.ts`,
  `owner-assignment.test.ts`, `connected-people-groups.test.ts`,
  `member-connections.test.ts` and, if the schema list changes,
  `tests/migrations/legal-privacy-migrations.test.mjs`.
- **Local E2E** (`@local-supabase`): update `support/owner-fixture.ts`, which
  inserts `owner_user_id`, and the claim, assignment and media specs. Add one
  invitation journey: invite, accept as the second user, edit, leave.
- **Existing public smoke** checks `owner_user_id` privacy; extend it to the
  new tables for anonymous requests.
- **Manual permission checks on a local stack**, calling the API directly with
  each user's key:
  - a second representative cannot change protected fields;
  - a representative cannot insert or delete representative rows or call the
    curator removal function;
  - a former representative cannot update the entry, upload media or invite;
  - a non-matching or unconfirmed email cannot read or accept an invitation;
  - an accepted, expired or cancelled invitation cannot be accepted;
  - limits hold under two simultaneous requests;
  - anonymous and ordinary users cannot read invitations or events.
- Run Supabase advisors after each migration.
- Confirm that each OAuth provider only yields a confirmed email when the
  provider has verified it.
- Run `npm run typecheck`, `npm run lint`, `npm test`, `npm run build` and
  `npm run e2e`.
- Check both new pages in both languages, on mobile and with a keyboard.

## Documentation and Legal

Update with the phase that changes behavior: `profiles.md`, `moderation.md`,
`member-affiliations.md`, `overview.md`, `multi-space-organizations.md`,
`kintrae-technical-spec.md` and `automated-emails.md`. The technical spec still
says an approved removal request deletes the entry; it now archives it.

Before phase 3 ships, follow `AGENTS.md`: use the legal product advisor and
have the UX copywriter review the proposal. Cover the invitation email to
people without an account, the acceptance notice, the privacy notice, the
retention register and data-rights operations.
