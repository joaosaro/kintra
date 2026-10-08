# React Refactor Checklist

Use this checklist to plan incremental React refactors without changing product
behavior opportunistically. The goal is to keep components small, reduce prop
drilling, and preserve Kintrae's current route, feature, lib, and vanilla-extract
boundaries.

## Refactor Principles

- Prefer feature-scoped hooks or providers before introducing app-wide context.
- Keep route modules focused on loader/action orchestration and page entry.
- Keep feature UI under `app/features/<feature>/components`.
- Move genuinely reusable UI primitives to `app/components/ui` only when they
  are domain-neutral.
- Move reusable business rules, formatting, and workflow helpers to `app/lib`.
- Keep browser-only effects in small hooks or focused leaf components.
- Keep React components to one component per file; use sibling component files
  and type-only files instead of local component definitions.
- Avoid broad prop objects that mix data, UI state, handlers, and auth flags.
- Preserve dynamic imports for heavy browser libraries such as MapLibre.
- Keep vanilla-extract styles with the owning component or feature.
- Add focused tests only around extracted logic or high-risk behavior.

## Priority Checklist

- [x] Split discovery filter state out of
      `app/features/discovery/components/discovery-shell.tsx`.
      Consider a feature-local `useDiscoveryFilters` hook or reducer that owns query,
      category, organization type, legal form, umbrella structure, disclosure
      filters, location filter persistence, and reset behavior.

- [x] Reduce `ResultsPanel` prop drilling in
      `app/features/discovery/components/results-panel.tsx`.
      Group props into `filters`, `filterActions`, and `selection`, or introduce a
      discovery-scoped provider that is mounted only by `DiscoveryShell`.

- [x] Split `ResultsPanel` into smaller render components.
      Good first cuts are `DiscoveryIntro`, `DiscoveryFiltersBar`,
      `DiscoveryResultsMeta`, `UmbrellaResultRow`, `OrganizationResultRow`, and
      `EmptyResults`.

- [x] Extract organization profile browser effects from
      `app/features/organizations/components/organization-profile.tsx`.
      `useProfileSectionNav` and `useShareOrganization` now own the browser effect
      logic. `useOptimisticSave` can still be considered in a later profile pass.

- [x] Split `OrganizationProfile` into focused sections.
      The profile route component now delegates the hero, section tabs, about,
      activities, support, and map rendering to focused local components. A
      separate `ProfileOwnershipBadge` is still a possible future micro-extraction
      if the ownership badge behavior grows.

- [x] Deduplicate address autocomplete across submission and review flows.
      `app/features/submissions/components/address-autocomplete.tsx` and
      `app/features/review/components/address-autocomplete.tsx` share Photon
      request logic, suggestion formatting, coordinate state, and map toggle
      behavior. Extract shared logic into a hook or shared feature component.

- [x] Deduplicate `LocationPickerMap`.
      The submission and review versions are effectively the same except for style
      ownership. Move the MapLibre behavior to one component that accepts a
      `className`.

- [x] Extract shared organization form field groups.
      Submission and review/edit forms now share contact and source fields through
      `OrganizationContactFields`, plus shared category, neighborhood, address
      autocomplete, and map-picker components under the organizations feature.

- [x] Revisit `SiteHeader` ownership.
      `app/components/ui/site-header/index.tsx` currently depends on root route
      data and a discovery helper. Either move it out of `components/ui` into an
      app-shell layer, or pass explicit viewer, pending-count, and tagline props.

- [x] Move admin-user action helpers out of
      `app/routes/admin.users.tsx`.
      `buildAdminUsersPath`, feedback mapping, and multi-intent action handling can
      live beside the existing `app/lib/admin/admin.server.ts` helpers when this
      area changes next.

- [x] Introduce a reusable popover/dialog primitive only when another custom
      popover appears.
      `MoreFiltersChip` now uses `usePortaledPopover` for portal readiness,
      positioning, escape handling, scroll handling, and focus behavior.

- [x] Replace large inline prop object types with named `Props` types when
      touching those files.
      Large touched components now use named prop contracts for profile sections,
      shared contact fields, and discovery filter popover sections.

- [x] Apply one-component-per-file to the refactored surface.
      Discovery results, profile sections, initiative discovery pane, filter option
      groups, and shared source fields now live in dedicated component files.

## Extraction Candidates

### Discovery

- `useDiscoveryFilters`
- `useDiscoverySelection`
- `DiscoveryFiltersProvider`
- `DiscoveryResultsList`
- `UmbrellaResultRow`
- `OrganizationResultRow`

### Organization Profiles

- `useProfileSectionNav`
- `useShareOrganization`
- `ProfileHero`
- `ProfileSections`
- `ProfileMapSection`
- `ProfileOwnershipBadge`

### Forms And Location

- `useAddressAutocomplete`
- `AddressAutocompleteField`
- `LocationPickerMap`
- `OrganizationIdentityFields`
- `OrganizationLocationFields`
- `OrganizationContactFields`
- `OrganizationMediaFields`

### App Shell

- `AppHeader`
- `AccountMenu`
- `MobileNavigationDrawer`
- `LanguageSwitcher`
- `useBodyScrollLock`

## Verification Guidance

For each refactor pass, run the smallest useful checks:

- Type and route changes: `npm run typecheck`
- Component logic or import-boundary changes: `npm run lint`
- Broad component or styling changes: `npm run build`
- UI behavior changes: inspect the affected route in the browser when practical
- Shared extracted logic: add focused tests only if the testing strategy allows
  it and the behavior is non-trivial

Do not combine unrelated checklist items in one change unless the extraction
requires it.
