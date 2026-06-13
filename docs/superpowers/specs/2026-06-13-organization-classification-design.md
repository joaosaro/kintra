# Organization Classification Design

## Summary

Split the current overloaded organization classification concept into two explicit fields on `public.organizations`:

- `organization_legal_form`: `association | cooperative | informal`
- `organization_type`: `space | initiative | null`

`organization_legal_form` is mandatory for all submitted records. `organization_type` is optional and only used to mark the special cases `space` and `initiative`. A `null` `organization_type` means the record is a regular organization.

This change is scoped to the submission and curator review/edit workflows. It also removes draft persistence from the organization submission pipeline. It does not add new public filters or profile display changes.

## Goals

- Represent legal form separately from entity type.
- Avoid storing mixed concepts in a single enum.
- Make submission and curator edit validation explicit and consistent.
- Replace the current draft-capable submission flow with a submission-only review flow.
- Make `organization_legal_form` mandatory for every created record.

## Non-Goals

- Adding discovery filters for legal form or type.
- Redesigning public organization profile pages.
- Broad taxonomy refactors outside the submission and review pipeline.
- Introducing a synthetic `organization` value in `organization_type`.

## Data Model

Add two columns to `public.organizations`:

- `organization_legal_form text not null`
- `organization_type text null`

Allowed values:

- `organization_legal_form in ('association', 'cooperative', 'informal')`
- `organization_type in ('space', 'initiative')` when not null

Semantics:

- Every organization record must have a legal form.
- `organization_type` is only used for exceptional classifications.
- `organization_type = null` means the entity is neither a special-case space nor a special-case initiative.

## Database Migration

Create a new Supabase migration that:

1. Adds `organization_legal_form` and `organization_type` to `public.organizations`.
2. Applies check constraints to both fields.
3. Backfills data from any existing mixed classification column if present in the live schema.
4. Makes `organization_legal_form` non-null after backfill.
5. Removes the old mixed column if application code no longer depends on it.
6. Removes draft-only database behavior that is no longer needed by the application workflow.

Backfill mapping from the old mixed concept:

- `registered-association` -> `organization_legal_form = 'association'`, `organization_type = null`
- `cooperative` -> `organization_legal_form = 'cooperative'`, `organization_type = null`
- `informal-collective` -> `organization_legal_form = 'informal'`, `organization_type = null`

If the database does not currently contain a persisted mixed classification column, the migration remains additive and simply introduces the new columns with the required constraints.

## Application Changes

Update the submission flow:

- Extend `SubmissionFormValues` and `SubmissionRecord` with `organizationLegalForm` and `organizationType`.
- Parse both fields in `submissionFormFromFormData`.
- Remove save-draft behavior from the route, actions, and form UI.
- Create new organizations directly in the reviewable state instead of persisting draft records.
- Require `organizationLegalForm` on every submission.
- Allow `organizationType` to be omitted.
- Surface validation errors for invalid enum values even if the client sends unexpected input.

Update the curator edit flow:

- Add editable controls for `organization_legal_form` and `organization_type`.
- Load and persist both fields through the existing edit action/loader path.
- Enforce the same allowed-value rules server-side.

UI behavior:

- `organization_legal_form` is always mandatory.
- `organization_type` is optional.
- `organization_type` is mutually exclusive: only one of `space` or `initiative`, or empty.
- Users can no longer save partially completed submissions.

## Labels

Stable stored values:

- legal form: `association`, `cooperative`, `informal`
- type: `space`, `initiative`

Localized labels stay in the UI layer. The Portuguese wording can be rendered independently of the stored values.

## Error Handling

- Reject unsupported values server-side during normalization/validation.
- Return field-specific errors for missing mandatory legal form.
- Preserve existing validation behavior for unrelated submission fields.
- Remove draft-specific validation branches and apply one submission validation path.

## Testing

Verify:

- form parsing correctly handles `organizationLegalForm` and `organizationType`
- submissions fail validation when legal form is missing
- invalid legal form or type values are rejected server-side
- curator edits round-trip both fields correctly
- existing rows remain readable after the migration and backfill
- users cannot trigger or persist draft saves anymore

## Risks And Tradeoffs

- Removing drafts saves database space but also removes the ability to pause and resume partially completed submissions.
- If old mixed values exist in more than one layer, migration and code removal must be coordinated to avoid temporary mismatches.
- Leaving `organization_type` nullable is semantically cleaner than adding `organization`, but any future analytics or filtering code must handle `null` intentionally.

## Implementation Notes

- Keep the naming split clear in TypeScript by using `organizationLegalForm` and `organizationType` in form/application code, mapped to snake_case database fields at the boundary.
- Prefer a select input for legal form and an optional select for type to match the mutually exclusive requirement.
- Keep this change local to submissions and curator editing unless a later task explicitly expands the public-facing surface.
