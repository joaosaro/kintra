# Kintrae Legal Gap Assessment

Kintrae is not legally launch ready in its present repository state for member affiliations and immediate public user content. The project shows serious privacy and safety intent, but two implementation choices defeat that intent: anonymous database access appears capable of returning fields that the application later masks, and affiliation data that can reveal civic, political, religious, migrant or support relationships defaults to disclosure to other members. These are fixable design defects, not a judgment that the project is fundamentally unsound.

The fair conclusion is therefore conditional. Public directory browsing can be brought to an acceptable baseline quickly if the database exposure is closed and basic legal information is published. Features involving affiliations, public ideas, uploaded media and organization claims should remain gated until the lawful basis, transparency, moderation, minors and data-rights controls described below are in place. No evidence reviewed proves that an unauthorized person has actually accessed data or that every missing governance document is absent outside the repository.

This is an independent repository-based compliance assessment, not a formal legal opinion or representation before the CNPD, ANACOM or a court. Portuguese counsel should validate the final controller identity, organizational form, terms, special-category lawful basis and Digital Services Act classification before production launch.

## Executive decision

| **Decision area**   | **Assessment**                | **Recommended position**                                                      |
| ------------------- | ----------------------------- | ----------------------------------------------------------------------------- |
| Overall             | Material gaps                 | Do not launch sensitive member or public-posting features unchanged           |
| Public directory    | Conditionally viable          | Patch the public data boundary first; publish legal and privacy information   |
| Member affiliations | High risk                     | Default to private and use explicit, granular disclosure controls             |
| Community ideas     | Hosting and moderation duties | Add notice-and-action, reasons, terms, age safeguards and incident playbooks  |
| Governance          | Not evidenced                 | Complete ROPA, retention schedule, vendor review and DPIA before broad launch |

## Priority findings

| **Priority** | **Gap**                                     | **Why it matters**                                                                      | **Target**          |
| ------------ | ------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------- |
| P0           | Raw public database exposure                | May bypass location masking and expose internal metadata                                | Immediate           |
| P0           | Sensitive affiliations disclosed by default | May reveal Article 9 beliefs or associations without valid explicit choice              | Before use          |
| P1           | No privacy notice or controller identity    | Core GDPR and Portuguese online-service transparency is not evidenced                   | Before launch       |
| P1           | No usable DSA notice-and-action path        | Immediate public ideas make hosting rules likely relevant                               | Before public ideas |
| P1           | No minors policy or age path                | Public identity and local participation can create heightened child risk                | Before public ideas |
| P1           | DPIA and ROPA not evidenced                 | Sensitive affiliations and linked identity/location data require accountable assessment | Before use          |
| P2           | Retention and rights workflow absent        | Deletion, objection, restriction and access cannot rely on ad hoc admin action          | 30 days             |
| P2           | Processor and transfer diligence absent     | Supabase, Google, Resend and map/geocoding vendors receive data or requests             | 30 days             |
| P2           | Upload and editorial rights terms absent    | Photos, names and classifications create IP, image and reputation risk                  | 30 days             |
| P2           | Security governance not evidenced           | RLS alone does not satisfy risk-based security or breach response                       | 30–60 days          |
| P3           | Storage and outreach rules undocumented     | Preference storage and outreach require proportionate disclosure and controls           | 60 days             |
| P3           | Accessibility scope should be recorded      | Likely good practice rather than a present EAA duty for this free directory             | Roadmap             |

## Scope and method

The assessment covers the React Router application, product and technical specifications, Supabase migrations, authentication and account flows, organization submissions and ownership claims, member affiliations, community ideas, email notifications, media uploads, mapping, geocoding, browser storage and the outreach list. The legal cutoff is 8 September 2026. The baseline is EU law directly applicable in Portugal and Portuguese implementing or sector-specific law.

