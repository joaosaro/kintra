# Google OAuth Authentication Design

## Goal

Add Google-only authentication through Supabase Auth, preserve the user's
original internal destination, and expose verified signed-in state in the
site header.

## Scope

This work includes:

- A dedicated `/login` page with one Continue with Google action
- A server route that initiates Google OAuth
- A callback route that exchanges the authorization code for a cookie-backed
  Supabase session
- Verified root-level user loading
- A signed-in account control with Google profile details
- POST-only sign-out
- Safe internal return-path handling
- User-facing OAuth errors

This work excludes:

- Additional identity providers
- Email/password or magic-link authentication
- Account settings or profile editing
- An application profile database table
- Authorization roles or protected product workflows
- Account deletion or provider unlinking

## Architecture

The OAuth flow is server-owned and uses the existing per-request Supabase SSR
client. Dedicated route modules keep initiation, callback handling, login UI,
and sign-out behavior separate.

Routes:

- `GET /login`: render the Google-only login page.
- `GET /auth/google`: validate the requested return path, call
  `signInWithOAuth`, and redirect to Google's authorization URL.
- `GET /auth/callback`: validate the return path, exchange the OAuth code for
  a session, propagate all Supabase `Set-Cookie` headers, and redirect to the
  destination.
- `POST /logout`: sign out through Supabase, propagate cleared auth cookies,
  and redirect to `/`.

The root loader creates a fresh Supabase server client for every request and
calls `auth.getUser()`. The returned verified user is reduced to the fields the
header needs and exposed through root loader data.

## Return Paths

Authentication entry points accept an optional `next` value. A shared helper
accepts only same-origin path values that:

- start with exactly one `/`;
- do not start with `//`;
- do not contain a scheme or host;
- resolve to an application-internal path.

Invalid or missing values fall back to `/`. The validated destination is
carried through the OAuth flow and used after a successful callback.

## Login Experience

The `/login` page presents:

- Kintra branding and a concise explanation of why authentication is needed;
- one Continue with Google button;
- a link back to discovery;
- a user-safe error message when OAuth initiation or callback fails.

The Google action links to `/auth/google` with the validated `next` query
parameter. The page does not initialize a browser Supabase client.

If an already authenticated user visits `/login`, the loader redirects them to
the validated destination.

## Header Experience

Anonymous visitors see the existing Account button, now linking to `/login`
with the current pathname and query string as `next`.

Authenticated users see:

- their Google profile photo when available;
- their Google display name, with email as fallback;
- a compact account menu;
- a POST form containing a Sign out button.

The header receives the verified user view model through route loader data. It
does not read browser auth state or trust user metadata for authorization.
Google display metadata is presentation-only.

## Supabase OAuth Configuration

Supabase Auth must have the Google provider enabled with a Google OAuth client
ID and secret. The Google OAuth client must allow Supabase's provider callback
URL:

`https://<project-ref>.supabase.co/auth/v1/callback`

Supabase URL configuration must allow each application callback URL used by
the project, including local development and deployed environments:

- `http://localhost:5173/auth/callback`
- the deployed origin followed by `/auth/callback`

The application uses only the public Supabase URL and publishable key. Google
client secrets and Supabase secret or service-role keys are never exposed to
the browser.

## Cookie Propagation

Every route using `createSupabaseServerClient` returns the helper's response
headers. This is required because Supabase may refresh, create, or clear
multiple cookies during `getUser`, code exchange, or sign-out.

Redirect responses merge the Supabase headers rather than constructing a
fresh response that drops them.

## Error Handling

- OAuth initiation failure redirects to `/login?error=oauth_start_failed`.
- Missing callback code redirects to
  `/login?error=missing_oauth_code`.
- Code-exchange failure redirects to
  `/login?error=oauth_callback_failed`.
- Login renders fixed user-safe messages from recognized error codes and
  ignores arbitrary error text.
- Server logs may retain the underlying Supabase error during development, but
  credentials, tokens, and authorization codes are never logged.
- Sign-out redirects to `/` even if the remote sign-out request fails, while
  still returning any cookie-clearing headers Supabase produced.

## Testing

Tests focus on the authentication security boundary and route behavior:

- the return-path helper accepts internal paths and rejects external or
  protocol-relative destinations;
- the root loader exposes only verified user presentation fields;
- authenticated visitors are redirected away from `/login`;
- OAuth initiation uses Google, the correct callback URL, and the validated
  destination;
- callback success exchanges the code, preserves Supabase cookie headers, and
  redirects correctly;
- callback failures map to fixed login error codes;
- logout accepts POST, signs out, preserves cookie headers, and redirects;
- the header renders anonymous and authenticated account states.

The full project test suite, typecheck, production build, and a local browser
smoke test must pass. A complete live Google OAuth round trip additionally
requires valid Google provider credentials and redirect configuration in the
connected Supabase project.

## Security Notes

- `auth.getUser()` is the identity verification boundary.
- Google `user_metadata` is used only for display name and avatar.
- Authorization decisions must not use user-editable metadata.
- Service-role and secret keys remain server-only and are unnecessary for this
  flow.
- Sign-out is POST-only.
- Return destinations are validated before every redirect.
