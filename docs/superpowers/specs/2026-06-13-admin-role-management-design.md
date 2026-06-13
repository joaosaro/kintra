# Admin Role Management Design

## Status

- Date: June 13, 2026
- Scope: Dedicated admin-only user directory and role management page
- Related schema: `public.user_roles`, `public.profiles`
- Out of scope: automated test plan for this feature

## Goal

Provide a dedicated admin area where admins can:

- Open a separate page from the existing user dropdown
- Browse registered users in a basic directory
- Search by display name or email
- Filter by current role
- Promote or demote `member` and `curator` users
- View a lightweight audit log showing who changed a role and when

The page must not allow admins to edit other admins.

## Product Decisions

- The feature lives in a dedicated admin page rather than inside the curator review area.
- The admin page is linked from the existing authenticated user dropdown.
- The page includes a basic user directory with search and role filtering.
- Admin accounts are visible in the directory but their role controls are disabled.
- Every successful role change creates an audit entry with actor and timestamp.
- Testing is intentionally excluded from this plan per product direction.

## Route And Navigation

Add a new localized route:

- `/:language/admin/users`

Add a new dropdown entry that is rendered only when the authenticated user has the `admin` role.

Expected behavior:

- `member` and `curator` users never see the navigation entry
- Direct requests by non-admin users return `403`
- The page uses the existing localized route conventions already used throughout the app

## Page Structure

The page is a straightforward internal tool, not a public-facing product surface.

Sections:

1. Header with page title and short explanatory copy
2. Filter bar with:
   - text search input for display name or email
   - role filter select for `all`, `member`, `curator`, `admin`
3. Directory table with one row per registered user
4. Lightweight audit panel listing the most recent role changes

Directory table columns:

- Display name
- Email
- Current role
- Joined date
- Role action control
- Last role change timestamp, if available

Audit panel columns:

- Target user
- Previous role
- New role
- Changed by
- Changed at

## Permissions And Authorization

Authorization stays server-side.

Add a dedicated admin guard following the same pattern as the existing curator guard:

- Require a signed-in user
- Load the user role from `public.user_roles`
- Allow access only when the role is `admin`
- Return `403` for authenticated non-admin users
- Redirect unauthenticated users to localized login with `next` preserved

The UI may hide or disable controls, but the real enforcement must happen in the loader, action, and database policies.

## Data Model

Reuse:

- `public.user_roles` for the current effective application role
- `public.profiles` for display name and avatar data

Add a new audit table:

### `public.role_change_audit`

- `id uuid primary key`
- `target_user_id uuid not null references auth.users(id) on delete cascade`
- `previous_role public.app_role not null`
- `new_role public.app_role not null`
- `changed_by_user_id uuid not null references auth.users(id) on delete restrict`
- `created_at timestamptz not null default now()`

Recommended indexes:

- `(target_user_id, created_at desc)`
- `(changed_by_user_id, created_at desc)`
- `(created_at desc)`

Recommended constraints:

- prevent no-op audit rows where `previous_role = new_role`

## Database Policy Design

Keep `public.user_roles` as the source of truth for active role assignment.

Directory data access rules:

- Display name should come from `public.profiles`
- Current role should come from `public.user_roles`
- Email should be fetched through a protected server-side path because it is not stored in `public.profiles`
- The implementation must not rely on client-side access to `auth.users`

Role update rules:

- Only admins may update `public.user_roles.role`
- Admins may change `member` to `curator`
- Admins may change `curator` to `member`
- Admins may not change rows whose current role is `admin`

Audit rules:

- Only admins may insert into `public.role_change_audit`
- Only admins may read the full audit log
- Regular users do not need access to this table

Implementation note:

The simplest reliable enforcement is either:

- tighten the existing `user_roles` update policy so it excludes rows currently set to `admin`, or
- move role changes into a `security definer` function that performs both the protected role update and audit insert atomically

The recommended implementation is a single server action backed by a database function or a transaction-like server flow that:

1. verifies actor is admin
2. loads the target user role
3. rejects edits when target role is `admin`
4. updates `public.user_roles.role`
5. inserts the audit row

This prevents UI-only enforcement gaps.

## Loader Design

The page loader should return:

- authenticated admin context
- current search text
- current role filter
- paged or bounded user list
- recent role audit entries

Directory query shape:

- join `public.user_roles` with `public.profiles`
- include email through a protected server-side function, admin-safe view, or equivalent backend path
- filter by:
  - name contains search term
  - or email contains search term
  - and role equals selected role when filter is not `all`
- sort primarily by display name or email for scanability

For the first version, a bounded result set is enough. A practical default is the first 50 matching users, with room to add pagination later if needed.

## Action Design

The route action handles role changes only.

Expected form payload:

- `targetUserId`
- `nextRole`

Server-side action flow:

1. Require admin access
2. Validate `targetUserId`
3. Validate `nextRole` is `member` or `curator`
4. Load the target user’s current role
5. Reject if target role is `admin`
6. Reject if requested role matches current role
7. Update the role
8. Insert audit row with actor id and timestamp
9. Redirect back to the same filtered page state

Success behavior:

- The directory refreshes with the new role
- The audit panel shows the new role change near the top

## UI Behavior

Directory interactions:

- Search updates the current result set
- Role filter narrows the result set
- Editable rows provide a simple role select or action button group for `member` and `curator`
- `admin` rows show a disabled control with explanatory copy such as `Admins cannot be edited`

Audit interactions:

- Show the most recent entries on the same page
- Prefer relative visibility in the UI, but store full timestamps
- Include actor display name when available, otherwise fall back to actor email

## Error Handling

Required cases:

- Unauthenticated request: redirect to localized login
- Authenticated non-admin request: `403`
- Target user missing: user-facing error state after redirect
- Target user already changed by another admin: reload with a stale-update message
- Attempted admin edit: reject server-side even if the UI was bypassed
- Invalid role value: reject server-side
- Audit insert failure after role update: avoid partial success by keeping update and audit write in one protected flow

## Implementation Notes

Follow existing project patterns:

- route module with loader and action
- server-side Supabase client per request
- localized paths through existing i18n helpers
- role checks derived from `public.user_roles`

Likely implementation pieces:

- new `requireAdmin` helper in `app/lib/auth`
- new route module for `app/routes/admin.users.tsx` or localized equivalent under the current route config
- new admin feature component for the directory and audit view
- migration for `public.role_change_audit`
- protected server-side data access for directory email lookup
- possible SQL policy/function update for protected role changes
- dropdown menu update so admins can reach the page

## Non-Goals

- Editing admin roles
- Bulk role changes
- Invitation flows
- Account suspension or deletion
- Rich analytics or export tools
- Full compliance-grade audit reporting
- Automated testing work for this feature

## Rollout Notes

This feature should be treated as an internal administrative surface. Clarity and server-side enforcement matter more than visual complexity.

The smallest acceptable first release is:

- admin-only route
- searchable/filterable user list
- role changes for `member` and `curator`
- read-only `admin` rows
- recent audit log on the same page
