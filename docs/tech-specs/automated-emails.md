# Kintrae automated emails

As of 2026-10-19.

## Overview

Kintrae sends 17 kinds of automated email: 8 to the Kintrae team and 9 to users. All of them except sign-in codes go through [Resend](https://resend.com) from the app server. Sign-in codes are sent by Supabase Auth from its own templates.

Every app email is sent during the request that triggers it. If Resend is not configured or the send fails, the action still succeeds and the error is only logged. Team emails set Reply-To to the person who triggered them, so the team can answer by replying.

## Emails to the Kintrae team

Eight emails tell the team that something needs attention. All are English only and go to one inbox set by environment variable.

| Email                 | Sent when                                                           | Subject                                     | Reply-To                | To                                                    | Code                                                                              |
| --------------------- | ------------------------------------------------------------------- | ------------------------------------------- | ----------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------- |
| New user              | A person signs in for the first time (email code or Google/Discord) | New Kintrae user registered: {name}         | The new user            | `ADMIN_NOTIFICATION_EMAIL`                            | `notifyUserRegistration` in `app/lib/notifications/admin-notifications.server.ts` |
| Community submitted   | A signed-in user submits a new community                            | New Kintrae organization submission: {name} | Community contact email | `ADMIN_NOTIFICATION_EMAIL`                            | `notifyOrganizationSubmission` (same file)                                        |
| Ownership claim       | A user claims or challenges ownership on the claim page             | New Kintrae ownership request: {name}       | Claimant                | `ADMIN_NOTIFICATION_EMAIL`                            | `notifyOrganizationClaim` (same file)                                             |
| Community idea        | A user creates a community idea                                     | New Kintrae community idea: {title}         | Idea creator            | `ADMIN_NOTIFICATION_EMAIL`                            | `notifyCommunityIdeaCreated` (same file)                                          |
| Data-rights request   | Someone files a data-rights request                                 | New Kintrae data-rights request: {type}     | Requester               | `ADMIN_NOTIFICATION_EMAIL`                            | `notifyDataRightsRequest` (same file)                                             |
| Collaboration contact | The "join the team" form on the About page is sent                  | Kintrae collaboration contact from {name}   | Sender                  | `TEAM_JOIN_NOTIFY_EMAIL`                              | `sendTeamJoinContactEmail` in `app/lib/team/team-join.server.ts`                  |
| Support message       | The support form on the About page is sent                          | Kintrae support [{category}] from {name}    | Sender                  | `SUPPORT_NOTIFY_EMAIL`, else `TEAM_JOIN_NOTIFY_EMAIL` | `sendSupportEmail` in `app/lib/support/support.server.ts`                         |
| Error report          | A user sends a report from an error page                            | Kintrae error report [{status}] {path}      | Reporter, if given      | `SUPPORT_NOTIFY_EMAIL`, else `TEAM_JOIN_NOTIFY_EMAIL` | `sendErrorReport` in `app/lib/support/error-report.server.ts`                     |

The collaboration, support and error-report forms are rate limited per sender and globally before an email is sent.

## Emails to users

Nine emails go to the person a decision or sign-in is about. Review outcomes are written in the recipient's profile language (Portuguese or English). Sign-in codes are bilingual in one email.

The three emails that make someone a representative (claim approved, owner assigned, representative added) also say that profile completion reminders are on by default and link to profile settings (`app/lib/notifications/review-outcome-emails.ts`).

| Email                   | Sent when                                                                                             | Subject (English)                                 | Link in email                               | Code                                                                                                       |
| ----------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Sign-in code            | A person asks for a code on the login page (new or existing account)                                  | {code} é o teu código Kintrae / your Kintrae code | None; 6-digit code, valid 10 minutes        | Supabase Auth; `supabase/templates/confirmation.html` and `magic_link.html`, set in `supabase/config.toml` |
| Community approved      | A curator approves a submission                                                                       | {name} is now on Kintrae                          | The community's page                        | `notifySubmissionReviewed` in `app/lib/notifications/review-outcome-notifications.server.ts`               |
| Community rejected      | A curator rejects a submission                                                                        | Update on your Kintrae submission: {name}         | Their submissions list                      | `notifySubmissionReviewed` (same file)                                                                     |
| Claim approved          | A curator approves an ownership claim                                                                 | You now manage {name} on Kintrae                  | My organizations                            | `notifyClaimReviewed` (same file)                                                                          |
| Claim needs information | A curator asks a claimant for more information                                                        | More information needed for your claim: {name}    | My organizations; Reply-To goes to the team | `notifyClaimReviewed` (same file)                                                                          |
| Claim rejected          | A curator rejects an ownership claim                                                                  | Update on your ownership claim: {name}            | My organizations                            | `notifyClaimReviewed` (same file)                                                                          |
| Owner assigned          | A curator makes an existing user the owner of a community without one, from the ownership review page | You now manage {name} on Kintrae                  | My organizations                            | `notifyOwnershipAssigned` (same file)                                                                      |
| Representative added    | A representative or curator adds a person on the representatives page                                 | You now manage {name} on Kintrae                  | My organizations                            | `notifyRepresentativeAdded` (`review-outcome-notifications.server.ts`)                                     |
| Legal notice outcome    | A moderator records a decision on a legal notice (content report)                                     | Kintrae notice outcome — {reference}              | None; includes outcome and redress          | `notifyLegalNoticeOutcome` in `app/lib/legal/notice-notifications.server.ts`                               |

The community-approved email also says an ownership claim was opened when the submitter ticked "I represent this community". Claim emails include the curator's note when there is one.

## Configuration

App emails need `RESEND_API_KEY`; without it, nothing is sent and no error is raised. Each recipient address is optional, and a missing one silently turns that email off.

| Variable                                             | Used for                                                                          |
| ---------------------------------------------------- | --------------------------------------------------------------------------------- |
| `RESEND_API_KEY`                                     | Every app email                                                                   |
| `ADMIN_NOTIFICATION_EMAIL`                           | Inbox for the five admin notifications; Reply-To on review-outcome emails         |
| `ADMIN_NOTIFICATION_FROM_EMAIL`                      | Sender for admin notifications, review outcomes and legal notice outcomes         |
| `TEAM_JOIN_NOTIFY_EMAIL`                             | Inbox for collaboration contacts; fallback inbox for support and error reports    |
| `TEAM_JOIN_FROM_EMAIL`                               | Sender for collaboration, support and error reports; fallback sender for the rest |
| `SUPPORT_NOTIFY_EMAIL`                               | Inbox for support messages and error reports                                      |
| `SITE_URL`                                           | Base of links in review-outcome emails; the request origin is used when unset     |
| `SUPABASE_SERVICE_ROLE_KEY` or `SUPABASE_SECRET_KEY` | Looking up the recipient's email and language for review outcomes                 |

When no sender is set, emails go from `Kintrae <onboarding@resend.dev>`. Sign-in codes use the SMTP settings of the Supabase project, not these variables.

## Gaps and notes

- Ownership claims opened automatically when a submission is approved send no "New ownership request" email; the approving curator already knows.
- Removal requests (an owner asking to delete their organization) send no email, neither when filed nor when decided.
- New legal notices (content reports) send no email to the team; only the outcome email goes to the reporter.
- Team emails are English only. Failed sends are logged and never retried.
