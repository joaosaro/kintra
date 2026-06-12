# Organization Image Upload Experience

## Summary

Replace the native organization logo and photo file controls with reusable,
accessible drag-and-drop components built with `react-dropzone` and `dnd-kit`.
Files remain local until the user submits the existing multipart form.

The experience applies to every organization form that accepts images:

- New organization submissions
- Draft submission edits
- Curator review edits
- Published organization edits

The logo moves into the first "About the group" section beside the organization
name. Gallery photos remain in their own section and support reordering.

## Goals

- Provide a clear drop target and browse action for logos and gallery photos.
- Show previews before the form is submitted.
- Let users replace or remove a logo.
- Let users add, remove, and reorder up to three gallery photos.
- Preserve photo order across submission and later edits.
- Support pointer, touch, and keyboard interaction.
- Keep the current multipart form actions and server-side storage model.
- Keep English and Portuguese copy aligned.

## Non-Goals

- Immediate or background uploads
- Upload progress or retry queues
- Image cropping, editing, or compression
- More than three gallery photos
- Additional image formats
- A database schema migration

## Dependencies

Use:

- `react-dropzone` for file input ownership, drag-and-drop selection, accepted
  file rules, and accessible root/input bindings.
- `@dnd-kit/core`, `@dnd-kit/sortable`, and `@dnd-kit/utilities` for sortable
  gallery items and pointer, touch, and keyboard sensors.

The components retain native `File` objects and submit them through the
existing `multipart/form-data` forms. They do not call upload endpoints
directly.

## Component Design

### LogoDropzone

`LogoDropzone` is a reusable controlled component for one organization logo.
It accepts an optional existing logo and manages an optional newly selected
file.

Behavior:

- Accept JPEG, PNG, and WebP.
- Enforce the existing 2 MB limit in the browser.
- Render a compact square drop target.
- Open the file picker when the target or browse action is activated.
- Show either the existing signed image or a local object URL preview.
- Selecting a new file replaces the pending selection.
- Removing an existing logo submits the existing `removeLogo=1` field.
- Removing a newly selected logo clears the native file input.
- Display a specific inline rejection message for invalid type or size.
- Revoke object URLs when a file is replaced, removed, or the component
  unmounts.

The component preserves the field name `logo`.

### PhotoDropzone

`PhotoDropzone` is a reusable controlled component that combines existing
photos and newly selected files into one ordered list.

Behavior:

- Accept JPEG, PNG, and WebP.
- Enforce the existing 10 MB per-photo limit in the browser.
- Enforce a maximum of three total items, counting retained existing photos
  and newly selected files.
- Support selecting files by dropping or browsing.
- Show a thumbnail, filename, and remove button for every item.
- Allow reordering with pointer, touch, and keyboard sensors.
- Use a drag handle so remove and browse controls remain independently
  operable.
- Announce additions, removals, rejections, and order changes through an
  `aria-live` status region.
- Show remaining capacity in the drop target.
- Disable additional selection when the list reaches three items.
- Revoke object URLs when new files are removed or the component unmounts.

New files receive stable client-only tokens for the lifetime of the mounted
form. Existing photos use their database IDs.

## Form Layout

### About The Group

The first section uses an identity row on wide screens:

- The name field occupies the flexible left column.
- The compact logo dropzone occupies a fixed-width right column.
- Description and categories continue below at full width.

On narrow screens, the name and logo fields stack in normal document order.
The visible label remains "Logo", and help text states accepted formats and
the 2 MB limit.

This layout is used by both the localized submission form and the curator edit
form. The curator form's publication settings remain before "About the group";
the logo moves into its "About the group" section, not into publication
settings.

### Photos

The photos section renders the ordered gallery before the drop target.
Thumbnail cards use a responsive grid. Each card includes a dedicated drag
handle and remove button. The section explains that the first photo is the
first image shown wherever ordered organization photos are used.

The standalone logo sections are removed. Section numbering in the submission
form is updated so photos become section 04.

## Ordered Form Payload

The photo component submits:

- New files under the existing `photos` field.
- A hidden `photoTokens` JSON array whose token order matches the `photos`
  `FileList`.
- A hidden `photoOrder` field containing a JSON array.

Each `photoOrder` entry is one of:

```json
{ "kind": "existing", "id": "photo-uuid" }
```

```json
{ "kind": "new", "token": "client-token" }
```

The component synchronizes its ordered new-file state back to the native
`photos` input with a `DataTransfer` before submission. This preserves ordinary
multipart form behavior across multiple browse or drop operations. The
parallel `photoTokens` array associates each multipart file with its stable
token and does not rely on filenames being unique.

Removed existing photo IDs are derived by comparing the submitted manifest
with the existing photos loaded by the server. The ordered manifest is
authoritative for final membership and order, replacing the current
`removePhoto` checkboxes.

