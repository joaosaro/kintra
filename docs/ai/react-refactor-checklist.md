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
- Avoid broad prop objects that mix data, UI state, handlers, and auth flags.
- Preserve dynamic imports for heavy browser libraries such as MapLibre.
- Keep vanilla-extract styles with the owning component or feature.
- Add focused tests only around extracted logic or high-risk behavior.

## Priority Checklist

- [ ] Split discovery filter state out of
  `app/features/discovery/components/discovery-shell.tsx`.
  Consider a feature-local `useDiscoveryFilters` hook or reducer that owns query,
  category, organization type, legal form, umbrella structure, disclosure
  filters, location filter persistence, and reset behavior.

- [ ] Reduce `ResultsPanel` prop drilling in
  `app/features/discovery/components/results-panel.tsx`.
  Group props into `filters`, `filterActions`, and `selection`, or introduce a
  discovery-scoped provider that is mounted only by `DiscoveryShell`.

- [ ] Split `ResultsPanel` into smaller render components.
  Good first cuts are `DiscoveryIntro`, `DiscoveryFiltersBar`,
  `DiscoveryResultsMeta`, `UmbrellaResultRow`, `OrganizationResultRow`, and
  `EmptyResults`.

- [ ] Extract organization profile browser effects from
  `app/features/organizations/components/organization-profile.tsx`.
  Good first hooks are `useProfileSectionNav`, `useShareOrganization`, and
  `useOptimisticSave`.

- [ ] Split `OrganizationProfile` into focused sections.
  Good first components are `ProfileHero`, `ProfileOwnershipBadge`,
  `ProfileTabs`, `AboutSection`, `ActivitiesSection`, `SupportSection`, and
  `ProfileMapSection`.

- [ ] Deduplicate address autocomplete across submission and review flows.
  `app/features/submissions/components/address-autocomplete.tsx` and
  `app/features/review/components/address-autocomplete.tsx` share Photon
  request logic, suggestion formatting, coordinate state, and map toggle
  behavior. Extract shared logic into a hook or shared feature component.

- [ ] Deduplicate `LocationPickerMap`.
  The submission and review versions are effectively the same except for style
  ownership. Move the MapLibre behavior to one component that accepts a
  `className`.

- [ ] Extract shared organization form field groups.
  `SubmissionForm` and `OrganizationEditForm` repeat entity type, identity,
  category, location, contact, source, and media sections. Prefer shared field
  groups while keeping submission and curator workflow wrappers separate.

- [ ] Revisit `SiteHeader` ownership.
  `app/components/ui/site-header/index.tsx` currently depends on root route
  data and a discovery helper. Either move it out of `components/ui` into an
  app-shell layer, or pass explicit viewer, pending-count, and tagline props.

- [ ] Move admin-user action helpers out of
  `app/routes/admin.users.tsx`.
  `buildAdminUsersPath`, feedback mapping, and multi-intent action handling can
  live beside the existing `app/lib/admin/admin.server.ts` helpers when this
  area changes next.

- [ ] Introduce a reusable popover/dialog primitive only when another custom
  popover appears.
  `MoreFiltersChip` owns portal, positioning, escape handling, scroll handling,
  and focus behavior. Extracting this becomes worthwhile when the same behavior
  is needed outside discovery filters.

- [ ] Replace large inline prop object types with named `Props` types when
  touching those files.
  This is most useful for components with more than five props or with grouped
  state/handler contracts.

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
