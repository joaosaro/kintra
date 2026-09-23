# Data-Rights Operations

Status: implemented case workflow; operational approval required
Version: 2026-09-23
Owner: privacy lead
Review: quarterly and after each complex or refused request

This is an operational checklist, not legal advice. Qualified Portuguese/EU
counsel should review refusals, manifestly unfounded or excessive requests,
deadline extensions, and requests involving special-category or third-party
data.

## Case Flow

1. The public form creates a reference, received timestamp, one-month target,
   and immutable received event. Do not request identity documents at intake.
2. Assign a curator owner. Verify identity using the least intrusive method
   adequate for the requested records, and record the method without copying an
   identity document into the case note.
3. Search the account/profile, saved entries, affiliations, ideas and replies,
   submissions and media, ownership claims, team requests, notices, and relevant
   email-provider records. Record systems searched and gaps in the case note.
4. Separate the requester's data from third-party data. Redact or summarize
   third-party data where disclosure would adversely affect another person's
   rights. Escalate uncertain balancing decisions.
5. For portability, provide a documented JSON or CSV export of data supplied by
   the requester where Article 20 applies. For access, add a plain-language
   explanation of purposes, recipients, retention, sources, and rights.
6. Before erasure, identify legal holds, public-interest directory provenance,
   and content involving other people. Delete private account data where
   required; anonymize or retain only where a documented exception applies.
7. Record the decision reason and response summary. A case cannot be closed in
   the review UI until identity is verified and the verification method is
   recorded.
8. Deliver the response through a channel appropriate to its sensitivity, note
   the delivery in the case, and close it. The scheduled retention job deletes
   the case three years after the decision unless `legal_hold` is set.

## Backups And Processors

Deletion from the live system does not imply immediate removal from immutable
backups. The response must state the approved backup expiry and that restored
data will be re-subjected to the deletion record. Processor searches and
deletions must be recorded in the case. These statements must be aligned with
the signed vendor terms before launch.

## Self-service account controls

Authenticated members can download a JSON export from the profile area. The
export includes Auth account attributes and records linked to the account across
profiles, submissions, claims, affiliations, saved entries, ideas, team
requests, legal notices, rights requests, media attestations, and moderation
decisions affecting the member.

Members can also delete their account after an explicit confirmation. The
workflow revokes all refresh tokens, removes Auth and private linked records,
removes submitted Storage objects, and leaves published directory facts
unlinked from the former account. Idea content owned by the member is deleted
under the database cascade rules. Administrator, curator, and former privileged
accounts with audit evidence are routed to the assisted rights workflow so that
legal holds and immutable accountability records can be reviewed first.

The controller must approve this published-contribution policy before launch.
Processor-side copies remain subject to the backup and retention terms in the
vendor register.
