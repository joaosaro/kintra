# Data Protection Accountability Record

Status: implemented engineering baseline; counsel and controller approval open
Version: 2026-12-28
Review date: 2026-12-16, and before any material new processing
Owner: Kintrae controller representative (legal identity must be completed before launch)

This record combines the Article 30 ROPA, data map, controller/processor map,
lawful-basis assessment, legitimate-interests assessments, DPIA, retention
schedule, and vendor/transfer register. It is an engineering accountability
record, not a Portuguese legal opinion. Portuguese counsel must approve the
Article 9 and DSA conclusions. If a DPIA owner accepts residual high risk, the
launch is blocked pending assessment of prior CNPD consultation.

Operational detail is maintained in the [browser storage register](./browser-storage-register.md),
[data-rights workflow](./data-rights-operations.md), and
[security and breach response playbook](./security-and-breach-response.md).

## System data map and roles

```mermaid
flowchart LR
  V[Visitor/member/contributor] -->|account, submissions, ideas, notices| K[Kintrae — controller]
  K -->|auth, DB, storage| S[Supabase — processor]
  K -->|transactional email| R[Resend — processor]
  K -->|manual email| M[Google Gmail — terms to confirm]
  V -->|replies to kintrae.org| C[Cloudflare Email Routing — role to confirm]
  K -->|error reports, traces| E[Sentry — processor]
  V -->|OAuth| G[Google — independent controller / processor role to confirm]
  V -->|map tiles/IP| O[OpenFreeMap + Cloudflare — role to confirm]
  V -->|address and boundary queries| P[Photon / Nominatim — independent services; role to confirm]
  K -->|lawful requests| A[Authorities / courts — recipients]
```

Kintrae determines why and how directory, membership, contribution, moderation,
and legal-notice data is processed and is therefore the controller for those
activities. Supabase and Resend act on Kintrae instructions where configured as
processors. Third-party roles, hosting regions, subprocessors, and transfer
safeguards must be confirmed contractually before launch.

## Article 30 record of processing activities

