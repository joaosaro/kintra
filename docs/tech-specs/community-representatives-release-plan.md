# Community Representatives: Non-Breaking Release Plan

Status: proposed. Written 2026-11-27.

This plan changes how phases 0 and 1 of the
[implementation plan](./community-representatives-plan.md) are released.
Product behavior stays as described in the
[product spec](../product-specs/community-representatives.md).

## Goal

Each release works with what is already running in production. No step depends
on the database and the app changing at the same moment, and curators do not
have to pause claim reviews.

## Current State

[PR #276](https://github.com/joaosaro/kintra/pull/276) holds the docs, the
email fix, the migration and the new app code in one branch. The migration is
not applied to production. Released as it is, it can break in two ways:

1. **App before database:** the new app reads tables that do not exist yet, so
   organization pages fail for signed-in visitors.
2. **Database before app:** the old claim screen calls the approval function
   without a replacement list. The new function then adds the claimant, while
   the screen still reads as replacement.

## Required Migration Change

`review_organization_claim` must keep its old behavior for the old app. Change
the default of `replace_user_ids` from an empty array to `NULL`.

| `replace_user_ids` | Sent by                          | Result of approval                                      |
| ------------------ | -------------------------------- | ------------------------------------------------------- |
| Omitted (`NULL`)   | Old app                          | Remove all other representatives, then add the claimant |
| Empty array        | New app, "Add as representative" | Add the claimant                                        |
| User IDs           | New app, "Approve and replace"   | Remove those people, then add the claimant              |

In both the space and initiative branches, the delete becomes:

```sql
delete from public.spaces_representatives
where space_id = reviewed_space_claim.space_id
  and user_id <> reviewed_space_claim.claimant_user_id
  and (replace_user_ids is null or user_id = any (replace_user_ids));
```

The new app already always sends the list, including when it is empty, so its
code does not change.

### Why the old app stays safe

While only the old app is running, no community can get a second
representative:

- legacy claim approval replaces, as it does today;
- direct assignment refuses a community that already has a representative;
- nothing else adds representatives.

With at most one representative per community, `owner_user_id` always names
that person. The old app's reads and the new access rules therefore agree.

This is the design intent. PR 2 has to show it before the migration is applied.

This guarantee assumes nobody writes to the representative tables or
`owner_user_id` by hand. After Migration A, a direct write to `owner_user_id`
grants no access.

The migration can still be edited: it is not applied to production or to the
shared local database. Once it is applied anywhere that is kept, changes need a
new migration.

## Releases

| PR  | Contents                             | Changes the database |
| --- | ------------------------------------ | -------------------- |
| 1   | Planning docs and the email fix      | No                   |
| 2   | Compatible migration and test setup  | Yes                  |
| 3   | New app code and claim review screen | No                   |

Merge them in this order. A merge to `main` deploys the app unless the PR has
the `skip-deploy` label. It never applies a migration; that is a manual step.

### PR 1: docs and email fix

Contents:

- `docs/product-specs/community-representatives.md` and its index entry
- `docs/tech-specs/community-representatives-plan.md`, with phases 0 and 1
  still marked as proposed apart from the email fix
- this document
- `app/lib/notifications/review-outcome-notifications.server.ts`

Checks: the CI checks pass.

Release: merge normally. The only behavior change is that
`EMAIL_DELIVERY=disabled` now suppresses review outcome emails. Confirm that
production does not set it.

Rollback: revert the PR.

### PR 2: compatible migration

Contents:

- `supabase/migrations/20261127120000_community_representatives.sql`, with the
  change above
- `tests/e2e/support/owner-fixture.ts`

No application code, and no product docs that describe the new screens.

The fixture must add owners to `spaces_representatives`. The mirror trigger
then fills `owner_user_id`, which the old app reads. The old fixture writes only
the column, which no longer grants access.

Checks before merge:

- [ ] The CI checks pass.
- [ ] The `@local-supabase` tests pass in CI. These run the **old app** against
      the **new database**, covering claim submission, challenge submission,
      curator assignment and owner media.
- [ ] A rolled-back SQL check shows that approval with three arguments leaves
      only the claimant, for a space and an initiative. The existing browser
      tests do not approve a claim.
- [ ] On a local stack, with the old app: approve a claim on an owned community,
      then confirm the new owner can edit it and the previous one cannot.
- [ ] With the old app: stop managing, and file and review a removal request.
- [ ] The earlier permission checks still pass, with "add" now using an empty
      array and a new case for the omitted list.
- [ ] Supabase advisors show no new security findings on the local stack.

If any old-app check fails, fix the migration before going further.

Release:

1. Merge the PR. This redeploys the unchanged app.
2. Back up production.
3. Record the owners before migrating:

   ```sql
   select id, owner_user_id from public.spaces where owner_user_id is not null
   union all
   select id, owner_user_id from public.initiatives where owner_user_id is not null;
   ```

4. Apply the migration.
5. Compare. This must return no rows:

   ```sql
   with owners as (
     select id, owner_user_id as user_id from public.spaces
     where owner_user_id is not null
     union all
     select id, owner_user_id from public.initiatives
     where owner_user_id is not null
   ),
   representatives as (
     select space_id as id, user_id from public.spaces_representatives
     union all
     select initiative_id, user_id from public.initiatives_representatives
   )
   (select * from owners except select * from representatives)
   union all
   (select * from representatives except select * from owners);
   ```

   Also check that the list matches step 3.

6. Smoke test production with the old app: open an owned community while
   signed in, open My organizations, and save a small edit on a community you
   manage.
7. Run the Supabase advisors.

Rollback: add a new migration that restores the previous policies, functions
and view, and removes the representative triggers. `owner_user_id` is still
correct. Do not edit or delete the applied migration.

### PR 3: new app

Contents: the rest of #276. That is the reads from the new tables, the claim
review screen, account export, translations, unit tests, and the docs that
describe this behavior. The implementation plan marks phase 1 as implemented
here.

Keep it as a draft, with `skip-deploy`, until PR 2's release steps are done.

Checks before merge:

- [ ] The CI checks pass after rebasing on `main`.
- [ ] The diff contains no migration.
- [ ] On a local stack: add a second representative, check that both can edit,
      replace one, and stop managing.
- [ ] PR 2's production comparison returned no rows.

Release:

1. Mark the PR ready and merge it.
2. Run the Vercel workflow manually to deploy production.
3. Smoke test: open a represented community while signed in, open My
   organizations, and open claim review as a curator. Confirm that "Add as
   representative" appears for a claim on a represented community, if one is
   pending. Do not create test claims on real communities.

Rollback: redeploy the previous app. This is simple only while every community
has at most one representative. Check first:

```sql
select space_id as id from public.spaces_representatives
group by space_id having count(*) > 1
union all
select initiative_id from public.initiatives_representatives
group by initiative_id having count(*) > 1;
```

If this returns rows, prefer fixing forward. The old app shows only the
earliest representative, although the others keep database access. Approving a
claim with the old app removes all of them.

## Previews and Testing

Preview deployments use the **production** database, and share the production
Resend key.

- Do not add `deploy-preview` to PR 3 before the migration is applied:
  organization pages would fail for signed-in visitors.
- After that, a preview works, but its writes change live data and it can send
  real emails.
- Test claims, approvals and removals on a local stack, with
  `EMAIL_DELIVERY=disabled`.

## Branches and Stack

The three branches form a stack. Each pull request targets the one below it, so
each shows only its own changes.

| Position   | Branch                                  | Base     | Pull request                  |
| ---------- | --------------------------------------- | -------- | ----------------------------- |
| 1 (bottom) | `joaosaro/representatives-1-docs-email` | `main`   | New                           |
| 2          | `joaosaro/representatives-2-migration`  | Branch 1 | New                           |
| 3 (top)    | `joaosaro/multiple-owners`              | Branch 2 | #276, narrowed to the new app |

PR 3 is prepared locally as `joaosaro/representatives-3-app`. A pull request
cannot change its source branch, so that work is force pushed to
`joaosaro/multiple-owners`. First make #276 a draft and remove its
`deploy-preview` label, so the push cannot deploy a preview against the
production database:

```bash
gh pr ready 276 --undo
gh pr edit 276 --remove-label deploy-preview
git push --force-with-lease=joaosaro/multiple-owners:8a10316 \
  origin joaosaro/representatives-3-app:joaosaro/multiple-owners
gh pr edit 276 --base joaosaro/representatives-2-migration
```

`backup/multiple-owners-8a10316` keeps the original three commits locally.
Delete it after PR 3 is merged.

GitHub [stacked pull requests](https://docs.github.com/en/pull-requests/get-started/about-stacked-prs)
are generally available. For pull requests that are already open, GitHub
documents linking them with the `gh stack` extension, listed bottom to top:

```bash
gh extension install github/gh-stack
gh stack link <pr-1> <pr-2> <pr-3>
```

GitHub's pages disagree on the minimum GitHub CLI version (2.0 or 2.90.0).
Upgrade the CLI if the extension fails.

### Merge one pull request at a time

**Merging a pull request in a stack also merges every unmerged one below it.**
Merging PR 3 first would release all three together, which this plan exists to
prevent.

- Only ever merge the **lowest unmerged** pull request, and never use "merge
  stack" on a higher one.
- Keep PR 3 a draft until the production migration is checked.
- Keep `skip-deploy` on all pieces that must not deploy on merge. It is required
  on PR 3. Also keep it on PR 1 and PR 2 until the stack is complete, because an
  accidental whole-stack merge could otherwise deploy the new app through an
  unlabelled pull request. Deploy PR 1 with the manual Vercel workflow if the
  email fix is needed sooner.

The label does not protect `main` itself. Once PR 3 is in `main`, any later
deploy includes the new app.

After the bottom pull request merges, GitHub rebases the next one onto `main`.
Wait for its checks to run again. Without a linked stack, change its base to
`main` by hand before merging it. A pull request merged into another branch does
not reach `main`.

## Later Releases

Phases 2 and 3 of the implementation plan follow the same rule: release the
migration first, compatible with the running app, then the app. In particular,
a function whose arguments or behavior change must keep serving the running app.

Removing `owner_user_id` (phase 4) takes three steps:

1. **Migration:** add `has_representative` to `directory_entries`, and make
   `public_directory_entries` read the representative tables. The running app is
   unaffected.
2. **App:** stop reading `owner_user_id`.
3. **Migration:** after the app is stable and rollback to older versions is no
   longer needed, remove the mirror trigger, the column, and the `NULL`
   replacement behavior (the default becomes an empty array).
