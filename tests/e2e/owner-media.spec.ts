import { expect, test } from "@playwright/test";

import { createOwnerFixture, hasLocalSupabase } from "./support/owner-fixture";

import type { OwnerFixture } from "./support/owner-fixture";

// Runs only against a local Supabase stack (`supabase start`): it creates and deletes its own owner
// and organization with the stack's service-role key. See docs/testing.md.
test.skip(!hasLocalSupabase, "Requires a local Supabase stack.");

// Valid 1x1 PNG.
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);
const image = { buffer: png, mimeType: "image/png" };

let owner: OwnerFixture;

test.beforeAll(async ({ baseURL }) => {
  owner = await createOwnerFixture(baseURL ?? "http://127.0.0.1:5173");
});

test.afterAll(async () => {
  await owner?.dispose();
});

test(
  "owner can upload and remove logo and photos",
  { tag: "@local-supabase" },
  async ({ context, page }) => {
    await context.addCookies(owner.cookies);

    const editPath = `/en/organizations/${owner.slug}/edit`;

    // The dropzones only react once the page has hydrated. On a cold dev server Vite can fail to load
    // the client entry, leaving the page static, so each attempt reloads before choosing the files.
    await expect(async () => {
      await page.goto(editPath);
      await expect(page.getByRole("heading", { name: "Photos" })).toBeVisible();
      await page
        .getByLabel("Logo", { exact: true })
        .setInputFiles({ ...image, name: "owner-logo.png" });
      await page
        .getByLabel("Photos", { exact: true })
        .setInputFiles({ ...image, name: "owner-photo.png" });
      await expect(page.getByText("1 of 2 photos selected")).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 30_000 });
    await page.getByRole("button", { name: "Save changes" }).click();

    await expect(page).toHaveURL(new RegExp(`/en/organizations/${owner.slug}$`));

    await page.goto(editPath);
    await expect(page.getByRole("img", { name: /logo$/ })).toBeVisible();
    await expect(page.getByText("1 of 2 photos selected")).toBeVisible();

    await page.getByRole("button", { name: "Remove logo" }).click();
    await page
      .getByRole("button", { name: /^Remove / })
      .last()
      .click();
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page).toHaveURL(new RegExp(`/en/organizations/${owner.slug}$`));

    await page.goto(editPath);
    await expect(page.getByText("0 of 2 photos selected")).toBeVisible();
  },
);
