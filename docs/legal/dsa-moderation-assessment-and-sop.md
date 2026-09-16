# DSA Classification, Notice-and-Action, and Moderation SOP

Status: operational draft; Portuguese counsel approval required before launch  
Version: 2026-09-16  
Owners: moderation lead, controller representative, and counsel

## Working classification

Community ideas, updates, and replies are stored at a user's request and can be
disseminated publicly. The conservative working assumption is that this is a
hosting service and may make Kintrae an online platform under Regulation (EU)
2022/2065. Being free or mission-driven does not by itself settle whether the
service is an information-society service. Counsel must document:

1. whether Kintrae is normally provided for remuneration in the EU-law sense;
2. whether hosting/public dissemination is a principal or merely minor and
   ancillary feature;
3. whether the micro/small-enterprise exemptions apply, using current headcount
   and financial evidence; and
4. the current Portuguese Digital Services Coordinator and sector contacts.

Until that review, Kintrae implements the core notice, reason, terms, contact,
and audit safeguards without claiming an exemption. It does not promise or
perform general monitoring.

## Public notice intake

`/:language/legal/report` is usable without login. It requires a report type,
exact URL, explanation of alleged illegality or rights infringement, email, and
good-faith confirmation. It accepts optional legal grounds and reporter name.
The response provides the UUID reference as acknowledgment. Report tables allow
public insert but no public select; curators receive restricted access.

## Triage and escalation

1. **Safety emergency:** preserve minimal evidence and escalate imminent risk
   to the moderation lead. Contact emergency services only when the documented
   threshold is met.
2. **Authority order:** verify identity, competence, legal basis, territory,
   scope, authentication, and deadline; escalate to counsel. Do not treat an
   ordinary email as a binding order.
3. **Sufficiently precise notice:** verify the exact item and stated reasons.
   Start an assessment without inferring that the allegation is true.
4. **Insufficient notice:** ask for the missing URL, facts, or contact details;
   do not reject merely for failing to cite a statute when the illegality is
   otherwise explained.
5. **Copyright/image rights:** temporarily limit disputed media when plausible
   harm is material; verify source, licence/consent attestation, and context.
6. **Child or doxxing report:** restrict visibility during assessment when
   continued publication creates a credible safety risk.

## Decision template

Every final or interim restriction record must contain:

- factual basis and evidence reviewed;
- policy clause and/or legal ground;
- affected content/account and territorial scope;
- start time and duration, including whether permanent;
- whether automated means materially contributed;
- outcome summary suitable for the reporter and affected user;
- available redress/contact path; and
- reviewer, timestamp, prior status, and new status.

Approved outcome phrases:

- **Actioned:** “We restricted the identified item after human review because
  [facts] met [policy/legal ground]. The restriction covers [scope] for
  [duration]. [No automated means / named automated signal] contributed.”
- **No action:** “We did not restrict the item because the available facts did
  not establish [policy/legal ground]. This does not determine private legal
  rights. You may request reconsideration with new evidence.”
- **Escalated:** “We preserved the report and referred it for specialist review.
  No final determination has been made.”

Avoid conclusory labels such as “criminal,” “fraudulent,” or “defamatory” unless
the evidence and competent legal review support them.

## Notifications and redress

The receipt page acknowledges submission immediately. For a decision, the
moderator uses the recorded outcome and redress fields to notify the reporter
and, when a restriction affects user-provided content/account, the affected
user. Delivery failure is recorded and retried through the approved
transactional-email channel. A user may request reconsideration through the
same legal notice path, quoting the reference. Kintrae must not expose reporter
identity to the affected user unless law and necessity support it.

## Evidence and retention

Preserve only the reported item, relevant context, rights attestation, source,
decision, correspondence, and audit events. Do not copy unrelated account data,
hidden coordinates, tokens, or raw request bodies. Retain closed notice and
decision records for three years unless counsel sets a different period or a
documented legal hold applies.

## Verification checklist

- Anonymous submission returns a reference and cannot read the created row.
- Curator can inspect the exact URL and allegation.
- Decision cannot be recorded without facts, ground, and outcome.
- Audit event records prior/new status, actor, note, and time.
- Affected-user reason includes scope, duration, automation, and redress.
- Reporter outcome is sent where required and delivery evidence is recorded.
- PT/EN terms and public/user-authority contact details are live.
- Counsel signs classification, exemptions, and Portuguese contacts.

Primary source: [Digital Services Act, Regulation (EU) 2022/2065](https://eur-lex.europa.eu/eli/reg/2022/2065/oj), especially Articles 11–18.