The review did not include the deployed Supabase project, hosting configuration, production logs, organization constitution, insurance, processor contracts, Google/Supabase/Resend account settings, employee or volunteer agreements, incident records, or a live accessibility test. A repository silence is classified as “not evidenced”, not as proof that no off-repository control exists. Ratings combine legal likelihood, sensitivity, scale, ease of exploitation and likely impact.

## Legal framework

The principal rules considered are:

- The General Data Protection Regulation, especially Articles 5, 6, 8, 9, 12–22, 25, 28, 30, 32–35, 44–49 and 77. <sup>[1]</sup>

- Portuguese Law 58/2019, including the age of 13 for consent-based information-society services and the requirement to destroy or anonymize data when its purpose ends. <sup>[2]</sup>

- Portuguese Law 41/2004 for terminal storage and access, and unsolicited electronic marketing. <sup>[6]</sup><sup>[13]</sup>

- The Digital Services Act and Portuguese Law 12-A/2026 for intermediary and hosting services. <sup>[8]</sup><sup>[9]</sup>

- Decree-Law 7/2004 for permanent online identification of an information-society service provider, where the service falls within that economic concept. <sup>[10]</sup>

- Portuguese copyright and personality/image rights for uploaded photographs, logos and editorial profiles. <sup>[11]</sup><sup>[12]</sup>

## What the project already does well

- Authentication-sensitive Supabase clients are created per request and returned headers are preserved, reducing cross-request session leakage.

- Roles are held in protected role data rather than user-editable profile metadata, and administrative writes are role-gated.

- Directory contributions are normally reviewed before publication; ownership claims are reviewed before management access is granted.

- Application responses deliberately project exact, approximate or neighborhood-only location views, and approximate coordinates are deterministically jittered.

- Uploaded media is constrained by count, declared type and size and is delivered through short-lived signed URLs.

- Saved organizations are private, safe internal redirects are used, auth responses are marked private and no-store, and analytics or advertising trackers are not present in the reviewed code.

These measures materially lower risk. They also show that the P0 findings are boundary mistakes that can be repaired without changing the product’s core purpose.

## Detailed findings

### 1 Public data boundary can bypass location privacy

Assessment Critical if the deployed database matches the migrations. The application fetches raw latitude, longitude and address values and then masks them server-side. The database policies, however, permit anonymous selection of every approved space and initiative row, grant anonymous SELECT on the base tables, and expose a security-invoker union view containing raw coordinates, addresses, owner and submitter UUIDs, contact fields, source URLs, supporting notes and media metadata. A caller using the public Supabase endpoint and publishable key may therefore query fields the route code never returns.

**Repository evidence:** `supabase/migrations/20260802220000_decouple_space_initiative_membership.sql:651–678, 772–830`; the broad directory view includes sensitive/internal columns at 782–828. `app/lib/organizations/organizations.ts:16–34, 244–250` fetches raw coordinates before app-side projection.

This conflicts with the stated rule that public query shaping must happen before data reaches clients. It also creates a plausible personal-data breach where a hidden location concerns an informal group, vulnerable community, private submitter or identifiable owner. GDPR data minimization, integrity/confidentiality, privacy by design and risk-based security are directly engaged.<sup>[1]</sup><sup>[5]</sup><sup>[16]</sup>

Required remediation:

- Revoke anonymous and ordinary authenticated SELECT on the concrete tables and on the broad directory_entries view.

- Create a narrowly typed public view or RPC that contains only approved public fields and performs the exact/approximate/neighborhood projection inside PostgreSQL. Do not rely on UI or route shaping as the security boundary.

- Create separate contributor, owner and curator reads. Internal notes, submitter IDs, raw hidden coordinates and original media metadata must never be selectable through the public API.

- Test the REST and GraphQL surfaces with the anonymous key, not only the website. Add a regression test that attempts to select every hidden field for all three visibility modes.

- If production was exposed, inspect Supabase access logs, document a breach assessment and notify the CNPD within 72 hours of awareness when risk to individuals is likely; notify affected people when high risk is likely.<sup>[16]</sup>

### 2 Affiliation visibility is not privacy by default

