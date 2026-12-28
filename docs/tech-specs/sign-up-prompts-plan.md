# Sign-up Prompts Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give signed-out visitors two honest reasons to sign in: the real number of people connected to a community, and one dismissible invitation after the third community they open.

**Architecture:** The profile detail query reads the public `connection_count` aggregate that the results list already uses, and a small teaser component replaces the synthetic preview. The soft prompt keeps its view count in module memory and stores only a "dismissed" flag, copying the existing profile tip (`use-profile-nudge.ts`). Both prompts link to the sign-in page with a login context so its heading matches.

**Tech Stack:** React Router 7 (SSR), React 19, TypeScript, vanilla-extract, react-i18next, PostHog (memory persistence), `node:test`.

**Spec:** `docs/tech-specs/sign-up-prompts-design.md`

## Global Constraints

- Signed-out HTML and loader data never contain names, pictures, user ids, or relationship records. Do not change the signed-out branch of the loader in `app/routes/organizations.$slug.tsx`.
- The profile count is the same field the results list shows: `connection_count` on the public directory view.
- No limit on what signed-out visitors can read. No new dependency.
- The only new browser storage is `kintrae:join-prompt:v1`. The view count is never written to the device.
- vanilla-extract only, tokens from `app/styles/theme.css.ts`, one CSS property per line.
- One React component per file, with a named `Props` type.
- Every new string goes in both `app/locales/en.ts` and `app/locales/pt.ts`. Keys are the English text.
- Tests only for pure functions, with `node:test` and `node:assert/strict`, under `tests/`. No component, hook, or route tests.
- The edit hook runs ESLint and Prettier. Fix what it reports; never disable a rule.
- Commit on `joaosaro/sign-in-adoption`, do not push. Messages follow the repo style (sentence case, imperative) and end with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.

## Review Focus

1. **Exactly one person connected.** The visitor expects singular copy in both languages and one shape. Pinned in Task 1 (copy question) and Task 3 (test).
2. **Missing, zero, negative, or non-numeric count** (umbrella profiles, older data). The visitor expects no teaser, never "0 people" or "NaN". Pinned in Task 3 (test).
3. **The same profile reopened, or its language switched.** It counts once toward the prompt. Pinned in Task 4 (test).
4. **Browser storage blocked.** The prompt stays hidden and the page works. Pinned in Task 4 (test and manual check).
5. **Unknown or missing `context` on the sign-in URL.** The default heading shows; a raw parameter never becomes copy. Pinned in Task 2 (test).

---

### Task 1: Copy and privacy review

`AGENTS.md` requires both specialist roles for user-facing privacy work. This task settles the copy before any code uses it.

**Files:**

- Modify: `docs/tech-specs/sign-up-prompts-design.md` (the Copy table, and Privacy and legal notes)

**Interfaces:**

- Produces: the final Copy table in the spec. Tasks 2 to 4 take their strings from it. Where this plan quotes a string, the amended table wins.

- [ ] **Step 1: Review the Copy table as the UX copywriter (`.agents/ux-copywriter.md`)**

Answer these in particular:

- Does "Sign in to see who they are." / "Inicia sessão para ver quem são." read correctly next to "1 person connected" / "1 pessoa ligada"? If not, replace it with one count-neutral line in both languages.
- Existing strings use both "na Kintrae" and "no Kintrae". New strings follow "Entrar na Kintrae".
- Is "free account" / "conta gratuita" accurate and free of pressure?

- [ ] **Step 2: Review as the legal product advisor (`.agents/legal-product-advisor.md`)**

Cover: the aggregate count on signed-out profiles, the classification of `kintrae:join-prompt:v1`, and the three events.

- [ ] **Step 3: Record the outcome**

Amend the Copy table. Under "Privacy and legal notes", list each material objection as accepted, modified, or rejected, with the reason.

- [ ] **Step 4: Commit**

```bash
git add docs/tech-specs/sign-up-prompts-design.md docs/tech-specs/sign-up-prompts-plan.md
git commit -m "Add the sign-up prompts design and plan"
```

---

### Task 2: Sign-in contexts, headings, and event names

**Files:**

