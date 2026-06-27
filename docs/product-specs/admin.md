# Admin

## Purpose

The admin area supports user role management for the current MVP.

## Administrator Journey

An administrator enters the user administration area from role-aware navigation.
They search the user directory, filter by role, inspect the current role state,
and assign or remove member and curator roles. They can also review role-change
audit history to understand how access changed over time.

## Product Boundaries

- Admin scope is intentionally narrow.
- This area manages permissions, not product content.
- Admin users themselves cannot be edited from this screen.
- Role management should support moderation operations without expanding into a
  general administration suite.
