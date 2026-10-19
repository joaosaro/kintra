# Moderation

## Purpose

Moderation keeps public discovery curated. Curators review incoming
submissions, edit records, and control what becomes publicly visible.

Curators carry Kintrae's editorial responsibility. Their work protects record
quality, location safety, media quality, and the boundary between community
contribution and public publication.

## Submission Review Journey

A curator enters review from role-aware navigation and sees pending submission
counts. The review queue shows submitted organization records with enough detail
to decide whether the record can become public, needs curator edits first, or
should be rejected.

From the queue, the curator can open a pending submission, edit public-facing
content and media, adjust slug and acronym, manage public position disclosure,
and approve or reject the record. Approval makes the organization eligible for
public discovery and profiles; rejection keeps it out of public discovery.
Approval means Kintrae accepts editorial responsibility for that public record.

## Public Organization Editing Journey

A curator can edit already approved public organizations. This path is for
ongoing editorial maintenance and safety corrections, not for ordinary member
self-publication.

## Ownership Claim Review Journey

Curators also review organization representative claims, including challenges to
an already-owned profile. A claim contains the claimant's relationship,
organization email, optional role title, and verification note. The curator can
approve, reject, or request more information for the claim. Approval gives the
claimant management access to that organization and may replace the previous
owner when the claim challenged existing ownership.

When a submitter ticks "I represent this community" on the submission form,
approving the submission opens a pending claim for them in this queue. Each
decision on a submission or claim emails the person it concerns.

## Direct Owner Assignment Journey

The ownership review page lists approved communities without an owner, with a
search by name. Curators and admins can make an existing Kintrae user the owner
of one of them without a claim: they enter the exact email of the user's account
and a required reason. There is no user search or browsing; the form only says
whether the typed email has an account, so curators can tell a typo from a
person who has not signed up yet. The new owner's open claims on that community
close as approved, the assignment is recorded with the curator and reason, and
the new owner is emailed that they now manage the profile. Communities that
already have an owner are not listed; changing an existing owner still goes
through a claim or challenge.

## Organization Removal Review Journey

Owners can ask for an organization they manage to be removed. Pending removal
requests appear on the ownership review page with the owner's reason. A curator
can keep the organization or delete it. Deletion requires an explicit
confirmation, cannot be undone, and permanently removes the organization with
its photos, logo, claims, member connections, and saves. The request record
keeps the organization name, reason, decision, and reviewer for audit.

## Media Behavior

Curators review submitted media as part of public record quality. They may keep,
remove, replace, or reorder media before publication. Media that is unclear,
unsafe, irrelevant, or inconsistent with Kintrae's editorial standards should not
become public.

## Legal Notice and Reasoned Decision Journey

Any visitor can submit an illegal-content, copyright, or image-right notice
without signing in. The notice identifies an exact URL, explains the allegation,
provides a contact email, and confirms good faith. Submission returns a reference
immediately; report contents are not publicly readable.

Curators review notices in the role-gated notice queue. A decision records the
factual basis, policy or legal ground, restriction scope and duration, whether
automation materially contributed, the outcome, and available redress. The
workflow appends an audit event and sends the reporter an outcome through the
configured transactional-email service. Community-idea approval or rejection
uses the same reasoned-decision fields, and the affected creator can see the
latest statement of reasons when signed in.

Kintrae does not promise general monitoring. Moderators act on precise notices,
apply interim restrictions only where proportionate, protect reporter identity,
and escalate authority orders, child-safety risk, and unresolved legal questions
under the versioned moderation SOP.

## Minors Safety Model

Kintrae currently uses an adult-only model for public participation.
Members must confirm that they are at least 18 before publishing a community
idea, joining an idea with visible participation, posting an organizer update, or
replying publicly. The product must not collect government ID by default for this
check; stronger verification requires a specific safety or legal review.

Moderation should treat the following as fast-escalation safety cases:

- content that appears to identify, locate, target, groom, exploit, shame, or
  pressure a child or minor
- public posts that appear to be made by or on behalf of someone under 18
- requests to move a young person into private contact channels
- images, names, schedules, school details, home-location hints, or small-group
  participation details that could expose a young person
- reports from guardians, schools, youth workers, trusted organizations, or the
  young person themselves

The DPIA must test child-risk scenarios before public ideas are considered
launch-ready, including underage self-posting, false age confirmation, small-count
reidentification, doxxing or stalking, hostile organization contact, pressure to
join offline activities, and moderator access to reports involving children.

## Product Boundaries

- Moderation is role-gated.
- Review is not open to general users.
- Public publication remains curator-controlled.
- Sensitive fields are intentionally kept out of general user workflows.
- Curator edits should improve public clarity and safety, not turn Kintrae into a
  self-service publishing platform.