| Activity                          | Purpose                                              | Subjects and data                                                                                                   | Article 6 basis / Article 9 position                                                                                                             | Recipients and transfers                                                  | Retention                                                                                                    | Security measures                                                                                     |
| --------------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------- |
| Account and authentication        | Provide account, security, locale, and sessions      | Members; ID, name, email, avatar, locale, auth/session events                                                       | Art. 6(1)(b), requested service. No intended Art. 9 data                                                                                         | Supabase; Google OAuth. Transfer position pending vendor register         | Account life + 30 days; security events 12 months                                                            | Per-request server client, secure cookies, verified user, RLS                                         |
| Public directory                  | Publish verified civic organization information      | Organization contacts and, sometimes, identifiable representatives                                                  | Art. 6(1)(f), public-interest directory. Art. 9 data must not be inferred about people                                                           | Public internet; Supabase                                                 | While current; review annually; remove stale personal contacts within 30 days of confirmation                | Public projection, hidden coordinates removed, curator publication                                    |
| Saved entries                     | Provide private bookmarks                            | Member ID and entry ID                                                                                              | Art. 6(1)(b). Interests may be sensitive by inference                                                                                            | Supabase only                                                             | Until member removes or account + 30 days                                                                    | Owner-only RLS                                                                                        |
| Member affiliations               | Let members record/display relationships             | Member, organization, relationship, visibility, note, timestamps                                                    | Service processing: Art. 6(1)(b); any Art. 9 public/audience disclosure requires separate explicit Art. 9(2)(a) consent. Counsel review required | Selected audience only; Supabase                                          | Until withdrawal or account + 30 days; consent evidence 6 years after withdrawal subject to counsel review   | Private default, per-audience consent, suppression, audited privileged access                         |
| Community ideas and participation | Publish and coordinate member-created ideas          | Identity/display name, text, area, participation, updates/replies                                                   | Art. 6(1)(b) and 6(1)(f). Art. 9 free text prohibited unless lawful exception/explicit consent is designed                                       | Public internet or selected audience; Supabase                            | Public idea life; rejected drafts 90 days; deleted content 30 days; decision evidence 3 years                | Moderation, report flow, joiners visible only to fellow participants (opt-out), location minimization |
| Directory submissions and media   | Review proposed records and images                   | Submitter, contact, source, notes, location, files, rights attestation                                              | Art. 6(1)(f); publication of personal material assessed separately. Rights attestation is contract/evidence                                      | Curators; Supabase Storage; public only after approval                    | Pending/rejected 12 months; approved provenance while published + 3 years; replaced files 30 days            | Signed URLs, restricted storage, signature validation, re-encoding, EXIF removal, curator review      |
| Ownership claims                  | Verify representatives                               | Identity, role, organization email, verification evidence                                                           | Art. 6(1)(f) fraud and authority verification                                                                                                    | Curators; Supabase; Resend notification                                   | Rejected/withdrawn 12 months; approved claim life + 3 years                                                  | Restricted RLS, curator decision                                                                      |
| Team enquiries                    | Respond to volunteer/team requests                   | Name, email, interests, message                                                                                     | Art. 6(1)(b) pre-contract steps and 6(1)(f) for follow-up                                                                                        | Kintrae team; Supabase/Resend                                             | Unsuccessful enquiry 6 months; successful relationship under account/HR schedule                             | Need-to-know access, no special-category solicitation                                                 |
| Transactional notifications       | Alert admins and users of workflow events            | Names, emails, workflow summary, identifiers                                                                        | Art. 6(1)(b), 6(1)(c), and 6(1)(f) depending on notice                                                                                           | Resend and intended recipient; transfer position pending                  | Provider delivery logs 30 days target; application audit per source workflow                                 | Minimized body, secrets server-only, no hidden coordinates/tokens                                     |
| Maps and geocoding                | Display map and resolve user-requested places        | IP/referer at providers; typed address or boundary query                                                            | Art. 6(1)(b) requested feature / 6(1)(f), balancing below                                                                                        | OpenFreeMap/Cloudflare, Photon, Nominatim                                 | Provider-dependent; Kintrae does not intentionally retain client queries                                     | Attribution, query minimization, do not send confidential data; proxy review open                     |
| Session replay                    | Find and fix confusing parts of the site             | Visitors who allow it; pages, clicks, scrolling, device and network metadata; typed text and private details masked | Art. 6(1)(a) consent and ePrivacy. Pages viewed may allow Art. 9 inference; counsel review required                                              | PostHog Cloud EU                                                          | 30 days (PostHog project setting)                                                                            | Opt-in, masking, no identification, limited project access                                            |
| Moderation and legal notices      | Receive reports and make defensible decisions        | Reporter contact, URLs, allegations, affected-user data, reasons, redress, audit                                    | Art. 6(1)(c) where law requires; otherwise 6(1)(f). Art. 9 may occur in allegations and is restricted                                            | Curators, affected user/reporter where required, authorities where lawful | Decision and audit 3 years after closure; preserve longer only for live claim/legal hold                     | Public insert/no public read, curator RLS, reason fields, append-only audit events                    |
| Security and incident response    | Prevent abuse, investigate incidents, protect claims | IP and request metadata at infrastructure; access/error/security logs                                               | Art. 6(1)(c) and 6(1)(f)                                                                                                                         | Hosting/security processors; authorities if legally required              | Routine logs 90 days; incident evidence 3 years or legal hold                                                | Least privilege, redaction, no raw form bodies/tokens/hidden coordinates                              |
| Legal requests and data rights    | Verify and answer rights/authority requests          | Identity evidence, request, search results, correspondence, decision                                                | Art. 6(1)(c); 6(1)(f) for claims defense                                                                                                         | Requester, counsel, competent authority                                   | Request file 3 years after closure; minimal objection/suppression evidence 6 years subject to counsel review | Identity proportionality, secure delivery, case audit, third-party redaction                          |
| Outreach: service messages        | Check listings, follow up, help representatives      | Representatives; contact, source, correspondence                                                                    | Art. 6(1)(b) where requested; otherwise 6(1)(f), LIA below                                                                                       | Google (Gmail), Cloudflare (inbound routing), recipient                   | Unresponsive lead 6 months                                                                                   | Individual sending, sender identity, stop route                                                       |
| Outreach: optional invitations    | Invite communities to share, take part, be featured  | Representatives; contact, classification, consent evidence, objection                                               | Organisations with legal personality: 6(1)(f), Lei 41/2004 art. 13-A(2). People and informal groups: 6(1)(a), art. 13-A(1). Counsel review open  | Google (Gmail), Cloudflare (inbound routing), recipient                   | Unresponsive lead 6 months; consent evidence and suppression entry minimal, while needed                     | DGC list check, individual sending, suppression register                                              |

