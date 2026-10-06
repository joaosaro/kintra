import { expect, test, type APIRequestContext } from "@playwright/test";

// E2E Security: This test suite uses only the Supabase publishable key (VITE_SUPABASE_PUBLISHABLE_KEY)
// to verify that privacy and compliance rules are correctly enforced at the data access layer.
// The service role key (SUPABASE_SERVICE_ROLE_KEY) is never used in E2E tests.
// Tests verify that data access control works without requiring admin privileges.
//
// See docs/testing.md for security guidelines and the testing policy.
const hasSupabaseEnvironment =
  !!process.env.VITE_SUPABASE_URL && !!process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const legalComplianceTest = hasSupabaseEnvironment ? test : test.skip;
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabasePublishableKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

type PublicLocationRow = {
  address: string | null;
  id: string;
  latitude: number | null;
  location_visibility: string | null;
  longitude: number | null;
  postal_code: string | null;
};

function anonymousHeaders() {
  return {
    apikey: supabasePublishableKey ?? "",
    Authorization: `Bearer ${supabasePublishableKey ?? ""}`,
  };
}

async function getPublicLocations(
  request: APIRequestContext,
  visibility: "approximate" | "neighborhood_only" | null,
) {
  const response = await request.get(`${supabaseUrl}/rest/v1/public_directory_entries`, {
    headers: anonymousHeaders(),
    params: {
      limit: "1000",
      location_visibility: visibility === null ? "is.null" : `eq.${visibility}`,
      select: "id,address,postal_code,location_visibility,latitude,longitude",
    },
  });

  expect(response.status(), await response.text()).toBe(200);

  return (await response.json()) as PublicLocationRow[];
}

async function getAnonymousReadableFields(request: APIRequestContext, fields: readonly string[]) {
  const results = await Promise.all(
    fields.map(async (field) => {
      const response = await request.get(`${supabaseUrl}/rest/v1/public_directory_entries`, {
        headers: anonymousHeaders(),
        params: { limit: "1", select: `id,${field}` },
      });

      return { field, status: response.status() };
    }),
  );

  return results.filter(({ status }) => status < 400).map(({ field }) => field);
}

function isBlank(value: string | null) {
  return value === null || value === "";
}

test.describe("legal compliance regressions", () => {
  legalComplianceTest(
    "KIN-25 masks stored location details for every non-exact visibility mode",
    async ({ request }) => {
      const [approximate, neighborhoodOnly, unspecified] = await Promise.all([
        getPublicLocations(request, "approximate"),
        getPublicLocations(request, "neighborhood_only"),
        getPublicLocations(request, null),
      ]);

      test.skip(
        approximate.length + neighborhoodOnly.length + unspecified.length === 0,
        "No non-exact public locations are available in this environment.",
      );

      const addressLeaks = [...approximate, ...neighborhoodOnly, ...unspecified]
        .filter((row) => !isBlank(row.address) || !isBlank(row.postal_code))
        .map((row) => row.id);
      const coordinateLeaks = [...neighborhoodOnly, ...unspecified]
        .filter((row) => row.latitude !== null || row.longitude !== null)
        .map((row) => row.id);

      expect
        .soft(addressLeaks.length, "non-exact entries must not expose stored addresses")
        .toBe(0);
      expect
        .soft(
          coordinateLeaks.length,
          "neighborhood-only or unspecified entries must not expose coordinates",
        )
        .toBe(0);
    },
  );

  legalComplianceTest(
    "KIN-25 omits source and private storage metadata from anonymous REST",
    async ({ request }) => {
      const readableFields = await getAnonymousReadableFields(request, [
        "source_url",
        "logo_object_path",
        "logo_original_name",
        "logo_mime_type",
        "logo_byte_size",
      ]);

      expect(
        readableFields,
        "internal fields must not be part of the anonymous projection",
      ).toEqual([]);
    },
  );

  legalComplianceTest(
    "KIN-28 localizes the Portuguese notice-and-action heading",
    async ({ page }) => {
      await page.goto("/pt/legal/report");

      await expect(page.getByText("Denúncia e ação", { exact: true })).toBeVisible();
      await expect(page.getByText("Notice and action", { exact: true })).toHaveCount(0);
    },
  );

  legalComplianceTest(
    "KIN-29 does not describe private idea membership as visible participation",
    async ({ page }) => {
      await page.goto("/en/legal/terms");
      await expect(page.locator("#age")).not.toContainText(
        "join an idea with visible participation",
      );

      await page.goto("/pt/legal/terms");
      await expect(page.locator("#age")).not.toContainText(
        "juntar-te a uma ideia com participação visível",
      );
    },
  );
});
