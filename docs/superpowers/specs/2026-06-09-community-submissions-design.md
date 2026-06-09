# Community Group And Initiative Submissions Design

## Goal

Allow registered users to propose community groups and initiatives for Kintra,
save incomplete proposals as drafts, attach up to three photos, and submit
completed proposals for admin review without changing published listings
directly.

## User-Facing Language

The public interface uses `community group or initiative` instead of
`organization`.

Examples:

- `Add a community group or initiative`
- `Submit a community group or initiative`
- `My submissions`

Internal code and database structures may continue using `organization` where
that term already represents the domain entity. This avoids unnecessary
technical renaming while making the product language more welcoming to
associations, collectives, cooperatives, community spaces, projects, and
informal groups.

## Scope

This work includes:

- Removing the `For organizations` navigation item
- A public header action for adding a community group or initiative
- Authentication before creating or managing submissions
- Creating and updating draft submissions
- Submitting a completed draft for admin review
- A user-owned submissions list
- Read-only submission details for records under review
- Deleting drafts
- Up to three optional photos per submission
- Owner-scoped database and storage policies
- Clear draft, review, approved, rejected, and archived states

This work excludes:

- Admin moderation screens
- Automatically creating or updating published organization records
- Corrections to existing published listings
- City-presence proposals
- Returning a pending submission to draft
- Public display of submission photos
- Image cropping or editing
- Notifications about moderation decisions

## Routes

- `GET /submissions`: list the authenticated user's submissions.
- `GET /submissions/new`: render an empty submission form.
- `POST /submissions/new`: create a draft or create and submit for review.
- `GET /submissions/:id`: show a user-owned submission and its status.
- `GET /submissions/:id/edit`: edit a user-owned draft.
- `POST /submissions/:id/edit`: save or submit a user-owned draft.
- `POST /submissions/:id/delete`: delete a user-owned draft and its photos.

All submission routes require a verified Supabase user. Anonymous visitors are
redirected to `/login` with the complete internal path as `next`, allowing the
existing login flow to return them to their intended submission page.

The header action is visible to everyone:

- anonymous visitors link to
  `/login?next=%2Fsubmissions%2Fnew`;
- authenticated visitors link to `/submissions/new`.

The signed-in account menu also links to `/submissions` as `My submissions`.

## Submission Data

Create these enum types:

- `submission_status`: `draft`, `pending_review`, `approved`, `rejected`,
  `archived`
- `location_visibility`: `exact`, `approximate`, `neighborhood_only`

Create a `submissions` table with:

- `id` UUID primary key
- `submitter_id` referencing `auth.users`
- `status`
- `name`
- `description`
- `category`
- `address`
- `neighborhood`
- `location_visibility`
- optional `latitude`
- optional `longitude`
- `contact_email`
- `website_url`
- `submitter_relationship`
- optional `source_url`
- optional `supporting_note`
- `created_at`
- `updated_at`
- optional `submitted_at`

`category` stores one of the existing application category keys:

- `food`
- `culture`
- `environment`
- `housing`
- `education`
- `mobility`
- `health`
- `other`

The first version targets Lisbon and does not expose a city selector. City
support can be added when Kintra supports more than one city.

## Draft And Submission Lifecycle

A new record starts as `draft`.

Drafts may contain incomplete data and can be:

- viewed by their submitter;
- edited by their submitter;
- deleted by their submitter;
- submitted by their submitter after full validation.

Submitting a draft atomically changes:

- `status` to `pending_review`;
- `submitted_at` to the current timestamp;
- `updated_at` to the current timestamp.

Once a submission leaves `draft`, the submitter can view it but cannot edit or
delete it. Admin moderation may later change it to `approved`, `rejected`, or
`archived`.

The status transition from `draft` to `pending_review` is implemented through
a database function rather than a general client update. The function verifies
ownership, current status, and all submission requirements before changing
state. This prevents a client from bypassing validation or changing protected
status fields directly.

## Validation

Draft saves require only valid field formats for values that are present.

Submission for review requires:

- name
- description
- category
- neighborhood
- location visibility
- contact email
- website URL
- submitter relationship
- either source URL or supporting note

Address requirements depend on location visibility:

- `exact` requires an address and coordinates;
- `approximate` requires coordinates, while address is optional;
- `neighborhood_only` requires a neighborhood and stores no public precision
  expectation.

URLs must use `http` or `https`. Contact email must be syntactically valid.
Latitude must be between `-90` and `90`; longitude must be between `-180` and
`180`.

The application validates input for clear field-level feedback. The database
submission function repeats the security-relevant completeness and state
checks before accepting a submission for review.

## Photos

Submission photos are optional and limited to three per submission.

Create:

- a private Supabase Storage bucket named `submission-photos`;
- a `submission_photos` table containing submission ID, submitter ID, storage
  object path, original file name, MIME type, byte size, sort order, and
  timestamps.

Storage paths use:

`<submitter-id>/<submission-id>/<photo-id>.<extension>`

