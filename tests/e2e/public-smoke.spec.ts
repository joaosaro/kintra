import { expect, test, type Page } from "@playwright/test";

const hasSupabaseEnvironment =
  !!process.env.VITE_SUPABASE_URL && !!process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const publicSmokeTest = hasSupabaseEnvironment ? test : test.skip;

async function expectLoginGate(page: Page, path: string) {
  await page.goto(path);

  await expect(page).toHaveURL(new RegExp(`/en/login\\?next=${encodeURIComponent(path)}`));
  await expect(page.getByRole("heading", { name: "Sign in to Kintrae" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Continue with Google" })).toBeVisible();
}

test.describe("public localized pages", () => {
  publicSmokeTest(
    "redirects root and legacy public routes into localized routes",
    async ({ page }) => {
      await page.goto("/");

      await expect(page).toHaveURL(/\/(en|pt)\/?$/);
      await expect(
        page.getByRole("search", { name: /Discover organizations|Descobrir organizações/ }),
      ).toBeVisible();

      await page.goto("/about");

      await expect(page).toHaveURL(/\/(en|pt)\/about$/);
      await expect(page.getByRole("heading", { name: /What is it\?|O que é\?/ })).toBeVisible();
    },
  );

  publicSmokeTest("renders the English about page", async ({ page }) => {
    await page.goto("/en/about");

    await expect(page).toHaveTitle(/About - Kintrae/);
    await expect(page.getByRole("heading", { name: "What is it?" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Kintrae home" })).toBeVisible();
  });

  publicSmokeTest("renders the Portuguese FAQ page", async ({ page }) => {
    await page.goto("/pt/faq");

    await expect(page).toHaveTitle(/FAQ - Kintrae/);
    await expect(page.getByRole("heading", { name: "Perguntas Frequentes" })).toBeVisible();
    await expect(page.getByText("Como a Kintrae decide o que pertence ao mapa.")).toBeVisible();
  });

  publicSmokeTest(
    "renders bilingual legal information and anonymous notice intake",
    async ({ page }) => {
      await page.goto("/en/legal");

      await expect(
        page.getByRole("heading", { name: "Content, media and legal contacts" }),
      ).toBeVisible();
      await expect(page.getByRole("link", { name: "Submit a legal notice" })).toHaveAttribute(
        "href",
        "/en/legal/report",
      );

      await page.goto("/pt/legal/report");

      await expect(
        page.getByRole("heading", { name: "Denunciar conteúdo ou média" }),
      ).toBeVisible();
      await expect(page.getByLabel("Exact URL")).toBeVisible();
      await expect(page.getByRole("button", { name: "Enviar denúncia" })).toBeVisible();
    },
  );

  publicSmokeTest(
    "renders localized discovery and handles empty search results",
    async ({ page }) => {
      await page.goto("/en");

      await expect(page).toHaveTitle(/Kintrae - Local communities and initiatives/);
      await expect(page.getByRole("link", { name: "Kintrae home" })).toBeVisible();
      await expect(page.getByRole("search", { name: "Discover organizations" })).toBeVisible();
      await expect(page.getByRole("complementary", { name: "Organization results" })).toBeVisible();
      await expect(page.getByText(/\d+ results?/)).toBeVisible();

      await page.getByRole("button", { name: /Category/ }).click();
      await expect(page.getByRole("listbox")).toBeVisible();
      await page.mouse.click(16, 16);
      await expect(page.getByRole("listbox")).toBeHidden();

      const searchbox = page.getByRole("searchbox", { name: "Search organizations" });
      await searchbox.fill("unlikely-public-smoke-search-result");
      await expect(searchbox).toHaveValue("unlikely-public-smoke-search-result");

      await expect(page.getByText("No organizations found here yet.")).toBeVisible();
      await expect(page.getByRole("link", { name: "Add your organization" })).toHaveAttribute(
        "href",
        "/en/submissions/new",
      );
    },
  );

  publicSmokeTest("opens the first available public organization profile", async ({ page }) => {
    await page.goto("/en");

    const profileLinks = page.getByRole("link", { name: "View profile" });
    const profileLinkCount = await profileLinks.count();
    test.skip(profileLinkCount === 0, "No approved public organizations are available.");

    await profileLinks.first().click();

    await expect(page).toHaveURL(/\/en\/organizations\/[^/]+$/);
    await expect(page.getByRole("link", { name: "Back to results" })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Profile sections" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "About" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Practical information" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Share" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Save", exact: true })).toHaveAttribute(
      "href",
      /\/en\/login\?next=%2Fen%2Forganizations%2F[^/]+$/,
    );
  });
});

test.describe("public auth boundaries", () => {
  publicSmokeTest("gates member and operations routes behind localized login", async ({ page }) => {
    await expectLoginGate(page, "/en/saved");
    await expectLoginGate(page, "/en/profile");
    await expectLoginGate(page, "/en/submissions");
    await expectLoginGate(page, "/en/review");
    await expectLoginGate(page, "/en/admin/users");
  });

  publicSmokeTest("sanitizes unsafe login return paths", async ({ page }) => {
    await page.goto("/en/login?next=https://example.com/not-kintrae");

    await expect(page.getByRole("heading", { name: "Sign in to Kintrae" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Continue with Google" })).toHaveAttribute(
      "href",
      "/auth/google?next=%2F",
    );
  });
});
