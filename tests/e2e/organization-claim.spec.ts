import { expect, test } from "@playwright/test";

import { createClaimantFixture, hasLocalSupabase } from "./support/owner-fixture";

import type { ClaimantFixture } from "./support/owner-fixture";

// Runs only against a local Supabase stack (`supabase start`): it creates and deletes its own user
// and organization with the stack's service-role key. See docs/testing.md.
test.skip(!hasLocalSupabase, "Requires a local Supabase stack.");

let claimant: ClaimantFixture;

test.beforeAll(async ({ baseURL }) => {
  claimant = await createClaimantFixture(baseURL ?? "http://127.0.0.1:5173");
});

test.afterAll(async () => {
  await claimant?.dispose();
});

test(
  "signed-in user can claim an unowned organization",
  { tag: "@local-supabase" },
  async ({ context, page }) => {
    await context.addCookies(claimant.cookies);

    const verificationNote = page.getByLabel(/How can Kintrae verify your relationship/);

    // On a cold dev server Vite can reload the page once it finishes optimizing dependencies, which
    // clears the form, so each attempt reloads and checks the fields are still filled.
    await expect(async () => {
      await page.goto(`/en/organizations/${claimant.slug}/claim`);
      await expect(page.getByRole("heading", { name: /^Claim E2E Unowned Org/ })).toBeVisible();
      await page.getByLabel(/Your relationship to the organization/).selectOption("staff");
      await page.getByLabel(/Role or title/).fill("Coordinator");
      await page.getByLabel(/Organization email/).fill("hello@example.test");
      await verificationNote.fill("I manage the organization's shared inbox.");
      await page.waitForTimeout(1_000);
      await expect(verificationNote).not.toBeEmpty({ timeout: 1_000 });
    }).toPass({ timeout: 30_000 });

    await page.getByRole("button", { name: "Submit claim" }).click();

    await expect(page).toHaveURL(/\/en\/profile\/organizations\?claimed=1$/);
    await expect(page.getByRole("heading", { level: 3, name: /^E2E Unowned Org / })).toBeVisible();
  },
);