## Lawful-basis and legitimate-interest assessments

Consent is not a catch-all basis. It is reserved for genuinely optional audience
disclosure and any explicit Article 9 disclosure. Core account and requested
features use contract/requested-service necessity only to the extent objectively
needed. Legal obligations are mapped to a named obligation in each case record.

### Directory publication LIA

- Purpose: make reliable civic organizations discoverable and correctable.
- Necessity: publish organizational facts, not internal submissions or hidden
  locations; personal contacts are used only when needed.
- Balance: contributors and public representatives can reasonably expect factual
  directory use, but sole operators and volunteers may not. Controls are curator
  review, source/provenance, correction route, contact minimization, and prompt
  removal. Outcome: provisionally permissible; re-run for sensitive labels.

### Moderation and platform-safety LIA

- Purpose: prevent illegal, unsafe, fraudulent, or policy-violating content and
  defend fair decisions.
- Necessity: precise reports, restricted evidence, and reasoned audit records are
  less intrusive than general monitoring.
- Balance: allegations can be sensitive and reputationally harmful. Controls are
  no public report reads, least-privilege curators, neutral status language,
  evidence checks, redress, and fixed retention. Outcome: provisionally
  permissible, with legal-obligation basis used where a specific duty applies.

### Community contact LIA

- Purpose: keep listings accurate, and make local communities known through a
  free, non-commercial directory.
- Necessity: a short one-to-one email to a published organisation address is the
  least intrusive way to reach a representative.
- Balance: an organisation can expect a factual message about its public listing.
  Volunteers using a personal address may not expect invitations, so those need
  consent. Controls: separate message kinds, source record, stop route, free
  refusal with no effect on the listing, suppression, six-month review. Outcome:
  provisionally permissible; counsel review open. Rules:
  [outreach email rules](./outreach-email-rules.md).

### Mapping/geocoding LIA

- Purpose: let a person locate organizations and propose accurate records.
- Necessity: provider requests currently expose network/request data and typed
  location queries; self-hosting or a minimizing proxy may reduce exposure.
- Balance: ordinary place queries are low risk, but a home/shelter address can be
  sensitive. Controls: warning/minimization, no confidential query rule, and a
  proxy decision before broad launch. Outcome: acceptable only for non-sensitive
  searches pending vendor review.

## DPIA

The combined processing of identity, civic/political/religious context,
participation, and location is likely high risk. A full DPIA is therefore used
rather than relying on a negative screening outcome.

| Scenario                                             | Initial risk | Controls                                                                                        | Residual risk                                     | Owner             | Review/evidence                               |
| ---------------------------------------------------- | ------------ | ----------------------------------------------------------------------------------------------- | ------------------------------------------------- | ----------------- | --------------------------------------------- |
| Audience error exposes affiliation                   | Critical     | Private default, separate audience consent, owner exclusion, RLS tests                          | Medium                                            | Product + privacy | Quarterly; consent/RLS test report            |
| Small-count re-identification                        | High         | Suppress named lists and sensitive counts below documented threshold                            | Medium                                            | Product           | Before affiliation display launch             |
| Political/religious inference                        | Critical     | No inference from general values; primary/two-source editorial standard; disputed-label hold    | Medium                                            | Editorial lead    | Every sensitive classification + annual audit |
| Hostile organization/user targets a person           | Critical     | No owner access to private affiliation; report/escalation; block abusive claims                 | Medium                                            | Safety lead       | Quarterly abuse exercise                      |
| Stalking/doxxing or hidden-location compromise       | Critical     | Server-side public projection, approximate labels, no coordinates in logs/public API            | Medium                                            | Engineering       | CI negative tests + quarterly API probe       |
| Child posts image/location                           | Critical     | Chosen age model, guardian consent for child images, no sensitive child location, fast takedown | High until age gate and counsel approval          | Product + counsel | Launch blocker; review 2026-09-30             |
| Moderator over-access or misuse                      | High         | Role table, least privilege, audit events, access review                                        | Medium                                            | Security          | Quarterly access review                       |
| Third-party/authority overreach                      | High         | Verify authority and scope, log disclosure, counsel escalation, minimize response               | Medium                                            | Controller        | Per request + annual exercise                 |
| Ownership-claim abuse                                | High         | Organization email/evidence, curator review, challenge history                                  | Medium                                            | Moderation        | Quarterly fraud sample                        |
| Inaccurate public source                             | High         | Provenance, curator review, correction route, review date                                       | Medium                                            | Editorial lead    | Annual/staleness review                       |
| False legal notice or coordinated reporting          | High         | Good-faith statement, exact URL/reasons, human decision, redress, no automatic removal          | Medium                                            | Moderation        | Quarterly sample                              |
| Breach of affiliations, reports, or hidden locations | Critical     | RLS, secret separation, logging limits, incident plan, backups, notification assessment         | High until incident/restore exercise is evidenced | Security          | Launch blocker; 2026-09-30                    |