- Modify: `app/lib/auth/login-context.ts`
- Modify: `app/routes/login.tsx` (the eyebrow and title ternaries)
- Modify: `app/lib/analytics.client.ts` (`AnalyticsEvents`)
- Modify: `app/locales/en.ts`, `app/locales/pt.ts`
- Test: `tests/auth/login-context.test.ts`

**Interfaces:**

- Produces:

```ts
// app/lib/auth/login-context.ts
export const LOGIN_CONTEXTS = ["submit-community", "connections", "join-prompt"] as const;
export type LoginHeading = { eyebrow: keyof typeof en; title: keyof typeof en };
export function getLoginHeading(context: LoginContext | null): LoginHeading;

// app/lib/analytics.client.ts, added to AnalyticsEvents
join_prompt_dismissed: undefined;
join_prompt_shown: undefined;
sign_in_prompt_clicked: {
  source: "connections" | "join_prompt";
}
```

- [ ] **Step 1: Write the failing tests**

```ts
test("login context accepts the prompt contexts", () => {
  assert.equal(parseLoginContext("connections"), "connections");
  assert.equal(parseLoginContext("join-prompt"), "join-prompt");
  assert.equal(parseLoginContext("join_prompt"), null);
});

test("each login context has its heading and unknown values use the default", () => {
  const fallback = { eyebrow: "Your local network", title: "Sign in to Kintrae" };

  assert.deepEqual(getLoginHeading(null), fallback);
  assert.deepEqual(getLoginHeading(parseLoginContext("<script>")), fallback);
  assert.deepEqual(getLoginHeading("submit-community"), {
    eyebrow: "Add a community",
    title: "Sign in to add a community",
  });
  assert.deepEqual(getLoginHeading("connections"), {
    eyebrow: "People connected here",
    title: "Sign in to see who is connected",
  });
  assert.deepEqual(getLoginHeading("join-prompt"), {
    eyebrow: "Your local network",
    title: "Sign in or create your account",
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL, `getLoginHeading` is not exported.

- [ ] **Step 3: Implement `getLoginHeading` and extend `LOGIN_CONTEXTS`**

Import the key type with `import type en from "~/locales/en"`.

- [ ] **Step 4: Add the two new titles to both locale files**

| English                         | Portuguese                      |
| ------------------------------- | ------------------------------- |
| Sign in to see who is connected | Entra para ver quem está ligado |
| Sign in or create your account  | Entra ou cria a tua conta       |

- [ ] **Step 5: Use the heading in `app/routes/login.tsx`**

Replace the eyebrow and title ternaries with `getLoginHeading(loaderData.context)`. Keep `isSubmittingCommunity` for choosing the panel or the description. The two new contexts show the existing description.

- [ ] **Step 6: Add the three event names to `AnalyticsEvents`**

- [ ] **Step 7: Verify**

Run: `npm test && npm run typecheck && npm run lint`
Expected: all pass.

- [ ] **Step 8: Commit**

```bash
git add app/lib/auth/login-context.ts app/routes/login.tsx app/lib/analytics.client.ts app/locales tests/auth/login-context.test.ts
git commit -m "Name the reason on the sign-in page for the new prompts"
```

---

### Task 3: Real people teaser

**Files:**

- Modify: `app/lib/organizations/organizations.ts:73` (`detailFields`)
- Modify: `app/lib/organizations/types.ts:64` (the `connectionCount` comment)
- Modify: `app/lib/members/member-connections.ts`
- Create: `app/features/organizations/components/connected-people-teaser.tsx`
- Create: `app/features/organizations/components/connected-people-teaser.stories.tsx`
- Modify: `app/features/organizations/components/people-connected-panel.tsx`
- Modify: `app/locales/en.ts`, `app/locales/pt.ts`
- Modify: `docs/product-specs/member-affiliations.md`, `docs/product-specs/profiles.md`, `docs/product-specs/discovery.md`, `docs/tech-specs/kintrae-technical-spec.md`
- Test: `tests/organizations/connection-preview.test.ts`

**Interfaces:**

- Consumes: `sign_in_prompt_clicked` and the `connections` login context from Task 2.
- Produces:

```ts
// app/lib/members/member-connections.ts
export type PublicConnectionPreview = { avatarCount: number; total: number };
export function getPublicConnectionPreview(
  count: number | null | undefined,
): PublicConnectionPreview | null;

