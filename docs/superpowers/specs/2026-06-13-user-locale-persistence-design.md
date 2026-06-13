# User Locale Persistence Design

## Goal

Persist language preference per authenticated user in the database while preserving the current localized URL structure and keeping guest behavior lightweight.

## Scope

This change applies to locale selection and request-time locale resolution:

- Signed-in users save language preference to `profiles.locale`.
- Signed-out visitors continue using the existing locale cookie.
- Explicit `/:language/...` URLs remain authoritative for the current request.

This change does not alter translation resources, route structure, or add profile UI for editing locale directly.

## Current State

The application already stores a `locale` column on `public.profiles` with RLS and an authenticated self-update policy. The current language switch route writes only the `kintra_locale` cookie, while request-time locale resolution uses this precedence:

- URL path locale
- Cookie locale
- Profile locale
- `Accept-Language`
- Default locale

The root route also mirrors the active locale into `localStorage`, but that value is not part of server-side resolution.

## Required Behavior

For signed-in users, changing language via the existing switcher must update `profiles.locale` immediately so the preference becomes their default across devices and future sessions.

For signed-out visitors, changing language must continue to persist via cookie only.

When a request URL contains `/:language/...`, that locale must control the response for that request even if it differs from the saved profile locale. The saved profile locale is only a fallback when the request path does not specify a locale.

## Route Behavior

The existing `/locale/:locale` route remains the entry point for language switching.

On each request to that route:

- Validate the requested locale as today.
- Build the localized redirect destination from `next`.
- Create a Supabase server client and check whether an authenticated user exists.
- If a user exists, update that user's `profiles.locale` to the requested locale before redirecting.
- If no user exists, set the `kintra_locale` cookie before redirecting.

For authenticated users, setting the cookie is optional convenience state, not the source of truth. The implementation should treat `profiles.locale` as the durable preference.

## Locale Resolution

Keep the current resolution model centered on explicit URL choice:

- URL path locale wins for the current request.
- Guest cookie remains the next fallback.
- Saved `profiles.locale` remains the authenticated default when no path locale is present.
- `Accept-Language` remains the final client hint before the hard default.

No redirect should occur just because the request URL locale differs from the saved profile locale.

## Data And Security

No schema migration is required unless implementation reveals an unexpected policy gap.

The existing `profiles` table already grants authenticated users `update (display_name, avatar_url, locale)` and already has a matching update policy restricted to `auth.uid() = id`. The design relies on that existing ownership model and does not expand access.

## Client Changes

Remove the `localStorage` write from the root route component because it is no longer part of preference persistence and has no effect on server locale resolution.

No change is required to the language switcher UI beyond continuing to target `/locale/:locale`.

## Failure And Fallback Behavior

If the authenticated profile update fails during locale switching, the route should fail visibly rather than silently pretending the preference was saved. The redirect should only represent a completed preference change.

If no authenticated user is present, cookie-based guest behavior remains the fallback path.

If a signed-in user later visits an explicit localized URL that differs from their saved locale, the request still renders that explicit locale without rewriting the saved preference unless they use the switcher.

## Verification

- Verify a signed-out visitor switches language and receives the expected cookie-backed redirect behavior.
- Verify a signed-in user switches language and `profiles.locale` is updated.
- Verify a signed-in user sees the saved locale on a later request without a locale-bearing path fallback conflict.
- Verify an explicit `/:language/...` URL still renders that locale even when it differs from `profiles.locale`.
- Verify locale switching preserves the `next` destination behavior.
- Run ESLint with no errors or warnings.
- Run TypeScript checks.
- Run the production build.
