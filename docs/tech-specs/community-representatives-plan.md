# Community Representatives: Technical Notes

Status: updated 2026-11-28. The invitation design was dropped in favor of direct
adding. Product behavior:
[community-representatives.md](../product-specs/community-representatives.md).
How the first releases were ordered:
[release plan](./community-representatives-release-plan.md).

## Data

- `spaces_representatives`, `initiatives_representatives`: one row per entry and
  user, with `source` (`legacy`, `claim`, `assignment`, `invitation`) and
  `invited_by_user_id`. `invitation` now means added by a representative;
  `assignment` means added by a curator.
- `organization_representative_events`: `added`, `removed` (by a curator) and
  `add_failed`, with actor and subject. No email addresses. Curator read only.
- `owner_user_id` on `spaces` and `initiatives` is a trigger-maintained copy of
  the earliest representative. It will be dropped.

## Access

Only `security definer` functions write these tables. Access rules use
`private.is_representative`, and `private.protect_owner_managed_fields` limits
every representative to editable fields.

| Function                             | Who                                     | Notes                                                                            |
| ------------------------------------ | --------------------------------------- | -------------------------------------------------------------------------------- |
| `add_organization_representative`    | Representative of the entry, or curator | Returns a status. Failures do not raise, so they stay counted                    |
| `remove_organization_representative` | Curator                                 | Closes the person's pending removal request                                      |
| `relinquish_organization_ownership`  | The representative                      | Own row only                                                                     |
| `review_organization_claim`          | Curator                                 | Adds the claimant; removes `replace_user_ids`. An omitted list replaces everyone |
| `assign_organization_owner`          | Curator                                 | Communities without a representative                                             |

The add function locks the entry, then checks the caller's access, so a person
being removed cannot add someone at the same time. A per-user advisory lock
makes the limit of 10 attempts in 24 hours hold for parallel requests.

## App

- Route `/:language/organizations/:slug/representatives`: representatives and
  curators only, `noindex`, same-origin check on actions.
- `app/lib/ownership`: `representatives.server.ts` (list; account emails only
  for curators), `representative-actions.server.ts`,
  `representative-forms.ts`.
- The added-representative email goes through `sendEmail`. A failed send does
  not undo the addition.

## Rollout

Apply new migrations in Supabase's SQL editor before deploying the app that
needs them. Do not use `supabase db push` until production's migration history
is repaired.

## Still To Do

1. Claim page: replace "Challenge" with a choice between joining a team and
   disputing access.
2. A retention rule for `organization_representative_events`, in
   `private.enforce_retention` and `retention-policy.ts`.
3. Drop `owner_user_id`: first move `directory_entries` and
   `public_directory_entries` reads, then the app, then remove the mirror
   trigger, column and the omitted-list replace behavior.

## Verification

Follow the [testing strategy](./kintrae-testing-strategy.md): unit tests for
pure functions, and local `@local-supabase` browser tests. Check permissions on
a local stack after changing any of these functions.
