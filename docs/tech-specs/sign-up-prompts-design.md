# Sign-up prompts: real people teaser and soft prompt

Status: approved 2026-12-28; copy and privacy reviewed the same day
Date: 2026-12-28

## Intent

More visitors should create an account, without hiding directory content.
Kintrae already asks for sign-in when a visitor tries to act. This adds two
honest reasons to sign in for visitors who are only browsing.

## Goals

- **A. Real people teaser.** A signed-out visitor sees how many people are
  connected to a community, and signs in to see who.
- **B. Soft prompt.** A signed-out visitor who has opened several communities
  gets one dismissible invitation to create an account.
- Know whether each prompt is used.

## Non-goals

- Limiting how many communities, results, or profile fields a visitor can see.
- Saving without an account (earlier option 3).
- Completing a save after sign-in and returning to the same filtered view
  (earlier option 1). This stays the next piece of work.
- Attributing completed sign-ups to a prompt.

## Anti-goals

- Fake people, fake counts, or blurred placeholders that imply people who are
  not there.
- A prompt that blocks the page, takes focus, or returns after it is closed.
- New browser storage that counts or tracks what a visitor views.
- Copy that pressures someone to declare a connection to a community.

## Constraints

- Names, pictures, user ids, and relationship records stay out of signed-out
  HTML and loader data. Only the aggregate count is public.
- The count on the profile must be the same number the results list shows.
- vanilla-extract only, English and Portuguese copy, one component per file.
- Browser storage changes need a row in
  `docs/legal/browser-storage-register.md`.
- Tests only for pure functions (`kintrae-testing-strategy.md`).

## Approaches

| Approach                      | What                                              | Trade-off                                                                  |
| ----------------------------- | ------------------------------------------------- | -------------------------------------------------------------------------- |
| A. Real people teaser         | Real count on profiles, identities behind sign-in | Small lift on its own; no risk to search traffic or trust                  |
| B. Soft prompt after interest | One dismissible invite after several profiles     | Reaches browsers who never tap an action; must stay quiet to keep trust    |
| C. Visit or scroll limit      | Cap profiles or results per session               | Highest short-term lift; hides what Kintrae exists to publish; search risk |
| D. Gate a profile field       | Contact details or address behind sign-in         | Hurts the organizations listed                                             |

Picked: A and B together. They add reasons to sign in without removing
anything a visitor can read today. C and D were rejected because they hide
directory content.

## A. Real people teaser

Today a signed-out visitor always sees a synthetic preview: blurred initials
and the labels Member, Supporter, Interested, under "Who else is here?". It
shows even when nobody is connected.

Change, for signed-out visitors on space and initiative profiles:

- **One or more people connected:** show the real total, up to four blank
  blurred avatar shapes (one per person, capped at four, decorative and hidden
  from assistive technology), one line of text, and the sign-in button.
- **Nobody connected:** show no people teaser. This matches the results list
  and the signed-in profile, which both show nothing at zero.
- The claim notice on profiles without a verified representative is unchanged
  and still shows in both cases.
- Remove the fake initials and the fake Member, Supporter, Interested rows.

```
People connected here
(o)(o)(o)(o)  12 people connected
Names and pictures are visible once you sign in.
[ Sign in to see who is connected here ]
```

Count source: `connection_count` on the public directory view, the same field
the results list reads. Add it to the profile detail query. Signed-in visitors
keep the current list and count from `getOrganizationConnections`.

## B. Soft prompt

A small floating card on community profile pages, for signed-out visitors only.

- **Trigger:** the third different community profile opened in one visit.
- **Counting:** in memory only. Nothing is written to the device for the
  count. It resets on a full page load, so visitors who open profiles in new
  tabs may never see the prompt. That is accepted.
- **Placement:** bottom left on desktop, along the bottom edge on mobile.
  Not modal, does not take focus, no backdrop. It appears only on
  community profiles. Umbrella pages, which are a list and map, neither show it
  nor count toward the trigger, so it never covers the map or result cards. Bottom right was the
  first choice, but there it covered Save, Share, and the people panel's
  sign-in button.
- **What it covers.** A fixed card always sits over something. Measured on a
  real profile: on desktop it sits over the bottom left of the reading column,
  and over the section tabs until the visitor scrolls. On a phone (390 by 844)
  it sits over the section tabs, Save, and Share on first paint, and they clear
  after about 200 pixels of scrolling. This is accepted for now.
- **Keyboard:** while the card is open the page keeps a bottom scroll padding,
  so a focused control is scrolled clear of the card. The page also grows by the
  same amount, so the last footer links can scroll clear too.
- **Closing:** a close button. Closing stores
  `kintrae:join-prompt:v1 = "dismissed"` in local storage, like the existing
  tips, and the prompt does not return in that browser. Selecting the button
  hides the prompt for the rest of that page load without writing to storage.
  If storage is unavailable the prompt stays hidden, the same rule as the
  profile tip.
- **Server render:** closed, like the profile tip.
- **Reduced motion:** no entrance animation when the visitor prefers reduced
  motion.

```
+--------------------------------------------+
| Found a few communities you like?      [x] |
| Create an account to save them and see     |
| who is connected to each one.              |
| No password needed.                        |
| [ Create an account ]                      |
+--------------------------------------------+
```

