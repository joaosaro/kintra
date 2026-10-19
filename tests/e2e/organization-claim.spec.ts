import { expect, test } from "@playwright/test";

import { createClaimantFixture, hasLocalSupabase } from "./support/owner-fixture";

import type { ClaimantFixture } from "./support/owner-fixture";
import type { Page } from "@playwright/test";

// Runs only against a local Supabase stack (`supabase start`): it creates and deletes its own users
// and organizations with the stack's service-role key. See docs/testing.md.
test.skip(!hasLocalSupabase, "Requires a local Supabase stack.");

const fixtures: ClaimantFixture[] = [];

test.afterAll(async () => {
  await Promise.all(fixtures.map((fixture) => fixture.dispose()));
});

async function submitClaim(page: Page, slug: string, heading: RegExp, submitLabel: string) {
  const verificationNote = page.getByLabel(/How can Kintrae verify your relationship/);

  // On a cold dev server Vite can reload the page once it finishes optimizing dependencies, which
  // clears the form, so each attempt reloads and checks the fields are still filled.
  await expect(async () => {
    await page.goto(`/en/organizations/${slug}/claim`);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    await page.getByLabel(/Your relationship to the organization/).selectOption("staff");
    await page.getByLabel(/Role or title/).fill("Coordinator");
    await page.getByLabel(/Organization email/).fill("hello@example.test");
    await verificationNote.fill("I manage the organization's shared inbox.");
    await page.waitForTimeout(1_000);
    await expect(verificationNote).not.toBeEmpty({ timeout: 1_000 });
  }).toPass({ timeout: 30_000 });

  await page.getByRole("button", { name: submitLabel }).click();

  await expect(page).toHaveURL(/\/en\/profile\/organizations\?claimed=1$/);
}

test(
  "signed-in user can claim an unowned organization",
  { tag: "@local-supabase" },
  async ({ baseURL, context, page }) => {
    const claimant = await createClaimantFixture(baseURL ?? "http://127.0.0.1:5173");
    fixtures.push(claimant);
    await context.addCookies(claimant.cookies);

    await submitClaim(page, claimant.slug, /^Claim E2E Unowned Org/, "Submit claim");
    await expect(page.getByRole("heading", { level: 3, name: /^E2E Unowned Org / })).toBeVisible();
  },
);

test(
  "signed-in user can challenge an organization another user owns",
  { tag: "@local-supabase" },
  async ({ baseURL, context, page }) => {
    const claimant = await createClaimantFixture(baseURL ?? "http://127.0.0.1:5173", {
      owned: true,
    });
    fixtures.push(claimant);
    await context.addCookies(claimant.cookies);

    await submitClaim(
      page,
      claimant.slug,
      /^Challenge ownership of E2E Owned Org/,
      "Submit challenge",
    );
    await expect(page.getByRole("heading", { level: 3, name: /^E2E Owned Org / })).toBeVisible();
  },
);
