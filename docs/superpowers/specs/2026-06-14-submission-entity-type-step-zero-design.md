# Submission Entity Type Step Zero

## Goal

Make contributors classify a submission as either a space or an initiative before
providing the rest of its details.

## Form Design

Add a new first section to the existing single-page submission form:

- Number: `00`
- Heading: `What are you submitting?`
- Description: `Choose the option that best describes it.`
- Required radio options: `Space` and `Initiative`
- Supporting line:
  `Space: centered on a permanent venue, such as a cultural association or cooperative bookstore. Initiative: not defined by one venue, such as a mutual-aid network or neighborhood collective.`

The supporting line distinguishes the types by whether the organization is
centered on a permanent venue and gives two examples of each. The controls use
the existing `organizationType` form field and values (`space` and
`initiative`).

Remove the current optional entity type select from section `01`. The
`Regular organization` option will no longer appear in the contributor form.
Section numbers `01` through `04` remain unchanged.

## Validation And Compatibility

`organizationType` becomes required for new and edited submissions. If neither
radio is selected, validation returns an error attached to step `00`.

Existing pending submissions with no entity type remain editable: the form
loads with neither option selected, preserves all other values, and requires the
contributor to choose a type before saving.

No database migration or data rewrite is required. Curator and public profile
interfaces are outside this change.

## Localization

Add English and Portuguese translations for the new heading, description,
supporting line, and required-field validation message. Reuse the existing
translations for `Space` and `Initiative`.

## Verification

- Type checking and linting pass.
- The new submission form renders step `00` before step `01`.
- Only `Space` and `Initiative` are offered.
- Submitting without a selection shows the localized validation error.
- A selected type survives a failed submission and edit-form reload.
- Existing submissions without a type can be opened but cannot be saved until
  one is selected.
