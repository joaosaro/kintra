# Organization Profile Section Navigation Design

## Goal

Replace the organization profile's desktop horizontal tabs with a sticky right-side section menu. The menu remains in-page navigation: selecting an item scrolls to its section, and the active item updates as the user scrolls.

## Scope

This change applies only to the organization profile sections:

- About
- Activities
- How to help
- Map

The site header and route navigation remain unchanged.

## Layout

After the organization hero, the profile uses a two-column desktop layout:

- The left column contains the existing profile sections.
- The right column contains the section menu.

The menu is sticky below the site header and remains visible while the section content scrolls. It uses a compact vertical treatment that does not compete with the organization content.

Below the existing desktop breakpoint, the layout returns to one column and the menu keeps the current horizontal, overflowable tab treatment. This avoids consuming limited mobile width with a side rail.

## Navigation Behavior

Each menu item remains a standard hash link so navigation works without JavaScript and preserves browser history and direct-link behavior.

When JavaScript is available:

- Selecting a menu item smoothly scrolls to the corresponding section.
- The URL hash identifies the selected section.
- The active menu item updates as the user scrolls through sections.
- Initial hash navigation identifies the matching menu item.

Section scroll margins account for the sticky site header so headings are not hidden after navigation.

## Active Section Tracking

Use `IntersectionObserver` rather than a continuous scroll handler.

The observer watches the four profile sections with a header-aware root margin. The active section is the visible section closest to the top content threshold. When no section crosses the primary threshold during a fast scroll, the implementation keeps the most recently active section rather than clearing the menu state.

The component stores only the active section identifier. Section metadata is a stable local configuration shared by the menu and observer setup.

## Transitions

The active menu item transitions between neutral and selected states using color, background, and a small directional indicator. Hover and focus states use the same visual language.

Scrolling uses smooth behavior for direct menu interactions. Users who request reduced motion receive immediate scrolling and no animated menu transitions.

## Accessibility

- Keep the wrapper as a `nav` with the existing translated profile-sections label.
- Keep each item as a real anchor with an `href` pointing to a section ID.
- Mark the active item with `aria-current="location"`.
- Preserve visible keyboard focus.
- Do not require pointer input for any behavior.
- Do not replace native hash navigation with button-only state.

## Component Changes

`OrganizationProfile` will:

- Define stable section metadata.
- Track the active section.
- Observe section visibility after mount.
- Render the existing sections inside a content column.
- Render one responsive navigation component in the side column.

The profile stylesheet will:

- Add the desktop content-and-rail grid.
- Make the desktop menu vertical and sticky.
- Preserve a horizontal menu at smaller widths.
- Add active, hover, focus, and reduced-motion styles.
- Add section scroll margins.

No shared navigation abstraction is needed because this behavior currently exists only on the organization profile.

## Failure And Fallback Behavior

If `IntersectionObserver` is unavailable, hash links and native section navigation still work. The active state follows direct menu selection and initial hash state, but does not update continuously during manual scrolling.

If a hash does not match a known section, the menu defaults to About.

## Verification

- Run ESLint with no errors or warnings.
- Run TypeScript checks.
- Run the production build.
- Run Prettier verification.
- Verify desktop sticky positioning and active-state transitions.
- Verify mobile horizontal scrolling and layout.
- Verify keyboard activation, visible focus, and `aria-current`.
- Verify direct loading of each supported hash.
- Verify reduced-motion behavior.