Assessment High. An affiliation can disclose that an identified person is a member, supporter or interested participant in a civic, political, religious, migrant, health or support organization. Depending on the organization and context, that can directly reveal or strongly infer special-category data under GDPR Article 9. The schema defaults new affiliations to organization_page, allows every authenticated user to read those rows, and allows a verified organization owner to read even private affiliations.

**Repository evidence:** `supabase/migrations/20260823120000_member_affiliations.sql:1–24, 50–79, 89–118, 141–165`. `docs/product-specs/member-affiliations.md:35–43, 93–96` endorses broad defaults and access, while lines 151–152 separately say organizations should not see private lists without a future consent design.

The UI wording is also ambiguous. “Private” is described only as “Hidden from public visitors”, even though an ordinary reading suggests private to the member, and the database permits owners and curators to access it. The visible choice is preselected for a new affiliation. That is unlikely to amount to explicit, informed and freely given consent to special-category disclosure, and it does not meet the most privacy-friendly default expectation.<sup>[1]</sup><sup>[5]</sup><sup>[18]</sup>

Required remediation:

- Default every affiliation and idea membership to private. Do not treat continued use, a preselected option or a generic terms acceptance as Article 9 explicit consent.

- Use a separate unticked explicit-consent action for each audience: members, public, organization representative, and Kintrae support/moderation where access is not otherwise strictly necessary.

- Remove organization-owner access to private affiliations unless a separate, specific opt-in names that audience and purpose. Curator access should be least-privilege, audited and tied to a support or moderation need.

- Suppress named lists and small counts for sensitive organizations. Set a documented minimum aggregation threshold and allow curator-level suppression.

- State exactly who can see the name, relationship, note and timestamp. Record consent text/version, time and withdrawal; withdrawal must be as easy as disclosure.

### 3 Transparency and legal identity are missing from the product surface

Assessment High. The route registry contains About and FAQ pages but no privacy, terms, legal notice, data-rights or content-reporting route. Collection surfaces for Google sign-in, organization contact data, claims, public ideas, affiliations, team contacts and media do not provide layered just-in-time information. The administrator also receives registration and submission emails through Resend.

**Repository evidence:** `app/routes.ts:3–74`; `app/routes/auth.callback.ts`; `app/lib/notifications/admin-notifications.server.ts`; submission, idea, affiliation, claim and team-contact components.

GDPR Articles 13 and 14 require controller identity, purposes, legal bases, recipients, transfers, retention, rights, complaint information and—where data is sourced from public websites or third parties—the source and categories. Public organizational information is not automatically outside GDPR when it identifies sole operators, staff, volunteers, submitters or personal contact addresses.<sup>[1]</sup><sup>[2]</sup>

Publish Portuguese and English privacy information and identify the real controller: legal name, physical address, direct email, registration and tax identifiers where applicable, and a DPO/contact only if one actually exists. If Kintrae is an information-society service, Decree-Law 7/2004 requires permanent, easy and direct access to core provider identification.<sup>[10]</sup>

### 4 Community ideas likely trigger hosting and DSA duties

Assessment High but classification-dependent. Current migrations allow a signed-in member to publish a new idea immediately, and approved/open ideas, updates and replies are disseminated to the public. That is a strong factual match for a hosting service and potentially an online platform under the DSA. The repository has a reports table but no visible notice-and-action form, public point of contact, content terms, decision-reason workflow or reporter follow-up.

**Repository evidence:** `supabase/migrations/20260906152449_allow_open_user_community_ideas.sql:1–30` changes the default to open. `supabase/migrations/20260824090000_create_community_ideas.sql:73–82, 406–421` creates report storage, but no report route or component was found.

Micro and small enterprises are exempt from several additional online-platform duties, including the Article 20 internal complaint system and many reporting requirements, but they are not generally exempt from the core intermediary and hosting rules in Articles 11–18: authority and user points of contact, clear terms, electronic notices of illegal content, timely decisions, and reasoned explanations for restrictions. Portuguese Law 12-A/2026 now supplies national supervision and sanctions, with ANACOM as coordinator and sector authorities including CNPD.<sup>[8]</sup><sup>[9]</sup>

