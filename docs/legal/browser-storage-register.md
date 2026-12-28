# Browser Storage Register

Status: implemented inventory
Version: 2026-12-28
Owner: engineering and privacy
Review: before every production release that changes browser storage or third-party scripts

Kintrae uses only storage needed to provide authentication or remember a choice
made by the visitor. It does not use advertising, device fingerprinting, or
cross-site tracking. The only optional processing is session replay, which asks
first; see below.

## Analytics

Kintrae uses PostHog Cloud EU (Frankfurt) for aggregate audience measurement:
page views and a small set of named events that carry no personal data:
sign-in steps (`login_email_requested`, `login_code_verified`,
`login_code_failed`), outcomes (`organization_shared`,
`organization_submitted`), and use of the sign-up prompts (`join_prompt_shown`,
`join_prompt_dismissed`, `sign_in_prompt_clicked`). PostHog is configured with `persistence: "memory"`,
so it sets no cookies and writes nothing to local or session storage; a visitor
is not recognised across page loads. Visitors and accounts are never identified
(no `identify`, email, name, or user id), autocapture and surveys
are disabled, search text (`q`, `next`) is masked in page addresses, page titles are not sent, and it runs in production builds only. Retention follows
the PostHog project setting; keep it at the shortest period that serves the
purpose. Lawful basis: legitimate interest (Art. 6(1)(f)), with no device
access, so no ePrivacy consent is required. Re-run this assessment before
enabling autocapture, identification, or persistent storage.

### Session replay

PostHog session replay records pages, clicks, and scrolling on every route, only
after the visitor chooses Allow in the replay banner. Lawful basis: consent
(Art. 6(1)(a) and ePrivacy). Both answers have equal weight, nothing is recorded
before an answer, and Recording choice in the footer changes it at any time.
Declining or withdrawing stops recording immediately in every open tab.

Typed text is masked. Rendered emails, member names, private messages, claims,
reports, and unpublished details carry `data-replay` markers; page queries,
request bodies, headers, and console logs are not recorded. The rules are in
`app/lib/replay-privacy.ts` and the choice in `app/lib/replay-choice.ts`.

PostHog keeps recordings for 30 days, set in the project's replay settings. The
owner confirmed on 2026-12-24 that they are the only
member of the PostHog organization, and that recording is still off. Changing the
period affects only new recordings and needs an update here and in the public
notice.

Before enabling session recording in the PostHog project: replace the DPA, which
names the project Kintrae and not the person responsible for it, publish the
controller's name and contact, and have qualified counsel confirm this
assessment.

### Vercel Web Analytics

Kintrae also uses Vercel Web Analytics as a redundant page-view count, so
audience figures survive a PostHog outage or misconfiguration. The script and
its collection endpoint are served first-party from the Kintrae domain
(`/_vercel/insights/*`); it sets no cookies and writes nothing to local or
session storage. Vercel derives a short-lived visitor hash from the request
that resets daily and is not stored on the device. Only page views are sent (no
custom events, identifiers, or form data), and it runs in production builds
only. Lawful basis and ePrivacy position are the same as for PostHog.

| Name                                          | Provider and mechanism    | Purpose                                                           | Duration                                                  | Classification                                           |
| --------------------------------------------- | ------------------------- | ----------------------------------------------------------------- | --------------------------------------------------------- | -------------------------------------------------------- |
| `kintrae_locale`                              | Kintrae, HTTP-only cookie | Remember the selected language                                    | 1 year                                                    | Strictly necessary for the requested language preference |
| `sb-<project>-auth-token` and numbered chunks | Supabase, cookies         | Maintain and refresh a signed-in session                          | Up to 400 days, refreshed during use; removed on sign-out | Strictly necessary when the visitor requests sign-in     |
| `kintra.discovery.locationFilter.v2`          | Kintrae, local storage    | Restore the last selected discovery region, city, or neighborhood | Until browser data is cleared or the key changes          | User-requested preference                                |
| `kintrae:discovery-intro:v1`                  | Kintrae, local storage    | Remember that the discovery introduction was dismissed            | Until browser data is cleared or the key changes          | User-requested preference                                |
| `kintrae:profile-nudge:v1`                    | Kintrae, local storage    | Remember that the profile name and picture tip was closed         | Until browser data is cleared or the key changes          | User-requested preference                                |
| `kintrae:join-prompt:v1`                      | Kintrae, local storage    | Remember that the sign-up invitation was closed                   | Until browser data is cleared or the key changes          | User-requested preference                                |
| `kintrae:replay-choice:v1`                    | Kintrae, local storage    | Remember whether the visitor allowed session replay               | Until the answer changes or browser data is cleared       | Strictly necessary to respect the choice                 |

The local-storage records contain no account identifier and are not sent to
Kintrae. The sign-up invitation counts the community profiles opened during the
current page load in memory only; that count is never written to the device. The location preference is a named public area, not precise device
location. Kintrae does not request browser geolocation permission.

## External Requests

OpenFreeMap/Cloudflare receives map requests; Photon receives typed address
queries; OpenStreetMap Nominatim receives boundary queries; Supabase receives
authentication, database, and storage requests; Google receives OAuth requests
only when that sign-in method is selected. Sentry (EU region) receives error
reports and sampled performance traces from the browser when a DSN is
configured; the SDK sets no cookies, writes nothing to local or session storage,
sends no user identity, and Session Replay is off. Re-run this assessment before
enabling Replay, the feedback widget, or user identification. These requests may expose ordinary
network metadata. Sensitive or confidential addresses must not be entered into
geocoding fields.

## Release Gate

`npm run compliance:check` checks dependencies and application source for known
analytics and cross-site tracking services; PostHog (`posthog-js`) and Vercel
Web Analytics (`@vercel/analytics`) are the assessed exceptions, described
above. It runs automatically before the
production build. Adding optional analytics or tracking requires a documented
purpose, lawful basis, vendor/transfer review, retention period, consent design
where required, and an update to this register before the gate is changed.
