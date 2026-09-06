# Admin

## Purpose

The admin area supports user role management and account deletion for the
current MVP.

## Administrator Journey

An administrator enters the user administration area from role-aware navigation.
They use the tabbed administration surface to search the user directory, filter
by role, inspect the current role state, assign member, curator, or admin roles,
and delete user accounts that should no longer exist. They can switch to the
audit tab to review role-change history and understand how access changed over
time.

## Operational Notifications

When email notifications are configured, Kintrae sends an administrator email
when a user registers, a new organization submission is created, a community
idea is created, or a user submits an organization ownership request. These
emails are awareness signals; moderation decisions and access changes still
happen inside the app.

## Product Boundaries

- Admin scope is intentionally narrow.
- This area manages permissions, not product content.
- Only admins can promote, demote, or delete users.
- Administrators cannot change their own current role from this screen.
- Administrators cannot delete their own current account from this screen.
- Role management should support moderation operations without expanding into a
  general administration suite.