Required remediation:

- Confirm in writing whether Kintrae is an information-society service and whether public ideas are a principal or merely minor ancillary function. Do not assume nonprofit or free automatically removes DSA scope; the economic-service analysis is fact specific.

- Provide an electronic notice form usable without login, with exact URL/content, reasons, reporter contact where required, good-faith confirmation, acknowledgment and outcome notice.

- Create moderation terms in clear Portuguese and English: prohibited content, geographic scope, political/religious classification rules, human review, account/content restrictions and redress.

- Send clear reasons to an affected member when content or an account is restricted. Record the facts, policy/legal ground, duration, territorial scope, automation used and available redress.

- Avoid a general monitoring promise. Preserve evidence, escalate imminent safety or criminal issues appropriately, and act expeditiously after sufficiently precise notice.

### 5 Children and vulnerable people need a defined path

Assessment High for public ideas and affiliations. The service can expose a person’s name, neighborhood, community interests and participation intention, yet the repository shows no age rule, age assurance, youth-specific explanation, guardian path or high-risk safety escalation. Google authentication is not proof that the person is an adult.

Portugal sets 13 as the minimum age at which a child may personally consent to processing for a directly offered information-society service; below 13, the legal representative must consent, preferably through secure authentication. This rule matters only where consent is the Article 6 basis, but child fairness, transparency, privacy by default and risk assessment apply regardless of the chosen lawful basis.<sup>[2]</sup><sup>[1]</sup>

A proportionate approach is to choose one of two models before launch:

- Adult/older-teen service: set a defensible minimum age in terms, prevent underage public posting, and use a proportionate age-assurance signal without collecting identity documents by default.

- Youth-inclusive service: provide child-readable notices, private defaults, guardian consent below 13 where consent is relied on, restricted location/name disclosure, fast reporting, trained moderation and a child-risk DPIA.

A blanket collection of government IDs would itself be excessive unless a concrete risk assessment shows it is necessary.

### 6 Accountability records and DPIA are not evidenced

Assessment High. A records-of-processing inventory, data map, lawful-basis assessment, legitimate-interests assessment, retention schedule and DPIA were not found. CNPD states that Article 30 records normally apply even below 250 workers. Its mandatory DPIA list includes processing that relates Article 9 or highly personal data, indirect collection where Article 14 information is impracticable, and certain combinations involving location or new uses of technology. Kintrae links identity, affiliations, participation, organization sensitivity and location, so a documented DPIA screening is mandatory and a full DPIA is strongly indicated before enabling affiliations at scale.<sup>[3]</sup><sup>[4]</sup>

The DPIA should test necessity, audience design, small-count reidentification, hostile organizations or users, stalking/doxxing, religious or political inference, hidden-location compromise, minors, moderator access, third-party requests, abuse of claims, data-source accuracy and the impact of a breach. Residual high risk after mitigation requires prior consultation with the CNPD.<sup>[4]</sup>

### 7 Data rights and retention rely on administrators

Assessment Medium to high. A member can remove some affiliations and leave ideas, and an administrator can delete an auth user. The profile says account information is read-only and exposes no request channel or self-service account deletion/export. There is no documented workflow for access, correction, erasure, restriction, portability, objection, identity verification, third-party data in a request, deadlines or refusal reasons.

**Repository evidence:** `app/features/profile/components/user-profile.tsx:24–55`; `docs/product-specs/admin.md:1–29`; `app/lib/admin/admin.server.ts:173` uses administrative deletion.

Self-service UI is not legally mandatory, but an effective contact and auditable workflow is. Define retention by record: unsuccessful claims, rejected submissions, team requests, moderation reports, role audits, notification emails, server logs, backups and deleted-account content. Portuguese Law 58/2019 requires destruction or anonymization when the purpose ends, subject to justified legal retention.<sup>[1]</sup><sup>[2]</sup>

