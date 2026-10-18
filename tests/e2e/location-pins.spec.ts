import { expect, test, type APIRequestContext } from "@playwright/test";

// Neighborhood and city entries that have coordinates are shown at their pin, with the area
// circle drawn around it; only their address stays hidden. Entries without a visibility are not
// placed on the map. See docs/product-specs/taxonomy-and-safety.md.
//
// Uses only the publishable key, like the rest of the public suite. See docs/testing.md.
const hasSupabaseEnvironment =
  !!process.env.VITE_SUPABASE_URL && !!process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const locationPinsTest = hasSupabaseEnvironment ? test : test.skip;
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabasePublishableKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

type PublicPinRow = {
  id: string;
  latitude: number | null;
  longitude: number | null;
};

async function getPublicPins(
  request: APIRequestContext,
  visibility: "neighborhood" | "city" | null,
) {
  const response = await request.get(`${supabaseUrl}/rest/v1/public_directory_entries`, {
    headers: {
      apikey: supabasePublishableKey ?? "",
      Authorization: `Bearer ${supabasePublishableKey ?? ""}`,
    },
    params: {
      limit: "1000",
      location_visibility: visibility === null ? "is.null" : `eq.${visibility}`,
      select: "id,latitude,longitude",
    },
  });

  expect(response.status(), await response.text()).toBe(200);

  return (await response.json()) as PublicPinRow[];
}

function hasPin(row: PublicPinRow) {
  return row.latitude !== null && row.longitude !== null;
}

test.describe("location pins", () => {
  locationPinsTest("publishes the pin of neighborhood and city entries", async ({ request }) => {
    const [neighborhood, city] = await Promise.all([
      getPublicPins(request, "neighborhood"),
      getPublicPins(request, "city"),
    ]);
    const areaEntries = [...neighborhood, ...city];

    test.skip(
      areaEntries.length === 0,
      "No neighborhood or city entries are available in this environment.",
    );

    // Entries can clear their pin, so not every row has one; if none do, the public view is
    // hiding them again and the map falls back to the area center.
    expect(
      areaEntries.filter(hasPin).length,
      "neighborhood and city entries with coordinates must return them",
    ).toBeGreaterThan(0);
  });

  locationPinsTest("hides coordinates of entries without a visibility", async ({ request }) => {
    const unspecified = await getPublicPins(request, null);

    expect(
      unspecified.filter((row) => row.latitude !== null || row.longitude !== null).length,
      "entries without a visibility must not return coordinates",
    ).toBe(0);
  });
});
