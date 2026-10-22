import { expect, test } from "@playwright/test";

import { createCuratorFixture, hasLocalSupabase } from "./support/owner-fixture";

import type { CuratorFixture } from "./support/owner-fixture";

// Runs only against a local Supabase stack (`supabase start`) with this branch's migrations
// applied: it creates and deletes its own users and organizations. See docs/testing.md.
test.skip(!hasLocalSupabase, "Requires a local Supabase stack.");

const fixtures: CuratorFixture[] = [];

test.afterAll(async () => {
  await Promise.all(fixtures.map((fixture) => fixture.dispose()));
});

test(
  "curator can make an existing user the owner of a community without one",
  { tag: "@local-supabase" },
  async ({ baseURL, context, page }) => {
    const curator = await createCuratorFixture(baseURL ?? "http://127.0.0.1:5173");
    fixtures.push(curator);
    await context.addCookies(curator.cookies);

    await page.goto(`/en/review/ownership?q=${encodeURIComponent(curator.organizationName)}`);
    const section = page.getByRole("region", { name: "Unclaimed communities" });
    const row = section.getByRole("article").filter({ hasText: curator.organizationName });
    await expect(row).toBeVisible();

    await row.locator("summary", { hasText: "Assign representative" }).click();
    await row.getByLabel(/Representative's account email/).fill("nobody@example.test");
    await row.getByLabel(/Reason/).fill("Confirmed by phone with the coordinator.");
    await row.getByRole("button", { name: "Assign representative" }).click();
    await expect(row.getByText(/No Kintrae account uses that email/)).toBeVisible();

    await row.getByLabel(/Representative's account email/).fill(curator.newOwnerEmail);
    await row.getByRole("button", { name: "Assign representative" }).click();

    await expect(
      section.getByText(`${curator.organizationName} now has a representative.`),
    ).toBeVisible();
    await expect(row).toHaveCount(0);
  },
);
