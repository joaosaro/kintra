import { expect, test, type APIRequestContext, type Page } from "@playwright/test";

// E2E Security: This test suite uses only the Supabase publishable key (VITE_SUPABASE_PUBLISHABLE_KEY),
// which is safe for browser/client use and protected by Row Level Security (RLS) policies.
// The service role key (SUPABASE_SERVICE_ROLE_KEY) is never used in E2E tests because:
// 1. Tests must not mutate database records
// 2. Tests must not use admin privileges
// 3. The publishable key is sufficient to verify public data access boundaries
//
// See docs/testing.md for security guidelines and the testing policy.
const hasSupabaseEnvironment =
  !!process.env.VITE_SUPABASE_URL && !!process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const publicSmokeTest = hasSupabaseEnvironment ? test : test.skip;
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabasePublishableKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const discoveryOnboardingStorageKey = "kintrae:discovery-intro:v1";
const englishPolicyPages = [
  {
    footerLabel: "Privacy notice",
    heading: "How Kintrae handles personal data",
    navLabel: "Privacy",
    path: "/en/legal/privacy",
  },
  {
    footerLabel: "Terms of use",
    heading: "Use Kintrae with care",
    navLabel: "Terms",
    path: "/en/legal/terms",
  },
  {
    footerLabel: "Legal identity",
    heading: "Who operates Kintrae",
    navLabel: "Legal identity",
    path: "/en/legal/legal-notice",
  },
  {
    footerLabel: "Data rights",
    heading: "Ask about your data",
    navLabel: "Data rights",
    path: "/en/legal/data-rights",
  },
  {
    footerLabel: "Storage and cookies",
    heading: "What the browser stores",
    navLabel: "Storage and cookies",
    path: "/en/legal/cookies",
  },
  {
    footerLabel: "Report content",
    heading: "Report a legal or safety concern",
    navLabel: "Report content",
    path: "/en/legal/reporting",
  },
  {
    footerLabel: "Accessibility",
    heading: "Accessibility scope and feedback",
    navLabel: "Accessibility",
    path: "/en/legal/accessibility",
  },
  {
    footerLabel: "Outreach",
    heading: "Community outreach email rules",
    navLabel: "Outreach",
    path: "/en/legal/outreach",
  },
  {
    footerLabel: "Editorial standards",
    heading: "Sensitive classification standards",
    navLabel: "Editorial standards",
    path: "/en/legal/editorial-standards",
  },
] as const;