// app/features/organizations/components/connected-people-teaser.tsx
type ConnectedPeopleTeaserProps = { organizationSlug: string; preview: PublicConnectionPreview };
export function ConnectedPeopleTeaser(props: ConnectedPeopleTeaserProps): JSX.Element;
```

- [ ] **Step 1: Write the failing tests**

```ts
test("there is no public preview without a positive whole count", () => {
  for (const count of [undefined, null, 0, -3, Number.NaN, 1.5]) {
    assert.equal(getPublicConnectionPreview(count), null);
  }
});

test("the public preview has one shape per person, up to four", () => {
  assert.deepEqual(getPublicConnectionPreview(1), { avatarCount: 1, total: 1 });
  assert.deepEqual(getPublicConnectionPreview(4), { avatarCount: 4, total: 4 });
  assert.deepEqual(getPublicConnectionPreview(12), { avatarCount: 4, total: 12 });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL, `getPublicConnectionPreview` is not exported.

- [ ] **Step 3: Implement `getPublicConnectionPreview`**

- [ ] **Step 4: Add `connection_count` to `detailFields`**

Add it to `detailFields` only, not to the two fallback lists. The column exists since migration `20261009120000_discovery_connection_counts.sql`, and `mapSummary` already maps it to `connectionCount`. Update the type comment to say the profile detail sets it too.

- [ ] **Step 5: Add the teaser line to both locale files, and remove the unused key**

| English                                          | Portuguese                                                           |
| ------------------------------------------------ | -------------------------------------------------------------------- |
| Names and pictures are visible once you sign in. | Os nomes e as fotografias ficam visíveis depois de iniciares sessão. |

Remove "Who else is here?" from both files after Step 7, once `grep -rn "Who else is here" app` finds no other use.

- [ ] **Step 6: Create `ConnectedPeopleTeaser`**

Reuse the existing classes from `organization-profile.css.ts`; add no new styles.

- Lead row: `connectedLead`. Inside it, an `aria-hidden` container with `connectedAvatars` and `connectedMemberBlurred` holding `preview.avatarCount` empty `<span />` elements, with no initials.
- Kicker: `t("People connected here")`.
- Heading: `<h2 id="people-connected-title">` using the existing keys `{{count}} person connected` (when the total is 1) and `{{count}} people connected`.
- Body: `connectedBody`, with the teaser line and a `ButtonLink size="sm"` labelled `t("Sign in to see who is connected here")`.
- Link target: the localized `/login` path with `next` set to the localized profile path and `context=connections`.
- On click, track `sign_in_prompt_clicked` with `source: "connections"`, using the dynamic import pattern at `app/features/organizations/hooks/use-share-organization.ts:21`.

- [ ] **Step 7: Rewrite the signed-out branch of `PeopleConnectedPanel`**

Signed-in rendering does not change. For signed-out visitors:

- `preview = getPublicConnectionPreview(organization.connectionCount)`.
- No preview and no claim notice: render nothing.
- No preview, with a claim notice: `<section className={styles.connectedPanel}>{claimNotice}</section>`, as the signed-in branch does.
- With a preview: the section labelled by `people-connected-title`, holding the claim notice and `<ConnectedPeopleTeaser />`.
- Delete `anonymousPreviewRoles` and the synthetic blurred rows.

- [ ] **Step 8: Add stories**

`connected-people-teaser.stories.tsx` with `OnePerson` (total 1) and `Several` (total 12), following the router wrapper in `app/features/discovery/components/organization-card.stories.tsx`.

- [ ] **Step 9: Update the specs**

State the new rule everywhere the old one appears: signed-out visitors see the real total, up to four blank blurred shapes, and a sign-in link; nothing shows when nobody is connected; identities stay out of signed-out HTML and loader data.

- `docs/product-specs/member-affiliations.md`: lines 36, 55, 77 to 81, 128, 146, 164.
- `docs/product-specs/profiles.md`: lines 56 and 205.
- `docs/product-specs/discovery.md`: "Connection Counts", the profile now shows the same total to signed-out visitors.
- `docs/tech-specs/kintrae-technical-spec.md`: lines 267 and 339 to 341.

- [ ] **Step 10: Verify**

Run: `npm test && npm run typecheck && npm run lint`
Expected: all pass.

Then check in Storybook (`npm run storybook`): one shape and singular copy for one person; four shapes for twelve; both languages.

- [ ] **Step 11: Commit**

```bash
git add app/lib/organizations app/lib/members app/features/organizations/components app/locales docs tests/organizations/connection-preview.test.ts
git commit -m "Show signed-out visitors the real number of people connected"
```

---

### Task 4: Soft prompt

**Files:**

- Create: `app/lib/auth/join-prompt.ts`
- Create: `app/features/auth/hooks/use-join-prompt.ts`
- Create: `app/features/auth/components/join-prompt.tsx`
- Create: `app/features/auth/components/join-prompt.css.ts`
- Create: `app/features/auth/components/join-prompt.stories.tsx`
- Modify: `app/routes/organizations.$slug.tsx` (the default export only)
- Modify: `app/styles/z-index.ts` (the comment on `nudge`)
- Modify: `app/locales/en.ts`, `app/locales/pt.ts`
- Modify: `docs/product-specs/platform.md`, `docs/legal/browser-storage-register.md`
- Test: `tests/auth/join-prompt.test.ts`

**Interfaces:**

- Consumes: the three event names and the `join-prompt` login context from Task 2.
- Produces:

```ts
// app/lib/auth/join-prompt.ts
export const JOIN_PROMPT_PROFILE_THRESHOLD = 3;
export const JOIN_PROMPT_STORAGE_KEY = "kintrae:join-prompt:v1";
export function addViewedProfile(viewed: readonly string[], slug: string): string[];
export function shouldShowJoinPrompt(state: {
  dismissed: boolean;
  isAuthenticated: boolean;
  viewedProfileCount: number;
}): boolean;

// app/features/auth/hooks/use-join-prompt.ts
export function useJoinPrompt(
  slug: string,
  isAuthenticated: boolean,
): { dismiss: () => void; hide: () => void; isOpen: boolean };

// app/features/auth/components/join-prompt.tsx
type JoinPromptProps = { isAuthenticated: boolean; slug: string };
export function JoinPrompt(props: JoinPromptProps): JSX.Element | null;
```

- [ ] **Step 1: Write the failing tests**

```ts
const visitor = { dismissed: false, isAuthenticated: false };

test("the prompt opens at the third different profile", () => {
  assert.equal(shouldShowJoinPrompt({ ...visitor, viewedProfileCount: 2 }), false);
  assert.equal(shouldShowJoinPrompt({ ...visitor, viewedProfileCount: 3 }), true);
  assert.equal(shouldShowJoinPrompt({ ...visitor, viewedProfileCount: 7 }), true);
});

test("the prompt never opens once dismissed or for signed-in people", () => {
  assert.equal(shouldShowJoinPrompt({ ...visitor, dismissed: true, viewedProfileCount: 9 }), false);
  assert.equal(
    shouldShowJoinPrompt({ ...visitor, isAuthenticated: true, viewedProfileCount: 9 }),
    false,
  );
});

test("reopening a profile does not count twice", () => {
  const once = addViewedProfile([], "casa-do-bairro");

  assert.deepEqual(addViewedProfile(once, "casa-do-bairro"), ["casa-do-bairro"]);
  assert.deepEqual(addViewedProfile(once, "horta-comunitaria"), [
    "casa-do-bairro",
    "horta-comunitaria",
  ]);
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test`
Expected: FAIL, the module does not exist.

- [ ] **Step 3: Implement `app/lib/auth/join-prompt.ts`**

- [ ] **Step 4: Implement `useJoinPrompt`, modelled on `app/components/site-header/use-profile-nudge.ts`**

- Module-level state: the viewed slugs, a "dismissed this page load" flag, and the listener set. Nothing but the dismissed flag reaches storage.
- `useSyncExternalStore` with a server snapshot that renders the prompt closed.
- An effect records `slug` with `addViewedProfile` when the visitor is signed out, then notifies listeners. Counting by slug means a language switch on the same profile counts once.
- A failed storage read counts as dismissed, so the prompt stays hidden when storage is blocked.
- `dismiss()` sets the flag, writes `JOIN_PROMPT_STORAGE_KEY = "dismissed"` inside try/catch, and notifies listeners.
- `hide()` sets the flag and notifies listeners without writing to storage.
- Subscribe to the `storage` event so other tabs close too.

- [ ] **Step 5: Add the prompt copy to both locale files**

| English                                                                                  | Portuguese                                                                                           |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Found a few communities you like?                                                        | Encontraste comunidades de que gostas?                                                               |
| Create an account to save them and see who is connected to each one. No password needed. | Cria uma conta para as guardares e veres quem está ligado a cada uma. Não precisas de palavra-passe. |
| Create an account                                                                        | Criar conta                                                                                          |

- [ ] **Step 6: Create `JoinPrompt` and its styles**

- Markup: an `<aside aria-labelledby={titleId}>` with the title, the text, a `ButtonLink size="sm" variant="primary"`, and an `IconButton aria-label={t("Close")} size="sm" variant="quiet"` holding `<Icon name="x" />`. No dialog role, no backdrop, no focus management.
- Link target: the localized `/login` path with `next` set to the current pathname and `context=join-prompt`.
- Events: `join_prompt_shown` once per page load when the prompt first opens; the close button tracks `join_prompt_dismissed` then calls `dismiss()`; the link tracks `sign_in_prompt_clicked` with `source: "join_prompt"` then calls `hide()`, so only an explicit close is stored.
- Styles: copy the surface from `app/components/site-header/profile-nudge.css.ts` (tinted background, border, radius, shadow, padding), without the caret.
- Position: `fixed`, `zIndex: zIndex.nudge`. Desktop: `left: 24`, `bottom: 24`, `width: 360` (bottom right covered Save, Share, and the people panel). At `screen and (max-width: 900px)`: `left: 12`, `right: 12`, `bottom: calc(12px + env(safe-area-inset-bottom))`, `width: auto`.
- No entrance animation.

- [ ] **Step 7: Mount it on the profile route**

In the default export of `app/routes/organizations.$slug.tsx`, render `<JoinPrompt isAuthenticated={loaderData.isAuthenticated} slug={loaderData.organization.slug} />` after `<OrganizationProfile />`, inside a fragment. This covers umbrella profiles too. Update the `nudge` comment in `app/styles/z-index.ts` to cover tips that float at the page edge.

- [ ] **Step 8: Add a story**

`join-prompt.stories.tsx` rendering the open card. Split the card markup from the hook if the story needs it, keeping one component per file.

- [ ] **Step 9: Update the docs**

- `docs/product-specs/platform.md`, "Authentication Journey": signed-out visitors who open a third community in one visit see one dismissible invitation on the profile; closing it is remembered in that browser.
- `docs/legal/browser-storage-register.md`:
  - Set the version to `2026-12-28`.
  - Add the row `kintrae:join-prompt:v1` | Kintrae, local storage | Remember that the sign-up invitation was closed | Until browser data is cleared or the key changes | User-requested preference.
  - Change "The three local-storage records" to four.
  - Replace the stale "two outcome events" sentence with the full list in `AnalyticsEvents`, including the three new ones, and say the profile view count is held in memory only.

- [ ] **Step 10: Verify**

Run: `npm test && npm run typecheck && npm run lint && npm run format:check && npm run build`
Expected: all pass. The build runs `compliance:check` first.

Then check by hand, in Storybook and, when Supabase variables are available, with `npm run dev`:

- Signed out, open three different profiles without reloading: the prompt appears on the third.
- Reopen the same profile three times: no prompt.
- Close it and reload: it stays closed.
- Follow the button, then go back without signing in: the prompt is hidden and nothing was stored.
- Block site storage in the browser: no prompt, and the profile works.
- Signed in: no prompt.
- At a phone width, the card does not cover the profile tabs or the actions.

- [ ] **Step 11: Commit**

```bash
git add app/lib/auth/join-prompt.ts app/features/auth app/routes/organizations.\$slug.tsx app/styles/z-index.ts app/locales docs tests/auth/join-prompt.test.ts
git commit -m "Invite signed-out visitors to join after their third community"
```

---

## Release checklist

These need production access and are not code.

- [ ] Before release, record the baseline: new accounts and visits per week for the previous four weeks (Supabase `auth.users.created_at`, Vercel Web Analytics). Put the numbers in the pull request description.
- [ ] Four weeks after release, record the same numbers and the counts of the three events from PostHog.
