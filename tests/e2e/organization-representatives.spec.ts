import { expect, test } from "@playwright/test";

import { createTeamFixture, hasLocalSupabase } from "./support/owner-fixture";

import type { TeamFixture, TeamMember } from "./support/owner-fixture";
import type { Browser } from "@playwright/test";

// Runs only against a local Supabase stack (`supabase start`): it creates and deletes its own users
// and organization with the stack's service-role key. See docs/testing.md.
test.skip(!hasLocalSupabase, "Requires a local Supabase stack.");

const fixtures: TeamFixture[] = [];

test.afterAll(async () => {
  await Promise.all(fixtures.map((fixture) => fixture.dispose()));
});

async function pageFor(browser: Browser, baseURL: string, member: TeamMember) {
  const context = await browser.newContext({ baseURL });
  await context.addCookies(member.cookies);

  return context.newPage();
}

test(
  "a representative adds a colleague, a curator removes, and the colleague leaves",
  { tag: "@local-supabase" },
  async ({ baseURL, browser }) => {
    const origin = baseURL ?? "http://127.0.0.1:5173";
    const team = await createTeamFixture(origin);
    fixtures.push(team);
    const first = await pageFor(browser, origin, team.first);
    const second = await pageFor(browser, origin, team.second);
    const curator = await pageFor(browser, origin, team.curator);
    const path = `/en/organizations/${team.slug}/representatives`;
    const cards = (page: typeof first) => page.getByRole("article");

    // Someone who does not represent the organization cannot open the page.
    expect((await second.goto(path))?.status()).toBe(403);

    const emailField = first.getByLabel(/Person's account email/);
    const addButton = first.getByRole("button", { name: "Add representative" });

    // On a cold dev server Vite can reload the page once, which clears the form.
    await expect(async () => {
      await first.goto(path);
      await emailField.fill("nobody@example.test");
      await first.waitForTimeout(1_000);
      await expect(emailField).toHaveValue("nobody@example.test", { timeout: 1_000 });
    }).toPass({ timeout: 30_000 });
    await addButton.click();
    await expect(first.getByText(/No Kintrae account uses that email/)).toBeVisible();

    await emailField.fill(team.second.email);
    await addButton.click();
    await expect(first.getByText("Representative added.")).toBeVisible();
    await expect(cards(first)).toHaveCount(2);
    await expect(emailField).toHaveValue("");
    // Representatives see no account emails and cannot remove each other.
    await expect(first.getByText(team.second.email)).toHaveCount(0);
    await expect(first.locator("summary", { hasText: "Remove" })).toHaveCount(0);

    await emailField.fill(team.second.email);
    await addButton.click();
    await expect(first.getByText("That person is already a representative.")).toBeVisible();

    // The colleague has access right away, without approval.
    expect((await second.goto(path))?.status()).toBe(200);
    await expect(cards(second)).toHaveCount(2);
    await second.goto("/en/profile/organizations");
    await expect(second.getByRole("link", { name: "Add representatives" })).toBeVisible();

    await curator.goto(path);
    const firstCard = cards(curator).filter({ hasText: team.first.email });
    await firstCard.locator("summary", { hasText: "Remove" }).click();
    await firstCard.getByRole("button", { name: "Confirm removal" }).click();
    await expect(cards(curator)).toHaveCount(1);
    expect((await first.goto(path))?.status()).toBe(403);

    await second.goto(path);
    await second.locator("summary", { hasText: "Stop managing" }).click();
    await expect(second.getByText(/Kintrae manages the profile/)).toBeVisible();
    await second.getByRole("button", { name: "Confirm and stop managing" }).click();
    await expect(second).toHaveURL(/\/en\/profile\/organizations$/);
    expect((await second.goto(path))?.status()).toBe(403);
  },
);
