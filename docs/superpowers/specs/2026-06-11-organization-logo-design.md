# Organization Logo Design

## Goal

Add one optional logo to each organization. Community submitters and curators
can upload, replace, or remove the logo. Public organization profiles display
the logo beside the organization name while retaining the existing hero media.

## Scope

The feature includes:

- PNG, JPEG, and WebP uploads up to 2 MB
- logo management in community submission and curator edit flows
- one current logo per organization
- public display beside the organization name
- server-side validation, storage authorization, and automated tests

SVG support, image editing, multiple logo variants, logo history, and generated
initials are out of scope.

## Data Model

Add nullable logo metadata columns to `public.organizations`:

- `logo_object_path text`
- `logo_original_name text`
- `logo_mime_type text`
- `logo_byte_size bigint`

The migration adds checks that:

- `logo_mime_type` is null or one of `image/png`, `image/jpeg`, and
  `image/webp`
- `logo_byte_size` is null or between 1 and 2,097,152 bytes
- logo metadata is either entirely null or entirely populated

A separate table is unnecessary because an organization has at most one
current logo and logo history is not required.

## Storage

Use the existing private `submission-photos` Supabase Storage bucket and its
signed-URL delivery pattern. Store logos at:

`<uploader-user-id>/<organization-id>/logo/<uuid>.<extension>`

Storage policies permit:

- a submitter to insert and delete logo objects for an organization they own
  while it is a draft
- a curator to insert and delete logo objects for pending-review and approved
  organizations
- anonymous and authenticated users to read logo objects only when the path
  belongs to an approved organization
- authenticated owners and curators to read draft and pending-review assets

Public profile loading creates a short-lived signed URL for an approved
organization's logo on the server. The object path remains the persisted
value; signed URLs are never stored in the database.

Replacing a logo uploads the new object, updates the organization metadata,
then deletes the previous object. If the database update fails, the new object
is deleted. If old-object cleanup fails after a successful update, the new
logo remains authoritative and the cleanup error is reported for operational
follow-up rather than reverting to stale metadata.

Removing a logo clears all logo metadata and deletes the object. Draft deletion
also removes the logo object when present.

## Application Model

Submission records expose the stored metadata and an optional signed URL for
edit and detail screens.

Public organization models expose:

- `logoUrl: string | null`

Organization queries select the logo object path and create the signed URL
only when a logo exists. Public list and preview models do not require the logo
in this change; the initial display target is the full organization profile.

## Forms And Actions

Both the community submission form and curator edit form include an optional
single-file logo control with:

- current logo preview when available
- a replacement file input
- a Remove control
- accepted MIME types of PNG, JPEG, and WebP
- text stating the 2 MB limit

The file input uses the `logo` form field. Removal uses a `removeLogo` flag.
Actions validate the file on the server before upload. Client-side `accept`
metadata improves the picker experience but is not treated as validation.
The migration grants only the logo columns needed by the existing submitter and
curator update paths; RLS continues to decide which organization rows each role
may update.

An invalid logo does not change the current logo. The action returns a
localized, user-visible error describing the unsupported type or size limit.
Organization text changes continue to follow the existing draft and curator
edit behavior.

## Public Profile

When `logoUrl` exists, render a compact square logo immediately beside the
organization identity block and name. Use `object-fit: contain`, a neutral
background, a subtle border, and rounded corners so logos with different
aspect ratios remain legible.

The image alt text is `"<organization name> logo"`. If no logo exists, omit the
logo element and preserve the current name alignment. Do not generate initials
or replace the hero media.

## Security

- Authorization remains based on organization ownership, workflow status, and
  the existing curator role helper.
- File names do not determine object paths.
- The server derives extensions from the validated MIME type.
- Uploads use generated UUIDs and do not overwrite existing objects.
- Database checks provide defense in depth for MIME type and byte size.
- Public rendering uses signed URLs from the private bucket.

## Testing

Add focused tests for:

- extracting the optional logo file from form data
- rejecting unsupported MIME types and files over 2 MB
- upload success and metadata persistence
- replacement ordering and cleanup behavior
- removal and draft-deletion cleanup
- submitter and curator storage/database authorization policies
- mapping database logo metadata to application models
- rendering the logo beside the organization name
- preserving the existing layout when no logo exists

Run the existing unit test suite and production build after implementation.

## Acceptance Criteria

- A submitter can add, replace, and remove a valid logo on an owned draft.
- A curator can add, replace, and remove a valid logo during review and while
  editing an approved organization.
- Invalid type or size leaves the existing logo unchanged and shows an error.
- An approved organization's profile displays its logo beside its name.
- Profiles without logos render as they do today.
- Replaced, removed, and draft-deleted logos do not retain authoritative
  database references to obsolete objects.
