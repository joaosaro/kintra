# Taxonomy and Safety

## Categories

Implemented primary category keys:

- Food
- Culture
- Environment
- Housing
- Education
- Mobility
- Health
- Other

## Organization Legal Form

Implemented legal forms:

- Association
- Cooperative
- Informal

## Organization Type

Implemented entity types:

- Space
- Initiative

## Location Visibility

Implemented visibility levels:

- `exact`
- `approximate`
- `neighborhood_only`

These control how much location precision can appear publicly.

## Public Position Status

Kintra includes an implemented curator-managed field describing whether an
organization has a stated public civic or political position connected to its
work.

```ts
public_position_status:
  | "unknown"
  | "no_stated_public_position"
  | "has_stated_public_position"

public_position_text: string | null
```

Meaning:

- `unknown`: Kintra has not yet assessed the organization's stated public
  position
- `no_stated_public_position`: Kintra has not found an explicit public position
  to list
- `has_stated_public_position`: Kintra has identified a stated public civic,
  ideological, advocacy, rights-based, or political position connected to the
  organization's work

Current behavior:

- This field is curator-managed
- Submission authors do not set it
- Public profiles may display it when status and text are present

## Trust and Safety Rules

Current product rules:

- Do not expose more location precision than the selected visibility level
- Do not allow community submissions to publish directly
- Keep curator-only fields and review controls out of the public submission
  surface
- Require sign-in before contribution or saving
- Keep role-restricted views behind member, curator, and admin checks
- Avoid public ratings, rankings, and popularity mechanics

### Location Privacy Rules

- `exact` locations may include address and coordinates
- `approximate` locations require coordinates but should not imply exact street
  precision
- `neighborhood_only` listings should avoid exact coordinate disclosure in the
  public experience

### Public Position Safety Rules

- Do not infer a public position from weak or indirect signals
- Do not expose internal sensitivity judgments on public profiles
- Keep public position text in neutral editorial language
- Exclude political parties, electoral campaign structures, and candidate
  platforms from Kintra's scope
