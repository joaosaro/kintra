import { expect, test } from "@playwright/test";

// These tests run against the Storybook dev server (port 6006).
// They verify the discovery layout using fully mocked data — no Supabase required.
// Run with: npm run e2e:storybook

function storyUrl(id: string) {
  return `/iframe.html?id=${id}&viewMode=story`;
}

test.describe("Discovery Shell layout", () => {
  test("renders the anonymous state with organization results", async ({ page }) => {
    await page.goto(storyUrl("layout-discovery-shell--anonymous-user"));

    await expect(page.getByRole("complementary", { name: "Organization results" })).toBeVisible();
    await expect(page.getByRole("search", { name: "Discover organizations" })).toBeVisible();
    await expect(page.getByText(/communities/i)).toBeVisible();
  });

  test("renders result rows with category fallback icons when no logo", async ({ page }) => {
    await page.goto(storyUrl("layout-discovery-shell--anonymous-user"));

    await expect(
      page.locator('[data-testid="organization-category-fallback"]').first(),
    ).toBeVisible();
  });

  test("shows Save links pointing to login for unauthenticated users", async ({ page }) => {
    await page.goto(storyUrl("layout-discovery-shell--anonymous-user"));

    const saveLink = page.getByRole("link", { name: /^Save / }).first();
    await expect(saveLink).toBeVisible();
    await expect(saveLink).toHaveAttribute("href", /\/login\?next=/);
  });

  test("renders authenticated state with saved slug marked", async ({ page }) => {
    await page.goto(storyUrl("layout-discovery-shell--authenticated-user"));

    await expect(page.getByRole("complementary", { name: "Organization results" })).toBeVisible();
    const savedButton = page.getByRole("button", { name: /^Unsave / });
    await expect(savedButton).toBeVisible();
  });

  test("renders empty results state", async ({ page }) => {
    await page.goto(storyUrl("layout-discovery-shell--empty-results"));

    await expect(page.getByRole("complementary", { name: "Organization results" })).toBeVisible();
    await expect(page.getByText(/No results match these filters|Try a broader/i)).toBeVisible();
  });

  test("filters by search query and shows no-results message", async ({ page }) => {
    await page.goto(storyUrl("layout-discovery-shell--anonymous-user"));

    const searchbox = page.getByRole("searchbox", { name: "Search organizations" });
    await searchbox.click();
    await searchbox.pressSequentially("zzz-no-match-string");

    await expect(page.getByText(/No results match these filters/i)).toBeVisible();
  });

  test("opens and closes the category filter listbox", async ({ page }) => {
    await page.goto(storyUrl("layout-discovery-shell--anonymous-user"));

    await page.getByRole("button", { name: /Category/ }).click();
    await expect(page.getByRole("listbox")).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(page.getByRole("listbox")).toBeHidden();
  });

  test("has no console errors on initial render", async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));

    await page.goto(storyUrl("layout-discovery-shell--anonymous-user"));
    await expect(page.getByRole("complementary", { name: "Organization results" })).toBeVisible();

    expect(errors).toEqual([]);
  });
});
