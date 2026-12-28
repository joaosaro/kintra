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
use a role-restricted area, Kintrae sends them to the sign-in page. They can
sign in with a 6-digit code sent to any email address, or with Google or
Discord, all through Supabase Auth. Signing in with an email code for the first
time creates the account, and the response never reveals whether an address
already has one. Identities with the same verified email resolve to the same
user. After sign-in, the app returns them only to a safe destination
inside the product. Logout removes the authenticated session from the app
experience.

The sign-in page names the reason when the visitor arrived from adding a
community, from a profile's people panel, or from the invitation below.

Signed-out visitors who open a third different community profile in one visit
see one small invitation to create an account, floating at the edge of that
profile. It never blocks the page or takes focus. Closing it is remembered in
that browser. The count of profiles opened is held in memory for the current
page load and is never stored or sent.

A signed-in user can see their profile page with name, email, assigned role,
saved organizations, and member affiliations. Navigation adapts for member,
curator, and admin roles.

The top navigation holds the product entry points: Communities, Ideas, Saved,
Add, the account (sign-in or profile menu), and a compact PT / EN language
switcher. A full-width site footer on every localized page has a Kintrae
column linking to each About page tab (`/about?tab=…`) plus Kintrae's
Instagram, and every policy page grouped into Legal and Transparency columns. On
the discovery pages (home and `/organizations`) the list and map fill the viewport,
so the footer is only reached once the results list has been scrolled to its
end.

Current constraint: there are no passwords or magic links. Email codes are sent
by Supabase Auth through Resend SMTP from `no-reply@mail.kintrae.org`, using the
bilingual templates in `supabase/templates/`.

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