The button goes to the sign-in page with `next` set to the current profile.

## Sign-in page

Add two login contexts beside `submit-community`, so the sign-in page continues
the sentence the visitor just read:

- `connections` (from A): title "Sign in to see who is connected".
- `join-prompt` (from B): title "Sign in or create your account".

Both keep the existing sign-in methods and privacy text. Unknown context values
are still ignored.

## Measurement

Three PostHog events, with no personal data and no new storage:

- `join_prompt_shown`
- `join_prompt_dismissed`
- `sign_in_prompt_clicked` with `source: "connections" | "join_prompt"`

Outcome: new accounts per 1,000 visits per week, from Supabase and Vercel Web
Analytics, compared with the four weeks before release. Traffic is too low for
an A/B test.

## Copy

Final copy, reviewed on 2026-12-28 in the UX copywriter and legal product
advisor roles. The review record is under Privacy and legal notes.

| Where    | English                                                                                  | Portuguese                                                                                           |
| -------- | ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| A count  | `{{count}} person connected` / `{{count}} people connected` (existing)                   | `{{count}} pessoa ligada` / `{{count}} pessoas ligadas` (existing)                                   |
| A line   | Names and pictures are visible once you sign in.                                         | Os nomes e as fotografias ficam visíveis depois de iniciares sessão.                                 |
| A button | Sign in to see who is connected here (existing)                                          | Inicia sessão para ver quem está ligado a esta organização (existing)                                |
| B title  | Found a few communities you like?                                                        | Encontraste comunidades de que gostas?                                                               |
| B text   | Create an account to save them and see who is connected to each one. No password needed. | Cria uma conta para as guardares e veres quem está ligado a cada uma. Não precisas de palavra-passe. |
| B button | Create an account                                                                        | Criar conta                                                                                          |
| Login, A | Sign in to see who is connected                                                          | Entra para ver quem está ligado                                                                      |
| Login, B | Sign in or create your account                                                           | Entra ou cria a tua conta                                                                            |

## Privacy and legal notes

- The profile count is the aggregate already public in the results list. No
  new personal data is exposed. Small counts on sensitive communities are
  visible today in the list; this design does not change that policy.
- Removing the synthetic preview removes a pattern that could mislead visitors
  about who is connected.
- An earlier idea, "Be the first to connect" at zero, was dropped. It nudges
  people to declare an affiliation, which can be sensitive.
- The view count lives in memory and needs no consent. The dismissal key is a
  visitor-requested preference, the same class as the existing tip keys.

### Review record (2026-12-28)

UX copywriter:

- **Modified.** "Sign in to see who they are." repeated the button and was
  wrong in Portuguese beside "1 pessoa ligada". It is now a count-neutral line
  that says what signing in shows.
- **Modified.** "free account" dropped. Kintrae has no paid tier, and the word
  sounds commercial. "No password needed" already carries the low effort.
- **Modified.** The sign-in title for the soft prompt was "Create your Kintrae
  account". People who already have an account reach the same page, so it is
  now "Sign in or create your account".
- **Modified.** Portuguese sign-in titles use "Entra", like the other titles
  on that page.
- **Accepted.** No new string asks anyone to declare a connection.

Legal product advisor:

- **Accepted.** The aggregate count on signed-out profiles. It is the number
  the results list already publishes, with no identity attached. Policy
  choice, not a legal requirement.
- **Modified.** The dismissal key is written only when the visitor closes the
  prompt. Following the button hides it in memory for that page load. This
  keeps the key a plain visitor-requested preference.
- **Accepted.** The three events carry no personal data and no identifier,
  under the same position as the existing events. The register must list them.

Open question for counsel or operations, outside this change: whether public
connection counts need a minimum threshold on sensitive communities. The
results list shows small counts today.

## Documentation to update

- `docs/product-specs/member-affiliations.md`: signed-out display rule.
- `docs/product-specs/profiles.md`: signed-out people preview.
- `docs/product-specs/discovery.md`: the count note now covers signed-out
  profiles.
- `docs/product-specs/platform.md`: the soft prompt in the authentication
  journey.
- `docs/legal/browser-storage-register.md`: the new key and the event list.
- `docs/legal/vendor-transfer-register.md`: the PostHog event description.
- `app/features/legal/components/legal-page.tsx`: the public privacy notice
  (what signed-out visitors see) and the public storage notice (the new key),
  in both languages, with new version lines.

## Left to the builder

- File placement and component names, following `AGENTS.md`.
- Exact spacing, breakpoints, and z-index, using existing tokens and the
  profile tip as the visual reference.
- Checking the prompt does not overlap sticky elements on mobile profiles.
- Storybook stories for the teaser states and the prompt.
- A unit test for the pure rule that decides whether the prompt shows.

## Calls made by Claude, approved with the design

1. No teaser at zero connections.
2. Trigger at the third profile in one visit, counted in memory.
3. Floating card on profile pages only; closing is permanent in that browser.
4. Sign-in page titles for the two new contexts.
5. Three click and impression events; no sign-up attribution yet.
6. This document lives in `docs/tech-specs/`, beside the other plans.
