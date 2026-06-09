# Community Submissions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let authenticated users save, edit, delete, and submit community group or initiative proposals with up to three private photos.

**Architecture:** Postgres and Storage RLS enforce ownership and draft-only mutation. React Router loaders/actions own identity verification and database mutations; a shared submission domain module normalizes and validates form data. Photos upload from the authenticated browser to a private bucket after a draft exists, with metadata written through RLS-protected tables.

**Tech Stack:** React Router 7, React 19, TypeScript, Supabase Auth/Postgres/Storage, Vanilla Extract, Vitest

---

### Task 1: Database And Storage Security

**Files:**
- Create: `supabase/migrations/20260609170000_create_community_submissions.sql`

- [ ] Create submission enums, `submissions`, and `submission_photos`.
- [ ] Add constraints, updated-at trigger, and three-photo trigger.
- [ ] Add `private.submit_submission(uuid)` for the guarded draft-to-review transition.
- [ ] Enable RLS and owner/admin policies.
- [ ] Create the private `submission-photos` bucket with image MIME and 10 MB limits.
- [ ] Add Storage policies restricted to `<user-id>/<submission-id>/...` and draft ownership.
- [ ] Run `supabase db lint --local` when a local Supabase stack is available; otherwise validate SQL structure manually and report that live migration verification was unavailable.

### Task 2: Domain Types And Validation

**Files:**
- Create: `app/lib/submissions/types.ts`
- Create: `app/lib/submissions/validation.ts`
- Create: `app/lib/submissions/validation.test.ts`

- [ ] Write failing tests for draft normalization, complete review validation, source-or-note, location precision, URL/email/coordinates, photo limits, and status labels.
- [ ] Run `npm test -- app/lib/submissions/validation.test.ts` and verify RED.
- [ ] Implement typed constants, form normalization, validation, photo validation, and status labels.
- [ ] Run the focused test and verify GREEN.

### Task 3: Server Submission Repository

**Files:**
- Create: `app/lib/auth/require-user.server.ts`
- Create: `app/lib/submissions/submissions.server.ts`
- Create: `app/lib/submissions/submissions.server.test.ts`

- [ ] Write failing tests for authentication redirect, owner-scoped list/get, draft insert/update/delete, and RPC submission.
- [ ] Run the focused test and verify RED.
- [ ] Implement per-request authenticated context and repository functions using the request-bound Supabase client.
- [ ] Preserve Supabase headers on all data, redirects, and error responses.
- [ ] Run the focused test and verify GREEN.

### Task 4: Submission Form

**Files:**
- Create: `app/features/submissions/components/submission-form.tsx`
- Create: `app/features/submissions/components/submission-form.css.ts`
- Create: `app/routes/submissions.new.tsx`
- Create: `app/routes/submissions.$id.edit.tsx`
- Create: `app/routes/submissions.$id.delete.tsx`
- Modify: `app/routes.ts`

- [ ] Add protected new/edit loaders and actions.
- [ ] Use the shared validator for `Save draft` and `Submit for review`.
- [ ] Render all approved fields, location privacy controls, source/note requirement, and photo input.
- [ ] Upload photos only after a draft exists; enforce three files, supported image types, and 10 MB per file before upload.
- [ ] Allow removal only while draft.
- [ ] Add POST-only draft deletion with storage cleanup before row deletion.

### Task 5: My Submissions And Detail

**Files:**
- Create: `app/features/submissions/components/submissions-list.tsx`
- Create: `app/features/submissions/components/submission-detail.tsx`
- Create: `app/features/submissions/components/submissions.css.ts`
- Create: `app/routes/submissions.tsx`
- Create: `app/routes/submissions.$id.tsx`
- Modify: `app/routes.ts`

- [ ] Add protected list/detail loaders.
- [ ] Render status labels, dates, and `Untitled draft` fallback.
- [ ] Show Edit/Delete only for drafts.
- [ ] Generate temporary signed photo URLs for owner-visible previews.
- [ ] Show saved/submitted confirmation states without implying publication.

### Task 6: Header Integration

**Files:**
- Modify: `app/components/ui/site-header.tsx`
- Modify: `app/components/ui/site-header.css.ts`
- Modify: `app/components/ui/site-header.test.tsx`

- [ ] Write a failing header test proving `For organizations` is absent and the add action has the correct authenticated/anonymous destination.
- [ ] Run the focused test and verify RED.
- [ ] Add `Add a community group or initiative` and signed-in `My submissions`.
- [ ] Run the focused test and verify GREEN.

### Task 7: Verification

- [ ] Run `npm run typecheck`.
- [ ] Run `npm test`.
- [ ] Run `npm run build`.
- [ ] Run `git diff --check`.
- [ ] Review every spec requirement against the final diff.
- [ ] Attempt a local browser smoke test; report any environment or browser-policy blocker.
