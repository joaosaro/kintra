# Profiles

## Purpose

Organization profiles turn discovery into understanding. They explain what an
organization is, where it is, and how a person might engage with it.

## Implemented Profile Content

Profiles can include:

- Name and acronym
- Description
- Category and taxonomy labels
- Legal form and entity type
- Neighborhood and city
- Address and postal code
- Website, email, and phone
- Entrance criteria
- Activity and hours labels
- Quote
- Logo and up to two hero images
- Featured activities
- Support options
- Related organization recommendations
- Political alignment disclosure and explanation

## Implemented Interactions

- Return to discovery results
- Save or unsave organization when authenticated
- Sign-in redirect when unauthenticated users try to save
- Share via Web Share API or clipboard fallback
- Curator-only edit entry point
- In-page section navigation for About, Activities, How to help, and Map

## Saved Behavior

Saving is personal bookmarking.

Current behavior:

- Only authenticated users can save
- Saved state appears in profile and discovery UI
- Saving does not create public signals, collections, or recommendations

## Political Alignment Disclosure Display

Profiles may show a "Political alignment disclosure" info row with one of three
values when a curator has provided a classification:

- `neutral`
- `unofficial_tendency`
- `official_alignment`

Profiles may also show explanation text when `public_position_text` is present.
This field is optional, curator-managed, and is not set by ordinary
contributors.

## What Matters Product-Wise

- A profile should answer "what is this?" and "how do I engage?" quickly
- Profiles should feel editorial and human, not like database records
- Save/share actions support lightweight participation without turning Kintra
  into a social platform