The bucket restricts uploads to supported image MIME types and a defined
per-file size limit. The implementation uses a 10 MB maximum per image.

Database constraints keep photo sort order between zero and two and unique per
submission. A database trigger prevents more than three photo records for one
submission.

The authenticated submitter may upload, read, and delete objects only inside
their own first-level folder and only while the corresponding submission is a
draft. Admins may read submission photos for moderation. Pending and reviewed
photos are read-only to the submitter.

Photo metadata is inserted only after a successful upload. If metadata
insertion fails, the application attempts to delete the uploaded object.
Deleting a draft removes its storage objects before deleting the submission;
database cascade removes photo metadata. Any storage cleanup failure is
reported as a safe retryable error rather than silently orphaning user data.

## Row-Level Security

RLS is enabled for both submission tables.

Authenticated submitters may:

- insert submissions only with their own `submitter_id` and `draft` status;
- select only their own submissions;
- update only their own drafts without changing ownership or status;
- delete only their own drafts;
- insert, select, and delete their own draft photo metadata.

No anonymous table or storage access is granted.

Admins may select all submissions and photos through the existing protected
`user_roles` table and `private.has_role('admin')` function. The initial
migration grants only the access needed for this submission workflow. Admin
status updates and moderation decisions remain outside this feature's UI.

General client updates cannot change:

- `submitter_id`
- `status`
- `submitted_at`

The draft submission database function is executable by authenticated users
and operates only on a draft owned by `auth.uid()`.

Storage object policies mirror database ownership and draft status. A private
bucket is required because submission photos are unreviewed content and must
not have public URLs before moderation.

## Submission Form

The form is titled `Submit a community group or initiative` and includes:

- Name
- Description
- Category
- Address
- Neighborhood
- Location privacy: Exact, Approximate, or Neighborhood only
- Latitude and longitude when the selected privacy level requires coordinates
- Contact email
- Website
- Your relationship to this group or initiative
- Source URL
- Supporting note
- Up to three optional photos

At least one of Source URL or Supporting note is required only when submitting
for review. The form explains why location privacy matters and adjusts address
and coordinate requirements when the selection changes.

Actions:

- `Save draft`
- `Submit for review`

Save draft remains available with incomplete required submission fields.
Submit for review validates the complete proposal. Successful draft saves go
to the submission detail page with a saved confirmation. Successful
submission goes to the same page with an under-review confirmation.

## My Submissions

`/submissions` presents the authenticated user's records ordered by most
recently updated.

Each row includes:

- community group or initiative name, with `Untitled draft` fallback;
- updated date;
- status label;
- an action to view;
- Edit and Delete actions only for drafts.

Status labels:

- `draft`: Draft
- `pending_review`: Under review
- `approved`: Approved
- `rejected`: Rejected
- `archived`: Archived

The page includes an `Add a community group or initiative` action.

## Submission Detail

The detail page shows the submitted fields, photo previews through temporary
signed URLs, and the current status.

Draft details include Edit and Delete actions. Pending, approved, rejected,
and archived details are read-only. The page does not imply that an approved
submission has already been published because publication is a separate
moderation operation.

## Error Handling

- Authentication failures redirect through login with a safe internal return
  path.
- Field errors appear next to the corresponding controls.
- Cross-field source/note and location errors appear near the related field
  group.
- A fourth photo is rejected before upload.
- Unsupported image types and oversized images are rejected before upload.
- Upload failure leaves the submission as a draft and identifies the failed
  photo.
- Database failures preserve entered values and show a generic retry message.
- Ownership or status violations return `404` or `403` without revealing
  another user's submission details.
- All responses propagate Supabase cookie headers.
- Raw database, storage, identifiers, and policy errors are not rendered to
  users.

## Testing

Utility tests cover:

- draft input normalization;
- full submission validation;
- source URL or supporting note requirement;
- location-visibility requirements;
- email, URL, and coordinate validation;
- photo count, MIME type, and file-size validation;
- human-readable status labels.

Route and integration tests cover:

- anonymous redirect to login with the intended return path;
- authenticated draft creation;
- draft updates and deletion;
- transition to pending review;
- rejection of incomplete submissions;
- rejection of edits or deletion after submission;
- owner-only reads and mutations;
- maximum three-photo enforcement;
- storage cleanup after metadata or draft-deletion failures;
- user submission listing and status display.

The full suite must include migration/RLS verification against a local or
isolated Supabase environment. Critical browser journeys belong in the future
Cypress submission suite defined by the project testing strategy.

Verification also includes typecheck, production build, and manual browser
checks of responsive form, list, detail, validation, and photo-upload states.

## Security And Privacy Notes

- `auth.getUser()` is the application identity verification boundary.
- RLS remains the database and storage authorization boundary.
- Submitter identity and application roles never come from user-editable
  metadata.
- Pending submissions never alter published organization records directly.
- Unreviewed photos remain private.
- Location visibility is recorded with each proposal and must be enforced when
  moderators later publish location data.
- Service-role credentials are unnecessary for ordinary submission actions.
