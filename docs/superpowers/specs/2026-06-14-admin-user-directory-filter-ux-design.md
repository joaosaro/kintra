# Admin User Directory Filter UX Design

## Status

- Date: June 14, 2026
- Scope: Clarify that the admin user directory lists users before filtering

## Goal

Make the complete registered-user directory the obvious default state. Search and
role selection remain optional server-driven filters rather than appearing to be
required before users can be listed.

## Design

- Keep loading the directory with an empty search query and the `all` role filter.
- Present the directory count and table as the primary content.
- Label the controls as `Filter users` to establish that they refine an existing
  list.
- Keep the existing explicit `Apply filters` submission behavior.
- Show a `Clear filters` action only when a search query or non-`all` role filter
  is active.
- Reset by linking to the localized admin users route without query parameters.
- Use `No users match these filters.` when active filters return no rows.
- Use `No registered users found.` when the unfiltered directory is empty.

## Data Flow

The route loader and admin RPC remain unchanged. An empty query and `all` role
continue to request the first bounded set of registered users. Applying filters
uses the existing GET form and query parameters. Clearing filters navigates back
to the route without query parameters and reloads the default directory.

## Accessibility And Responsive Behavior

- Keep visible labels for search and role controls.
- Render clear filtering actions as links or buttons with explicit text.
- Preserve the existing single-column mobile form layout.
- Do not hide the directory behind a collapsible filter panel.

## Verification

- Opening `/admin/users` without query parameters shows registered users.
- Applying a search or role filter narrows the list.
- Clearing active filters restores the complete default list.
- Empty-state copy distinguishes an empty directory from filters with no matches.
- English and Portuguese translations cover all new text.
