# User Profile Page Design

## Goal

Add a protected, read-only profile page where a signed-in user can view their
name, email address, and application role.

## Scope

This work includes:

- A protected `GET /profile` route
- A server loader that verifies the current Supabase user
- Profile and role loading from the existing database tables
- A read-only account summary containing name, email, and role
- A link from the signed-in header account menu to `/profile`
- Login redirection that returns anonymous visitors to `/profile`

This work excludes:

- Editing the display name
- Changing the email address
- Changing roles
- Avatar management
- Password, provider, or account-management controls
- Public user profiles

## Route And Authentication

The `/profile` route is server-rendered and protected by its loader. The loader
creates a per-request Supabase server client and calls `auth.getUser()` as the
identity verification boundary.

If there is no verified user, the loader redirects to:

`/login?next=%2Fprofile`

The existing login flow validates the internal return path and sends the user
back to `/profile` after successful authentication.

Every loader response and redirect returns the headers produced by the
Supabase server client so refreshed or cleared session cookies are preserved.

## Profile Data

For an authenticated user, the loader reads:

- `profiles.display_name`, filtered by the verified user's ID
- `user_roles.role`, filtered by the verified user's ID
- `auth.users.email`, from the verified Supabase user returned by
  `auth.getUser()`

The page does not use Google `user_metadata` for the role. Role values are
validated against the existing `member`, `curator`, and `admin` application
roles before rendering.

The existing database trigger creates profile and role records for new users
and the migration backfills existing users. A missing profile or invalid role
is treated as an application data error and produces a server error response
rather than presenting potentially misleading account information.

## Page Experience

The page uses the existing site header in profile mode and follows the
project's established typography, spacing, border, and color system.

The main content contains:

- A small `Your account` eyebrow
- A `Profile` page heading
- A concise explanation that the information is currently read-only
- A single account card with labeled rows for Name, Email, and Role

Database role values are displayed as human-readable labels:

- `member` becomes `Member`
- `curator` becomes `Curator`
- `admin` becomes `Admin`

Email is displayed as text rather than an editing control. The fields do not
use disabled form inputs because the page has no form behavior.

## Header Integration

The signed-in account menu adds a `View profile` link to `/profile`. The
existing identity summary and POST-only sign-out action remain available.

Anonymous header behavior is unchanged. The account menu is not replaced by a
direct profile link, preserving access to sign-out.

## Error Handling

- An unauthenticated request redirects to login with `/profile` as `next`.
- A failed identity lookup is handled as unauthenticated.
- A failed or missing profile query returns a server error response.
- A failed or missing role query returns a server error response.
- An unrecognized role value returns a server error response.
- Raw Supabase errors and user identifiers are not rendered to the browser.

The root error boundary presents the resulting generic error response.

## Testing

Tests cover:

- the profile presentation component renders name, email, and a formatted role;
- the `/profile` loader redirects anonymous users to login with the correct
  return path;
- the loader returns the verified user's profile name, email, and role;
- the loader rejects missing profile data and invalid roles;
- the signed-in header account menu links to `/profile`;
- existing anonymous header and sign-out behavior remain intact.

Verification includes the focused tests, full test suite, typecheck, production
build, and a browser smoke test of the authenticated page when a valid local
Supabase session is available.

## Security Notes

- `auth.getUser()` remains the trusted identity boundary.
- Queries are scoped to the verified user's ID and remain protected by the
  existing row-level security policies.
- Email comes from the authenticated user object.
- Role comes only from `user_roles`, never from user-editable metadata.
- The page is read-only and introduces no mutation endpoint.
