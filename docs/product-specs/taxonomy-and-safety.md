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

## Political Alignment Disclosure

Kintra includes an implemented curator-managed field describing whether an
organization has disclosed a political alignment, or whether public behavior
suggests a non-official tendency.

```ts
public_position_status:
  | "neutral"
  | "unofficial_tendency"
  | "official_alignment"
  | null

public_position_text: string | null
```

Meaning:

- `neutral`: the organization is neutral across major political alignments; this
  does not imply that it has no positions on political issues
- `unofficial_tendency`: the organization has no official political alignment,
  but observable public behavior suggests a possible tendency
- `official_alignment`: the organization has explicitly stated or acted on a
  political alignment, such as supporting or opposing a policy, party,
  candidate, movement, government action, or campaign

Current behavior:

- This field is curator-managed
- The classification is optional; `null` means that no classification has been
  provided
- Submission authors do not set it
- Public profiles show the disclosure level only when one has been provided and
  may display explanation text when present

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