### 8 Vendors, direct browser requests and transfers need diligence

Assessment Medium to high. Supabase hosts authentication, database and storage; Google supplies OAuth and remote fonts; Resend receives registration, submitter, idea and claim details by email; OpenFreeMap/Cloudflare receives map requests; Photon receives typed address searches; and Nominatim receives location boundary queries. Contractual roles, processor agreements, subprocessor lists, regions, international-transfer safeguards and retention are not documented in the repository.

**Repository evidence:** `app/root.tsx:11–23` loads Google Fonts; `app/features/organizations/hooks/use-address-autocomplete.ts:75–80` sends typed addresses to Photon from the browser; `app/features/discovery/hooks/use-initiative-boundary.ts:27–65` calls the public Nominatim endpoint; `app/lib/notifications/admin-notifications.server.ts` sends personal data through Resend.

Required remediation:

- Complete a vendor register and Article 28 agreements where a vendor is a processor; document independent-controller relationships where that analysis is correct.

- Choose EU regions where available. For third-country access or storage, identify the Article 45 adequacy basis or Article 46 safeguards, verify supplementary measures and document the transfer assessment.

- Proxy or self-host services where browser disclosure is unnecessary. Self-host the Inter font. Consider server-proxying and minimizing address geocoding queries, with clear notice before the user types.

- Nominatim requires attribution, a valid identifying Referer/User-Agent, rate limits and avoidance of personal/confidential query data. OpenFreeMap requires attribution and incorporates Cloudflare processing. The MapLibre attribution control is enabled, which is positive, but policy compliance should be tested in every map variant.<sup>[14]</sup><sup>[15]</sup>

### 9 Media and editorial publication need rights controls

Assessment Medium. Contributors can upload logos and photographs and curators can publish them, but the form contains no representation that the contributor owns or may license the material, no license to Kintrae, no consent confirmation for identifiable people, no child-image rule, and no copyright or image-right complaint channel. MIME and size checks rely on browser-supplied metadata; EXIF stripping and content scanning are not evidenced.

Portuguese copyright law reserves reproduction and public communication to the author unless a license or exception applies. Portuguese Civil Code Article 79 generally requires consent to expose or reproduce a person’s portrait, subject to limited public-interest and public-place exceptions and an overriding protection against harm to honor or reputation.<sup>[11]</sup><sup>[12]</sup>

Add upload warranties and a non-exclusive publication license, attribution handling, takedown contact, image-consent rules, curator checks and a process to remove or replace disputed media. Re-encode images server-side to validate file content and strip EXIF, especially GPS metadata.

### 10 Editorial classifications create accuracy and reputation risk

Assessment Medium. Curators may label an organization with an “unofficial political tendency” or religious affiliation. Legal entities do not themselves enjoy GDPR rights, but informal groups, sole operators and named representatives can be identifiable natural persons. Inaccurate or weakly sourced labels may also create personality, reputation or discrimination disputes even where GDPR does not apply.

**Repository evidence:** `docs/product-specs/taxonomy-and-safety.md:78–132`; `app/lib/organizations/organizations.ts` includes political and religious status in public summaries and profiles.

Require two-source or primary-source evidence for sensitive labels, record source/date/reviewer, use neutral factual wording, show a correction/contact route, review periodically and suspend disputed labels pending review where harm is plausible. “Neutral” should not be asserted unless evidence supports it; “not assessed” is safer than an inference.

### 11 Cookies and local storage are limited but undocumented

Assessment Low to medium at present. The repository contains Supabase auth cookies, a one-year language cookie, and localStorage for discovery filters and onboarding dismissal. No analytics or advertising tracker was found. Strictly necessary session storage and a preference explicitly requested by the user can fall within the Portuguese exception, so a large consent banner is not automatically required.

**Repository evidence:** `app/lib/i18n.ts:19–26`; `app/features/discovery/components/discovery-filtering.ts`; `app/features/discovery/hooks/use-discovery-onboarding.ts`.

