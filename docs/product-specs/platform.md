# Platform

## Public Visitor Platform Journey

Public visitors interact with the bilingual product surface first. Portuguese
and English are not supporting details; they shape discovery, profiles,
editorial pages, account flows, and navigation continuity.

The About and FAQ pages provide editorial framing for what belongs in Kintrae,
how spaces and initiatives are understood, and which kinds of entities are out
of scope.

## Authentication Journey

When a visitor tries to save, mark a personal affiliation, contribute, claim, or
use a role-restricted area, Kintrae sends them through Google sign-in with
Supabase Auth. After sign-in, the app returns them only to a safe destination
inside the product. Logout removes the authenticated session from the app
experience.

A signed-in user can see their profile page with name, email, assigned role,
saved organizations, and member affiliations. Navigation adapts for member,
curator, and admin roles.

Current constraint: Google is the only implemented sign-in method.

## Product Boundaries

- Localization is not a future feature; it already shapes route structure and
  navigation
- Authentication is necessary for saving and contributing
- Authentication is necessary for member affiliations, and members control
  whether a connection is private or visible to signed-in members on the
  organization page
- Editorial framing is part of the product, not just supporting content
- Role-aware navigation should reveal appropriate operational entry points
  without exposing restricted actions to the wrong clients