async function expectLoginGate(page: Page, path: string) {
  await page.goto(path);

  await expect(page).toHaveURL(new RegExp(`/en/login\\?next=${encodeURIComponent(path)}`));
  await expect(page.getByRole("heading", { name: "Sign in to Kintrae" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Continue with Google" })).toBeVisible();
}

async function skipDiscoveryOnboarding(page: Page) {
  await page.addInitScript((storageKey) => {
    window.localStorage.setItem(storageKey, "dismissed");
  }, discoveryOnboardingStorageKey);
}

function collectUnexpectedPageFailures(page: Page) {
  const failures: string[] = [];

  page.on("pageerror", (error) => {
    failures.push(`Page error: ${error.message}`);
  });

  page.on("response", (response) => {
    if (response.status() >= 500) {
      failures.push(`${response.status()} ${response.url()}`);
    }
  });

  return failures;
}

async function expectPublicDirectoryRestRead(request: APIRequestContext) {
  const response = await request.get(`${supabaseUrl}/rest/v1/public_directory_entries`, {
    headers: {
      apikey: supabasePublishableKey ?? "",
      Authorization: `Bearer ${supabasePublishableKey ?? ""}`,
    },
    params: {
      limit: "1",
      select: "id,slug,address,latitude,longitude",
    },
  });

  expect(response.status(), await response.text()).toBe(200);
}

async function expectPublicDirectoryRestRejectsUserFields(request: APIRequestContext) {
  const response = await request.get(`${supabaseUrl}/rest/v1/public_directory_entries`, {
    headers: {
      apikey: supabasePublishableKey ?? "",
      Authorization: `Bearer ${supabasePublishableKey ?? ""}`,
    },
    params: {
      limit: "1",
      select: "owner_user_id,submitter_id,supporting_note",
    },
  });

  expect(response.status()).toBeGreaterThanOrEqual(400);
}

function firstNonUmbrellaProfileLink(page: Page) {
  return page
    .locator("article")
    .filter({ has: page.getByRole("button", { name: /^Save / }) })
    .first()
    .getByRole("link", { name: /View (community|profile)/ });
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
    await expect(page.locator("header").getByRole("link", { name: "Kintrae home" })).toBeVisible();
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
      await expect(page.getByLabel("URL exato")).toBeVisible();
      await expect(page.getByRole("button", { name: "Enviar denúncia" })).toBeVisible();
    },
  );

  publicSmokeTest(
    "keeps every public legal policy page reachable from the global footer and legal navigation",
    async ({ page }) => {
      await page.goto("/en/about");

      const footer = page.getByRole("contentinfo");

      for (const legalPage of englishPolicyPages) {
        await expect(footer.getByRole("link", { name: legalPage.footerLabel })).toHaveAttribute(
          "href",
          legalPage.path,
        );
      }

      for (const legalPage of englishPolicyPages) {
        await page.goto(legalPage.path);

        await expect(page).toHaveTitle(new RegExp(`${legalPage.footerLabel} - Kintrae`));
        await expect(page.getByRole("heading", { name: legalPage.heading })).toBeVisible();
        await expect(
          page
            .getByRole("navigation", { name: "Legal documents" })
            .getByRole("link", { name: legalPage.navLabel }),
        ).toHaveAttribute("aria-current", "page");
      }
    },
  );

  publicSmokeTest("renders public legal intake forms without account gates", async ({ page }) => {
    await page.goto("/en/legal/data-rights");

    await expect(
      page.getByRole("link", { name: "Open the data-rights request form" }),
    ).toHaveAttribute("href", "/en/legal/data-rights/request");

    await page.goto("/en/legal/data-rights/request");

    await expect(page.getByRole("heading", { name: "Make a data-rights request" })).toBeVisible();
    await expect(
      page.getByText("Please do not attach or send identity documents now."),
    ).toBeVisible();
    await expect(page.getByLabel("Right requested")).toBeVisible();
    await expect(page.getByLabel("Email where we can contact you")).toBeVisible();
    await expect(page.getByRole("button", { name: "Submit request" })).toBeVisible();

    await page.goto("/pt/legal/reporting");

    await expect(
      page.getByRole("link", { name: "Abrir formulário de denúncia e ação" }),
    ).toHaveAttribute("href", "/pt/legal/report");
  });

  publicSmokeTest(
    "renders localized discovery and handles empty search results",
    async ({ page }) => {
      await skipDiscoveryOnboarding(page);
      await page.goto("/en");

      await expect(page).toHaveTitle(/Kintrae - Local communities/);
      await expect(
        page.locator("header").getByRole("link", { name: "Kintrae home" }),
      ).toBeVisible();
      await expect(page.getByRole("search", { name: "Discover organizations" })).toBeVisible();
      await expect(page.getByRole("complementary", { name: "Organization results" })).toBeVisible();
      await expect(page.getByText(/\d+ communities?/)).toBeVisible();

      await page.getByRole("button", { name: /Category/ }).click();
      await expect(page.getByRole("listbox")).toBeVisible();
      await page.mouse.click(16, 16);
      await expect(page.getByRole("listbox")).toBeHidden();

      const searchbox = page.getByRole("searchbox", { name: "Search organizations" });
      await searchbox.click();
      await searchbox.pressSequentially("unlikely-public-smoke-search-result");

      await expect(
        page.getByText("No results match these filters. Try a broader place or interest."),
      ).toBeVisible();
      await page.getByRole("button", { name: "Clear filters" }).click();

      await expect(searchbox).toHaveValue("");
      await expect(
        page.getByText("No results match these filters. Try a broader place or interest."),
      ).toBeHidden();
    },
  );

  publicSmokeTest(
    "brings a selected space into view and narrows the map to an umbrella's spaces",
    async ({ page }) => {
      await skipDiscoveryOnboarding(page);
      await page.goto("/en");

      // The map reports what it draws on its element; the canvas itself can't be read.
      const map = page.getByTestId("discovery-map");
      const pointCount = async () => Number(await map.getAttribute("data-point-count"));

      await expect.poll(pointCount).toBeGreaterThan(0);
      const allPoints = await pointCount();

      const selectSpace = page.getByRole("button", { name: /^Show .+ on map$/ }).first();
      test.skip((await selectSpace.count()) === 0, "No mapped public organizations are available.");

      await selectSpace.click();

      await expect(map).toHaveAttribute("data-focus", "space");
      await expect(map).toHaveAttribute("data-focus-in-view", "true");
      expect(await pointCount()).toBe(allPoints);

      const umbrellaRow = page
        .locator("article")
        .filter({ has: page.getByRole("button", { name: "Show on map", exact: true }) })
        .first();
      test.skip((await umbrellaRow.count()) === 0, "No umbrella groups are available.");

      const showUmbrella = umbrellaRow.getByRole("button", { name: "Show on map", exact: true });
      const localSpaces = Number(
        (await umbrellaRow.getByText(/^\d+ local spaces?$/).textContent())?.match(/\d+/)?.[0],
      );

      await showUmbrella.click();

      await expect(map).toHaveAttribute("data-focus", "umbrella_group");
      await expect(map).toHaveAttribute("data-focus-in-view", "true");
      await expect(showUmbrella).toHaveAttribute("aria-pressed", "true");
      await expect.poll(pointCount).toBeLessThan(allPoints);
      expect(await pointCount()).toBeGreaterThan(0);
      expect(await pointCount()).toBeLessThanOrEqual(localSpaces);

      await page.getByRole("button", { name: "Show all" }).click();

      await expect(map).toHaveAttribute("data-focus", "none");
      await expect.poll(pointCount).toBe(allPoints);
      await expect(page.getByRole("button", { name: "Show all" })).toBeHidden();
    },
  );

  publicSmokeTest("opens the first available public organization profile", async ({ page }) => {
    await skipDiscoveryOnboarding(page);
    await page.goto("/en");

    const profileLink = firstNonUmbrellaProfileLink(page);
    const profileLinkCount = await profileLink.count();
    test.skip(profileLinkCount === 0, "No approved public organizations are available.");

    await profileLink.click();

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

  publicSmokeTest(
    "keeps anonymous discovery and profile pages out of the server error boundary",
    async ({ page }) => {
      const failures = collectUnexpectedPageFailures(page);

      await skipDiscoveryOnboarding(page);
      await page.goto("/en");

      await expect(page.getByRole("search", { name: "Discover organizations" })).toBeVisible();
      await expect(page.getByRole("complementary", { name: "Organization results" })).toBeVisible();
      await expect(page.getByRole("heading", { name: /Error|Oops!/ })).toHaveCount(0);
      await expect(
        page.getByText(/Unexpected Server Error|Unable to load organizations/i),
      ).toHaveCount(0);

      const profileLink = firstNonUmbrellaProfileLink(page);
      const profileLinkCount = await profileLink.count();
      test.skip(profileLinkCount === 0, "No approved public organizations are available.");

      await profileLink.click();

      await expect(page).toHaveURL(/\/en\/organizations\/[^/]+$/);
      await expect(page.getByRole("heading", { name: /Error|Oops!/ })).toHaveCount(0);
      await expect(
        page.getByText(/Unexpected Server Error|Unable to load organization/i),
      ).toHaveCount(0);
      await expect(page.getByRole("navigation", { name: "Profile sections" })).toBeVisible();

      expect(failures).toEqual([]);
    },
  );
});

test.describe("public Supabase data boundary", () => {
  publicSmokeTest(
    "allows anonymous reads of public directory data without exposing user-linked fields",
    async ({ request }) => {
      await expectPublicDirectoryRestRead(request);
      await expectPublicDirectoryRestRejectsUserFields(request);
    },
  );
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
