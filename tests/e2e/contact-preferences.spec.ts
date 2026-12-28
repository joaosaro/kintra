import { expect, test } from "@playwright/test";

import {
  createClaimantFixture,
  createOwnerFixture,
  hasLocalSupabase,
} from "./support/owner-fixture";

// Runs only against a local Supabase stack (`supabase start`). See docs/testing.md.
test.skip(!hasLocalSupabase, "Requires a local Supabase stack.");

const disposers: Array<() => Promise<void>> = [];

test.afterAll(async () => {
  await Promise.all(disposers.map((dispose) => dispose()));
});

test(
  "a representative's email choices persist",
  { tag: "@local-supabase" },
  async ({ baseURL, context, page }) => {
    const owner = await createOwnerFixture(baseURL ?? "http://127.0.0.1:5173");
    disposers.push(owner.dispose);
    await context.addCookies(owner.cookies);
    await page.setViewportSize({ height: 844, width: 390 });

    const reminders = page.getByRole("checkbox", { name: "Help with my community's profile" });
    const invitations = page.getByRole("checkbox", {
      name: "Invitations to share and be featured",
    });

    // On a cold dev server Vite can reload the page once, so retry until the defaults show.
    await expect(async () => {
      await page.goto("/en/profile/settings");
      await page.waitForLoadState("networkidle");
      await expect(reminders).toBeChecked();
      await expect(invitations).not.toBeChecked();
    }).toPass({ timeout: 30_000 });

    await invitations.check();
    await reminders.uncheck();
    await page.getByRole("button", { name: "Save email preferences" }).click();
    await expect(page.getByText("Your email preferences were saved.")).toBeVisible();

    await page.reload();
    await expect(invitations).toBeChecked();
    await expect(reminders).not.toBeChecked();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    await page.screenshot({ fullPage: true, path: "test-results/contact-preferences.png" });
  },
);

test(
  "a member who represents no community sees no email choices",
  { tag: "@local-supabase" },
  async ({ baseURL, context, page }) => {
    const member = await createClaimantFixture(baseURL ?? "http://127.0.0.1:5173");
    disposers.push(member.dispose);
    await context.addCookies(member.cookies);

    await expect(async () => {
      await page.goto("/en/profile/settings");
      await expect(page.getByRole("heading", { level: 1, name: "Edit profile" })).toBeVisible();
    }).toPass({ timeout: 30_000 });

    await expect(page.getByRole("checkbox")).toHaveCount(0);
  },
);
