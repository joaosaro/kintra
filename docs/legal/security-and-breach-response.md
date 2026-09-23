# Security And Personal-Data Breach Response

Status: controls implemented; exercise and provider evidence open
Version: 2026-09-23
Owner: security lead
Review: quarterly and after every material incident

## Preventive Controls

- Global CSP, anti-framing, MIME-sniffing, referrer, permissions, opener, and
  HSTS response headers are applied at the root route.
- Anonymous legal notices and data-rights requests are limited per hour using a
  server-keyed HMAC of the network address. Raw addresses are not stored.
- Secrets stay server-only. Rotate a secret immediately after suspected
  exposure, staff departure with access, or provider compromise; otherwise
  review access and rotation readiness quarterly.
- Application logs must exclude access/refresh tokens, cookies, raw form bodies,
  hidden coordinates, identity documents, and special-category affiliations.
- Review dependency alerts weekly and patch exploitable internet-facing issues
  according to severity and exposure. Record accepted delays with an owner and
  date.
- Review administrator and curator access quarterly. Keep role-change audit
  evidence and remove access that is no longer required.

## Incident Flow

1. Contain: preserve relevant audit evidence, revoke affected sessions or keys,
   restrict vulnerable features, and assign an incident owner.
2. Assess: record what happened, systems and people affected, data categories,
   approximate scale, likely consequences, safeguards already present, and
   ongoing risk. Do not copy sensitive data unnecessarily into the incident log.
3. Decide: the controller records whether the event is a personal-data breach,
   whether it is likely to risk people's rights and freedoms, and whether the
   risk is high. Counsel reviews uncertain or high-impact decisions.
4. Notify: where GDPR Article 33 applies, notify CNPD without undue delay and,
   where feasible, within 72 hours of awareness. Record reasons for delay. Where
   Article 34 applies, communicate clearly to affected people without undue
   delay. Do not promise notification when the legal threshold is not met.
5. Recover: validate the fix, restore from a tested clean backup if needed,
   monitor for recurrence, and document residual risk.
6. Learn: complete a review with corrective actions, owners, and dates. Re-run
   the tabletop scenario after material changes.

## Evidence Register

Each quarterly review must retain the date, participants, scenario or system,
result, gaps, actions, owners, and completion evidence. Before launch, operations
must attach a dated breach tabletop, backup-restore test, privileged-access
review, and provider log-retention confirmation. Repository code cannot supply
that operational evidence by itself.

The 2026-09-23 technical review is recorded in
[`operational-review-2026-09-23.md`](./operational-review-2026-09-23.md).
