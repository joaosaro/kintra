import { expect, test } from "@playwright/test";

// Opt-in: this is the one E2E that mutates data. It needs a dedicated owner test account, so it is
// skipped unless both variables are set:
//   E2E_OWNER_STORAGE_STATE  Playwright storage state file for a signed-in owner (not a curator)
//   E2E_OWNER_ORG_SLUG       slug of an approved organization owned by that account
// The test uploads a logo and a photo, checks they are saved, then removes them again.
// See docs/testing.md.
const storageState = process.env.E2E_OWNER_STORAGE_STATE;
const orgSlug = process.env.E2E_OWNER_ORG_SLUG;

// Valid 1x1 PNG.
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
  "base64",
);
const image = { buffer: png, mimeType: "image/png" };

test.use({ storageState });
test.skip(!storageState || !orgSlug, "Owner E2E account is not configured.");

test("owner can upload and remove logo and photos", async ({ page }) => {
  const editPath = `/en/organizations/${orgSlug}/edit`;

  await page.goto(editPath);
  await expect(page.getByRole("heading", { name: "Photos" })).toBeVisible();

  await page
    .getByLabel("Logo", { exact: true })
    .setInputFiles({ ...image, name: "owner-logo.png" });
  await page
    .getByLabel("Photos", { exact: true })
    .setInputFiles({ ...image, name: "owner-photo.png" });
  await page.getByRole("button", { name: "Save changes" }).click();

  await expect(page).toHaveURL(new RegExp(`/en/organizations/${orgSlug}$`));

  await page.goto(editPath);
  await expect(page.getByRole("img", { name: /logo$/ })).toBeVisible();
  await expect(page.getByText("1 of 2 photos selected")).toBeVisible();

  // Clean up so the account stays reusable.
  await page.getByRole("button", { name: "Remove logo" }).click();
  await page
    .getByRole("button", { name: /^Remove / })
    .last()
    .click();
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page).toHaveURL(new RegExp(`/en/organizations/${orgSlug}$`));

  await page.goto(editPath);
  await expect(page.getByText("0 of 2 photos selected")).toBeVisible();
});