Publish a concise storage notice listing name, purpose, duration, provider and necessity. Reassess whether onboarding dismissal and persistent filter history are strictly necessary or user-requested; if not, obtain prior consent or use session-only storage. Any future analytics, advertising or cross-site tracking requires a consent design before activation.<sup>[6]</sup><sup>[7]</sup>

### 12 Outreach email requires recipient classification

Assessment Medium if the CSV is used for promotional outreach. The repository includes organization contact research. Portuguese Law 41/2004 requires prior express consent for unsolicited direct marketing to natural persons or users. Messages to corporate subscribers may generally be sent until opt-out, but identity, a valid stop-contact method and suppression-list handling remain necessary. A general organization address is not always proof the subscriber is a legal person; a named or personal address should be treated as a natural-person contact.<sup>[13]</sup>

**Repository evidence:** `docs/outreach/associations-outreach.csv` contains contact sources, status, planned follow-up and notes.

Define whether the outreach is marketing, civic research or a service message; record source and recipient type, send individually and proportionately, include identity and opt-out, honor objections immediately, maintain a minimal suppression list, and set retention for unresponsive contacts.

### 13 Security measures are promising but incomplete

Assessment Medium after the P0 issue. The repository has RLS, signed URLs, safe redirects and anti-cache responses, but no application-wide content security policy or other security headers, no visible rate limiting for anonymous submissions or most public forms, no server-side file signature validation/re-encoding, and no evidenced incident response, access review, backup restore test, vulnerability process or logging standard. These omissions are not each a legal violation; Article 32 requires a proportionate control set based on actual risk.<sup>[1]</sup><sup>[16]</sup>

Add abuse controls that do not over-collect data, centralized security headers, privileged-access logging, periodic RLS/API tests, secret and key rotation procedures, restore exercises, dependency patching, media re-encoding, and a 72-hour breach decision playbook. Avoid logging raw form bodies, access tokens, exact hidden coordinates or special-category affiliations.

### 14 Accessibility is currently a conditional legal issue

Assessment Low/conditional. Decree-Law 82/2022 implements the European Accessibility Act for listed products and services, including e-commerce services. Kintrae, as reviewed, is a free civic directory without online transactions, so the Act does not clearly apply merely because the service has a website. If Kintrae later sells memberships, tickets, donations as a consumer transaction, or another covered service, the scope must be revisited.<sup>[17]</sup>

Accessibility remains strongly advisable for equal access and product quality. The project already includes semantic labels and accessibility tooling. Continue toward WCAG 2.2 AA, keyboard and screen-reader map alternatives, visible focus, reduced motion, accessible moderation forms and a public feedback channel.

## Data processing register starter

| **Activity**            | **Data**                                         | **Likely Article 6 basis**                                    | **Article 9 issue**           | **Main control**                    |
| ----------------------- | ------------------------------------------------ | ------------------------------------------------------------- | ----------------------------- | ----------------------------------- |
| Account and login       | ID, name, email, avatar, locale, session         | Contract or requested service                                 | Usually none                  | Notice, minimization, deletion      |
| Saved entries           | User and organization link                       | Contract/requested feature                                    | May infer interests           | Private-only RLS                    |
| Affiliations            | Identity, relationship, organization, visibility | Service plus separate basis for disclosure                    | Often possible                | Private default; explicit consent   |
| Community ideas         | Identity, text, area, participation              | Contract/legitimate interests; consent only where appropriate | Possible beliefs/health       | Moderation, age, visibility         |
| Submissions             | Contact, source, note, location, media           | Legitimate interests or requested service                     | Possible in free text         | Review; retention; restricted reads |
| Ownership claims        | Identity, role, org email, verification          | Legitimate interests                                          | Possible in notes             | Restricted access; retention        |
| Team contact            | Name, email, interests, message                  | Steps at request / legitimate interests                       | Possible in free text         | Notice; short retention             |
| Admin notifications     | Registration and workflow details                | Legitimate interests                                          | Can include sensitive context | Minimize email; DPA                 |
| Maps and geocoding      | IP, referer, address/search queries              | Legitimate interests / requested feature                      | Context dependent             | Proxy/minimize; vendor notice       |
| Moderation and security | Reports, decisions, audit/log data               | Legal obligation and legitimate interests                     | Possible                      | Need-to-know; documented retention  |

