import { defineConfig, devices } from "@playwright/test";

const baseURL = process.env.STORYBOOK_BASE_URL ?? "http://localhost:6006";

export default defineConfig({
  testDir: "./tests/e2e/storybook",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: !process.env.STORYBOOK_BASE_URL
    ? {
        command: "npm run storybook",
        url: baseURL,
        reuseExistingServer: true,
        timeout: 120_000,
      }
    : undefined,
});
