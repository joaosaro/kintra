import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { defineConfig, devices } from "@playwright/test";

// Load environment variables from .env and .env.local files.
// This enables E2E tests to use Supabase credentials without requiring them
// to be manually exported. Variables are loaded in order (later overrides earlier),
// so .env.local can override .env values for local development.
//
// Security: Only public variables (VITE_*) and publishable keys are used in E2E tests.
// The service role key is never used or exposed by E2E tests; it remains server-only.
// See docs/testing.md for environment variable security guidelines.
function loadDotEnvFile(filename: string) {
  const path = resolve(process.cwd(), filename);

  if (!existsSync(path)) {
    return;
  }

  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);

    if (!match || match[1].startsWith("#") || process.env[match[1]]) {
      continue;
    }

    process.env[match[1]] = (match[2] ?? "").replace(/^['"]|['"]$/g, "");
  }
}

// Load .env first, then .env.local (which can override .env values).
loadDotEnvFile(".env");
loadDotEnvFile(".env.local");

const baseURL = process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:5173";
const hasSupabaseEnvironment =
  !!process.env.VITE_SUPABASE_URL && !!process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const shouldStartServer = !process.env.PLAYWRIGHT_BASE_URL && hasSupabaseEnvironment;
const readinessURL = new URL("/favicon.svg", baseURL).toString();

export default defineConfig({
  testDir: "./tests/e2e",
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
  webServer: shouldStartServer
    ? {
        command: "HOST=127.0.0.1 npm run dev -- --host 127.0.0.1",
        // Test flows (claims, sign-ins, support forms) must never email real inboxes.
        env: { EMAIL_DELIVERY: "disabled" },
        url: readinessURL,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      }
    : undefined,
});