Residual high-risk items block the affected feature. The controller must record
whether planned controls reduce them; if high risk remains, counsel must assess
GDPR Article 36 prior consultation with CNPD before processing begins.

## Vendor and transfer register

| Vendor/service           | Data and role                                                                         | Region/transfer mechanism                                                                                  | Contract/evidence                                                  | Status/owner               |
| ------------------------ | ------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------- |
| Supabase                 | Auth, database, files; processor                                                      | Confirm project region, subprocessors, and any third-country support; document adequacy/SCCs as applicable | DPA, TOMs, subprocessor list, deletion/backup terms                | Open — engineering/privacy |
| Resend                   | Names, emails, minimized workflow mail; processor                                     | Confirm sending/log region and transfers                                                                   | DPA, SCC/adequacy basis, subprocessor and retention settings       | Open — operations          |
| Google Gmail             | Manual outreach: addresses, message content, replies                                  | Account type and transfer mechanism not confirmed                                                          | A consumer account carries no Article 28 processor terms           | Open — controller          |
| Cloudflare Email Routing | Inbound mail to `kintrae.org`: sender, recipient, content in transit                  | Confirm processing locations and transfers                                                                 | DPA, subprocessor list, log retention                              | Open — controller          |
| Google OAuth             | Login identifiers; role depends on configuration                                      | Confirm regional/transfer terms                                                                            | OAuth terms, privacy notice, controller/processor analysis         | Open — privacy             |
| OpenFreeMap / Cloudflare | IP, referer, map requests; role to confirm                                            | Confirm edge processing/transfers                                                                          | Terms, privacy, attribution, retention                             | Open — engineering         |
| Photon                   | Typed geocoding queries and network data; role to confirm                             | Public service deployment must be identified                                                               | Policy/terms, rate limits, no sensitive data; proxy decision       | Open — engineering         |
| OpenStreetMap Nominatim  | Boundary/location queries and network data; independent service                       | Provider infrastructure; confirm                                                                           | Usage policy, attribution, identifying request, query minimization | Open — engineering         |
| Sentry                   | Error reports, traces, server warning/error logs, pseudonymous account IDs; processor | EU data region (`de.sentry.io`, Frankfurt); confirm subprocessors and any third-country support            | DPA, subprocessor list, event retention; IP storage disabled       | Open — engineering/privacy |

No vendor is approved merely by appearing here. Launch evidence must include the
contract/terms version, region, subprocessor list, deletion/return terms,
security measures, transfer basis, and owner sign-off.

## Approval record

- Controller identity and sign-off: **open**
- Portuguese counsel — Article 9 bases and consent design: **open**
- Portuguese counsel — outreach bases, direct-marketing classification and consent: **open**
- Portuguese counsel — DSA classification/contacts/exemptions: **open**
- DPIA residual-risk acceptance: **open**
- CNPD prior-consultation decision (if residual high risk remains): **open**

Primary sources: [GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj),
[CNPD ROPA guidance](https://www.cnpd.pt/organizacoes/outras-obrigacoes/registo-de-atividades-de-tratamento/),
[CNPD DPIA guidance](https://www.cnpd.pt/organizacoes/outras-obrigacoes/avaliacao-de-impacto/),
and [Portuguese Law 58/2019](https://diariodarepublica.pt/dr/detalhe/lei/58-2019-123815982).
