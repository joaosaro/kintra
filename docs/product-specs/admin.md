# Admin

## Purpose

The admin area supports user role management for the current MVP.

## Implemented Capabilities

- User directory search
- Role filtering
- Member and curator role assignment
- Role change audit view

## Current Constraints

- Admin users themselves cannot be edited from this screen
- The feature depends on backend role-management RPCs being installed

## Product Implications

- Admin scope is intentionally narrow
- This area manages permissions, not product content
- Operational reliability depends partly on backend database functions
