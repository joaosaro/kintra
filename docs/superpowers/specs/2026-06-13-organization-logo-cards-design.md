# Organization Logo Cards Design

## Goal

Show organization logos in discovery result rows and map preview cards. When an
organization has no logo, use a deliberate category-accented variation instead
of an empty or generic image placeholder.

## Data Flow

- Include `logo_object_path` in organization summary queries.
- Batch-create signed URLs for all summary rows that have logo paths.
- Map signed URLs back to `OrganizationSummary.logoUrl`.
- Treat individual signing failures or missing signed URLs as `logoUrl: null` so
  discovery remains available.

## Result Rows

- With logo: render a compact, contained logo thumbnail before the text.
- Without logo: render the existing category mark inside a category-toned visual
  block of the same footprint.
- Keep selection, save, profile navigation, and responsive behavior unchanged.

## Map Preview Card

- With logo: replace the decorative venue placeholder with a contained logo.
- Without logo: render a larger category-toned panel with the category mark.
- Keep the text and actions unchanged.

## Accessibility

- Logo images use alt text based on the organization name.
- Category fallbacks are decorative because the adjacent text already identifies
  the organization and category.

## Verification

- Unit-test summary logo URL mapping and graceful signing failure.
- Component-test both logo and category-fallback variants.
- Run tests, typecheck, lint on changed files, and production build.