The final ROPA must name the controller, purposes, recipients, transfers, data-subject categories, retention, security measures and any joint-controller allocation. “Consent” should not be used as a catch-all basis; it should be reserved for genuinely optional processing and explicit Article 9 disclosure where it can be freely withdrawn.

## Remediation plan

### Immediate containment

1. Verify the deployed Supabase grants with the anonymous key. Attempt to read raw coordinates, address, submitter_id, owner_user_id, supporting_note, contact_email and media metadata from base tables and directory_entries.

2. Deploy a migration that removes broad public SELECT and exposes only a database-projected public schema. Add API-level regression tests.

3. Temporarily disable creation/display of affiliations, or force existing and new rows to private, until consent and audience controls are rebuilt.

4. Preserve relevant access logs and complete a documented breach triage. Do not notify regulators reflexively; notify when the legal risk threshold is met.

### Before public launch

5. Publish bilingual privacy, terms, legal identity and content-reporting pages, with just-in-time links on every collection or publication form.

6. Implement a DSA-compatible notice-and-action mechanism, moderator reason templates, reporter acknowledgment/outcome notices and a public point of contact.

7. Choose and implement the minors model. Update visibility defaults and suppress sensitive small-group signals.

8. Complete the ROPA, lawful-basis and legitimate-interest assessments, retention schedule, vendor/transfer register and DPIA.

9. Add upload rights, image-consent and takedown rules; strip EXIF and validate file content.

### Within sixty days

10. Implement auditable rights handling for access, correction, erasure, restriction, objection and portability, including backup and third-party-content rules.

11. Execute processor agreements and transfer assessments; self-host fonts and reduce direct third-party browser disclosures.

12. Create security and incident playbooks, privileged-access review, logging limits, rate limiting and backup-restore evidence.

13. Document editorial evidence standards, correction/appeal paths, outreach rules, storage inventory and accessibility scope.

## Launch gate

| **Gate**     | **Pass condition**                                                          | **Owner evidence**                            |
| ------------ | --------------------------------------------------------------------------- | --------------------------------------------- |
| Public API   | Anonymous key cannot return any hidden/internal field                       | Automated negative tests and migration review |
| Affiliations | Private default; explicit audience consent; no owner access to private rows | DPIA, UX capture, RLS tests                   |
| Transparency | PT/EN privacy, terms, identity, storage and form notices live               | Approved versioned pages                      |
| Moderation   | Notice-and-action and reasoned decision workflow works end to end           | Test notices and moderator SOP                |
| Children     | Minimum age or youth-inclusive safeguards implemented                       | Policy, UX and escalation test                |
| Governance   | ROPA, retention, vendor register, DPIA and incident plan approved           | Signed internal records                       |
| Media        | Rights warranty, license, image consent and metadata stripping active       | Form text and processing test                 |

## Final opinion

Kintrae’s mission and architecture are compatible with EU and Portuguese law, but the present implementation is not yet balanced enough for a trustworthy launch of its most sensitive features. The project is neither a legal disaster nor ready to proceed unchanged. The anonymous database boundary and affiliation default are the decisive issues: they turn carefully written privacy rules into controls that a direct API call or default click can defeat.

Once those two issues are corrected, the remaining work is conventional compliance engineering: tell people clearly who operates the service and why data is used; give them realistic rights and deletion paths; document retention and vendors; protect children; and operate a fair, traceable moderation system. The absence of advertising, analytics, sales, rankings and unrestricted media meaningfully limits risk. A focused remediation sprint can therefore move the project from material gap to defensible MVP without excessive bureaucracy.

## Source notes