The server rejects malformed manifests, duplicate IDs or tokens, unknown
existing photo IDs, more than three items, and manifests whose new tokens do
not match submitted files.

## Server Reconciliation

Add a focused parser for the ordered photo payload and a server function that
reconciles the final gallery:

1. Validate that every referenced existing photo belongs to the organization
   and is editable by the current action.
2. Validate new files with the existing server-side type, size, and count
   rules.
3. Remove existing photos omitted from the manifest.
4. Upload new files.
5. Assign final `sort_order` values from zero through two according to the
   manifest.

The `organization_photos` table already stores `sort_order`, so no schema
change is required.

Because `(organization_id, sort_order)` is unique and valid positions are only
zero through two, a full gallery cannot swap positions with ordinary updates.
The reconciliation function stages the current metadata in memory, deletes the
affected metadata rows, and reinserts retained and new rows with their final
IDs and positions. Storage objects for retained photos are not deleted.

If insertion fails, the function restores the staged metadata before returning
an error. Newly uploaded objects and metadata are cleaned up on failure. This
keeps the database schema unchanged while preventing a successful response
from exposing a partial order.

Logo upload and removal continue using the existing server functions.

## Validation And Errors

Client validation improves feedback but does not replace server validation.
Shared constants remain the source of truth:

- Logo: JPEG, PNG, WebP; maximum 2 MB.
- Photos: JPEG, PNG, WebP; maximum 10 MB each.
- Gallery: maximum three photos.

The dropzone displays local inline errors near the affected control. Server
errors continue through each route's existing action error handling. Copy must
distinguish unsupported format, oversized file, and excess photo count.

When a submitted action returns validation errors without redirecting, the
browser cannot safely reconstruct selected `File` objects. The form keeps its
normal fields and existing images, while asking the user to select new local
files again.

## Accessibility

- The drop target is keyboard reachable and has a visible focus state.
- Browse and remove actions use native buttons.
- Drag handles have descriptive accessible labels.
- `dnd-kit` includes a keyboard sensor with sortable coordinates.
- Reordering is possible without pointer input.
- Status changes are announced through a polite live region.
- Images have meaningful alt text when they convey identity; decorative
  thumbnails use empty alt text when the adjacent filename provides the label.
- Color is not the only indication of drag-active, rejection, removal, or
  disabled state.

## Responsive Behavior

- The identity row becomes one column on small screens.
- Photo cards remain large enough for touch targets and wrap from three to one
  column as space decreases.
- Touch dragging uses an activation constraint to avoid accidental reordering
  during page scrolling.
- The drop target remains fully usable when drag-and-drop is unavailable.

## Localization

Add English and Portuguese strings for:

- Drop or browse instructions
- Replace logo
- Remaining photo capacity
- Unsupported image type
- File too large
- Three-photo limit
- Remove image
- Drag to reorder
- Keyboard reorder instructions and announcements

The curator form currently contains English-only labels. The upload components
use the shared translation layer so their image-upload copy is localized in
both form contexts.

## Testing

### Component Tests

- Logo accepts valid files and rejects invalid type or size.
- Logo shows existing and local previews.
- Logo replace and remove operations produce the expected form fields.
- Photos count existing and new items toward the three-item limit.
- Photos reject invalid files and overflow selections.
- Removing a new file updates the native multipart file set.
- Removing an existing photo updates the ordered manifest.
- Reordering produces the correct manifest for existing, new, and mixed lists.
- Keyboard reordering works without pointer events.
- Object URLs are revoked during replacement, removal, and unmount.

### Server Tests

- Ordered payload parsing accepts valid mixed manifests.
- Parsing rejects malformed JSON, duplicates, unknown IDs, token mismatches,
  and more than three items.
- Reconciliation preserves, removes, uploads, and reorders as requested.
- Reordering avoids unique `sort_order` collisions.
- Existing server validation remains authoritative for type and size.

### Form Integration Tests

- Submission forms render the logo beside the name and photos as section 04.
- Curator review and published organization edit forms use the same upload
  components.
- Multipart actions receive the expected logo, photo files, order manifest,
  and token manifest.
- English and Portuguese upload copy renders correctly.

## Acceptance Criteria

- Every organization image form exposes drag-and-drop and browse selection.
- Logo upload appears beside the name in the first organization information
  section and stacks below it on mobile.
- Users see previews before submitting.
- Users can remove or replace a logo.
- Users can add, remove, and reorder up to three photos using pointer, touch,
  or keyboard controls.
- Files upload only when the full form is submitted.
- Saved photo order is returned in the same order on subsequent loads.
- Existing server-side file validation and authorization remain enforced.
- No database migration or immediate-upload endpoint is introduced.
