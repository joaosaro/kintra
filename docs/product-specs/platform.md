# Platform

## Authentication

Kintra currently uses Google sign-in through Supabase Auth.

Implemented capabilities:

- Google OAuth sign-in
- Safe redirect back to the requested route after sign-in
- Logout
- Auth-aware navigation
- User profile page with name, email, and assigned role
- Role-aware navigation for member, curator, and admin users

Current constraint:

- Google is the only implemented sign-in method

## Localization and Routing

Localization is part of the shipped product surface.

Implemented capabilities:

- Portuguese and English UI support
- Locale-aware routes under `/:language`
- Locale switching that preserves destination path
- Localized metadata
- Redirects from legacy unlocalized routes into localized routes

## Editorial Pages

Kintra includes static editorial pages that explain purpose and inclusion logic.

Implemented pages:

- About / manifesto page
- FAQ explaining spaces, initiatives, and exclusion criteria

## What Matters Product-Wise

- Localization is not a future feature; it already shapes route structure and
  navigation
- Authentication is necessary for saving and contributing
- Editorial framing is part of the product, not just supporting content
