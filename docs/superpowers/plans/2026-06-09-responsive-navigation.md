# Responsive Navigation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the crowded responsive header with compact desktop navigation and an accessible right-side mobile drawer.

**Architecture:** `SiteHeader` owns the drawer's local open state, route-aware link state, Escape handling, and body scroll lock. Desktop and mobile navigation share destination values but render separate layouts so each breakpoint has a clear hierarchy.

**Tech Stack:** React 19, React Router 7, Vanilla Extract, Vitest, Testing Library

---

### Task 1: Navigation Interaction Contract

**Files:**
- Modify: `app/components/ui/site-header.test.tsx`

- [ ] Add tests for compact `Contribute` labeling and destinations.
- [ ] Add tests for Menu `aria-expanded`, drawer opening, Close, Escape, and current-page semantics.
- [ ] Add authenticated drawer tests for Profile, My submissions, and Sign out.
- [ ] Run `npm test -- app/components/ui/site-header.test.tsx` and verify RED.

### Task 2: Header Structure And Behavior

**Files:**
- Modify: `app/components/ui/site-header.tsx`

- [ ] Add drawer state and stable open/close callbacks.
- [ ] Add Escape listener and body scroll lock with cleanup.
- [ ] Render compact desktop links and account control.
- [ ] Render mobile Menu button, backdrop, labeled drawer, Close button, navigation links, and account section.
- [ ] Mark route-aware links with `aria-current="page"`.
- [ ] Close the drawer when a navigation link is activated.

### Task 3: Responsive Styling

**Files:**
- Modify: `app/components/ui/site-header.css.ts`

- [ ] Refine desktop spacing and visual hierarchy.
- [ ] Hide desktop navigation and show Menu below 900 px.
- [ ] Add fixed backdrop and right-side drawer styles.
- [ ] Style drawer links, active state, account section, and mobile sign-in.
- [ ] Keep reduced-motion behavior compatible with global styles.

### Task 4: Verification

- [ ] Run the focused header tests.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm test`.
- [ ] Run `npm run build`.
- [ ] Run `git diff --check`.
- [ ] Attempt responsive browser verification; report the existing localhost-policy blocker if it remains.
