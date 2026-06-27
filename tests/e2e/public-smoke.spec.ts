import { expect, test } from "@playwright/test";

const hasSupabaseEnvironment =
  !!process.env.VITE_SUPABASE_URL && !!process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const publicSmokeTest = hasSupabaseEnvironment ? test : test.skip;

test.describe("public localized pages", () => {
  publicSmokeTest("renders the English about page", async ({ page }) => {
    await page.goto("/en/about");

    await expect(page).toHaveTitle(/About - Kintra/);
    await expect(page.getByRole("heading", { name: "About Kintrae" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Kintra home" })).toBeVisible();
  });

  publicSmokeTest("renders the Portuguese FAQ page", async ({ page }) => {
    await page.goto("/pt/faq");

    await expect(page).toHaveTitle(/FAQ - Kintra/);
    await expect(page.getByRole("heading", { name: "Perguntas Frequentes" })).toBeVisible();
    await expect(page.getByText("Como a Kintra decide o que pertence ao mapa.")).toBeVisible();
  });
});