1. European Union. [Regulation (EU) 2016/679 General Data Protection Regulation](https://eur-lex.europa.eu/eli/reg/2016/679/oj). Accessed 8 September 2026.

2. Portuguese Republic. [Law 58/2019 of 8 August](https://diariodarepublica.pt/dr/detalhe/lei/58-2019-123815982). Accessed 8 September 2026.

3. CNPD. [Record of processing activities](https://www.cnpd.pt/organizacoes/outras-obrigacoes/registo-de-atividades-de-tratamento/). Accessed 8 September 2026.

4. CNPD and Portuguese Republic. [DPIA guidance and Regulation 798/2018 mandatory list](https://www.cnpd.pt/organizacoes/outras-obrigacoes/avaliacao-de-impacto/). Accessed 8 September 2026.

5. European Data Protection Board. [Data protection by design and by default summary](https://www.edpb.europa.eu/system/files/2026-02/edpb-summary-gdpr-data-protection-design-default_en.pdf). Accessed 8 September 2026.

6. Portuguese Republic. [Law 41/2004 of 18 August, Article 5](https://diariodarepublica.pt/dr/detalhe/lei/41-2004-480710). Accessed 8 September 2026.

7. CNPD. [Information note on cookies](https://www.cnpd.pt/media/x2zdus50/nota-informativa-cnpd_cookies_20210625.pdf). Accessed 8 September 2026.

8. European Union. [Regulation (EU) 2022/2065 Digital Services Act](https://eur-lex.europa.eu/eli/reg/2022/2065/oj). Accessed 8 September 2026.

9. Portuguese Republic. [Law 12-A/2026 of 15 April implementing the Digital Services Act](https://diariodarepublica.pt/dr/detalhe/lei/12-a-2026-1086140524). Accessed 8 September 2026.

10. Portuguese Republic. [Decree-Law 7/2004 of 7 January, Article 10](https://diariodarepublica.pt/dr/detalhe/decreto-lei/7-2004-240775). Accessed 8 September 2026.

11. Portuguese Republic. [Copyright and Related Rights Code](https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/1985-34475475-70763789). Accessed 8 September 2026.

12. Portuguese Republic. [Civil Code Article 79 Right to image](https://diariodarepublica.pt/dr/legislacao-consolidada/decreto-lei/1966-34509075-49761975). Accessed 8 September 2026.

13. Portuguese Republic. [Law 41/2004 Article 13-A Unsolicited communications](https://diariodarepublica.pt/dr/legislacao-consolidada/lei/2004-106523049-183878511). Accessed 8 September 2026.

14. OpenStreetMap Foundation. [Nominatim Usage Policy](https://operations.osmfoundation.org/policies/nominatim/). Accessed 8 September 2026.

15. OpenFreeMap. [Terms, privacy and attribution](https://openfreemap.org/tos/). Accessed 8 September 2026.

16. European Data Protection Board. [Personal data breaches](https://www.edpb.europa.eu/topics/security-data-breaches/personal-data-breaches_en). Accessed 8 September 2026.

17. Portuguese Republic. [Decree-Law 82/2022 Accessibility of products and services](https://diariodarepublica.pt/dr/detalhe/decreto-lei/82-2022-204379872). Accessed 8 September 2026.

18. European Data Protection Board. [Guidelines 05/2020 on consent](https://www.edpb.europa.eu/sites/default/files/files/file1/edpb_guidelines_202005_consent_en.pdf). Accessed 8 September 2026.

## Repository evidence reviewed

- AGENTS.md and README.md

- docs/product-specs/README.md, overview.md, platform.md, discovery.md, profiles.md, contributions.md, moderation.md, admin.md, taxonomy-and-safety.md, member-affiliations.md and community-ideas.md

- docs/tech-specs/kintrae-technical-spec.md

- app/routes.ts and authentication, profile, contribution, ownership, community-idea, notification, mapping and geocoding code paths

- Supabase migrations through 20260908205835, with particular attention to directory access, affiliations, ideas, profiles, roles, claims, media and team requests

- docs/outreach/associations-outreach.csv
