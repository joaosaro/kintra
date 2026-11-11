# Contributions

## Purpose

Contributions let visitors propose new organizations or corrections without
giving them direct publishing power.

The product value is shared community knowledge with editorial accountability.
Contributors help Kintrae notice missing or incomplete records; curators decide
what becomes public.

## Contributor Journey

Submitting a community requires signing in. Signed-out visitors who open the
contribution form are sent straight to the sign-in page, which explains what
comes next: it takes about 5 minutes, only the type of community, its name and
where it is (city or neighborhood) are required, and nothing is published
before review. After signing in, they return to the form. The server rejects
submissions without a session. Signed-in contributors provide structured organization
information, can attach limited media if useful, submit the record for review,
inspect the submitted detail page, and receive feedback that the record was
submitted or updated.

Pending submissions remain under the contributor's control until review. The
contributor can list personal submissions, edit pending submissions, or delete a
pending submission. Once a submission is approved or rejected, the submission
detail becomes the historical record of that outcome instead of a live public
publishing tool.

## Visual Reference

![Contribution form with organization basics and logo upload](./assets/contribution-form-logo-upload.png)

The contribution form should make the moderation boundary clear before the user
submits information. Contributors provide structured details and optional media
to help Kintrae understand the organization, but those inputs do not affect
public listings until reviewed.

## Submitted Information

The contributor supplies the information needed for a curator to evaluate and
shape the record: name, description, city, neighborhood, category data, legal
form, entity type, website, contact email, address, coordinates, location
visibility, how to join, featured activities, entrance criteria, submitter
relationship, source URL, supporting note, optional logo, and up to two optional
photos with manual ordering. An exact map location requires coordinates; its
textual address may be omitted.

## Media Behavior

Signed-in contributors may provide limited media to help curators recognize and
present the organization. Media is optional, intentionally constrained, and part
of the reviewed submission rather than direct public publishing.

Contributors can include an optional logo and up to two photos. They should be
able to remove or reorder submitted photos while the submission remains pending.
Approved media can become part of the public organization profile; rejected or
unapproved media should not appear publicly.

Before new media is accepted, the contributor confirms that they may share and
license it, that identifiable people agreed to publication, and that no child
appears without guardian consent. The server verifies the decoded image format,
rejects a mismatch with the declared MIME type, auto-rotates and re-encodes the
image to WebP, and discards source metadata including EXIF GPS. The attestation
is versioned and retained with the contribution record. Curators use the legal
notice workflow for disputed copyright, portrait, child-safety, or sensitive
media and may withhold or remove media during assessment.

If a logo upload fails, the retry flow must require the contributor to select
the logo again or explicitly choose to continue without it. A failed upload must
not be silently treated as though the contributor removed the logo.

## Product Boundaries

- Basic text contributions do not require sign-in
- Media uploads and submitter-owned editing/deletion require sign-in
- Submitters cannot publish directly to public discovery
- Pending submissions remain editable and deletable by their submitter
- Curator-only fields such as public position status are excluded from the
  public submission form
- Contributors do not receive direct access to moderation decisions,
  curator-only classification fields, public publication controls, or hidden
  safety data

## Multi-step Submission

The new-community form shows one section at a time. Step 0 is the eligibility
criteria (see below), then Type, About, Place, Contact, Photos. A progress
indicator names the current step ("Step 2 of 5"), estimates the time left (about
8 minutes in total, most of it in About) and lets
people go back to any step they have reached. Next checks the current
step's required fields before moving on. If the server returns errors, the form
reopens the first step with a problem. Everything stays in one form and one
submission, so nothing is saved between steps. Without JavaScript, and when
editing a submission, all sections show on one page.

## Eligibility Guide

The submission form opens with a short, read-only "Before you submit" checklist
(not checkboxes, so no extra attestation). In the multi-step form it is step 0,
so it doesn't count as a step to fill in; on the edit page it sits at the top. Kintrae lists communities that are:

- open to others who fit their criteria, manifesto or rules, to take part, help out and grow;
- not run for profit, including disguised profit. Paid staff are fine, but the
  group itself rests on community and volunteers;
- meant to last, held together by a shared sense of belonging rather than a
  one-off project or a single material goal.

Each criterion shows two short example lists, "We list" (✓) and "We don't
list" (✗), side by side (stacked on narrow screens).

Moderation remains the enforcement point.

## Lifecycle

```mermaid
stateDiagram-v2
    [*] --> pending_review : user submits
    pending_review --> approved : curator approves
    pending_review --> rejected : curator rejects
    approved --> [*]
    rejected --> [*]
```
