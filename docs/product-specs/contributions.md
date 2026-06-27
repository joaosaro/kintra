# Contributions

## Purpose

Contributions let signed-in users propose new organizations or corrections
without giving them direct publishing power.

The product value is shared community knowledge with editorial accountability.
Contributors help Kintra notice missing or incomplete records; curators decide
what becomes public.

## Contributor Journey

A contributor starts from a signed-in session. They open their submissions area,
create a new submission, provide structured organization information, attach
limited media if useful, and submit the record for review. After submission,
they can inspect the submitted detail page and receive feedback that the record
was submitted or updated.

Pending submissions remain under the contributor's control until review. The
contributor can list personal submissions, edit pending submissions, or delete a
pending submission. Once a submission is approved or rejected, the submission
detail becomes the historical record of that outcome instead of a live public
publishing tool.

## Visual Reference

![Contribution form with organization basics and logo upload](./assets/contribution-form-logo-upload.png)

The contribution form should make the moderation boundary clear before the user
submits information. Contributors provide structured details and optional media
to help Kintra understand the organization, but those inputs do not affect
public listings until reviewed.

## Submitted Information

The contributor supplies the information needed for a curator to evaluate and
shape the record: name, description, city, neighborhood, category data, legal
form, entity type, website, contact email, address, coordinates, location
visibility, entrance criteria, submitter relationship, source URL, supporting
note, optional logo, and up to two optional photos with manual ordering.

## Media Behavior

Contributors may provide limited media to help curators recognize and present
the organization. Media is optional, intentionally constrained, and part of the
reviewed submission rather than direct public publishing.

Contributors can include an optional logo and up to two photos. They should be
able to remove or reorder submitted photos while the submission remains pending.
Approved media can become part of the public organization profile; rejected or
unapproved media should not appear publicly.

## Product Boundaries

- Contributions require sign-in
- Submitters cannot publish directly to public discovery
- Pending submissions remain editable and deletable by their submitter
- Curator-only fields such as public position status are excluded from the
  public submission form
- Contributors do not receive direct access to moderation decisions,
  curator-only classification fields, public publication controls, or hidden
  safety data

## Lifecycle

```mermaid
stateDiagram-v2
    [*] --> pending_review : user submits
    pending_review --> approved : curator approves
    pending_review --> rejected : curator rejects
    approved --> [*]
    rejected --> [*]
```
