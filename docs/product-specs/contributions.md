# Contributions

## Purpose

Contributions let signed-in users propose new organizations or corrections
without giving them direct publishing power.

## Implemented Contributor Flows

- Create a new submission
- View submission details
- Edit a pending submission
- Delete a pending submission
- List personal submissions
- Receive feedback after submit or update

## Implemented Submission Fields

- Name
- Description
- City and neighborhood
- Category and categories
- Legal form and entity type
- Website and contact email
- Address
- Latitude and longitude
- Location visibility
- Entrance criteria
- Submitter relationship
- Source URL
- Supporting note
- Optional logo
- Up to two optional photos with manual reordering

## Current Workflow Rules

- Contributions require sign-in
- Submitters cannot publish directly to public discovery
- Pending submissions remain editable and deletable by their submitter
- Curator-only fields such as public position status are excluded from the
  public submission form

## Lifecycle

```mermaid
stateDiagram-v2
    [*] --> pending_review : user submits
    pending_review --> approved : curator approves
    pending_review --> rejected : curator rejects
    approved --> [*]
    rejected --> [*]
```

## What Matters Product-Wise

- This is a moderated contribution system, not open publishing
- The form is designed to capture evidence and context, not just raw text
- Media upload exists, but it is intentionally constrained
