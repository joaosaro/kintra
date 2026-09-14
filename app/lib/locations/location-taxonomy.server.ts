import type { LocationCityOption } from "./location-taxonomy";
import type { SupabaseClient } from "@supabase/supabase-js";

type LocationTaxonomyRow = {
  city: string | null;
  city_label: string | null;
  neighborhood: string | null;
};

export async function listLocationCityOptions(
  supabase: SupabaseClient,
): Promise<LocationCityOption[]> {
  const { data, error } = await supabase
    .from("location_taxonomy")
    .select("city, city_label, neighborhood")
    .eq("is_active", true)
    .order("city", { ascending: true })
    .order("neighborhood", { ascending: true });

  if (error) {
    throw error;
  }

  const cityOptions = new Map<string, LocationCityOption>();

  for (const row of (data ?? []) as LocationTaxonomyRow[]) {
    const city = row.city?.trim();
    const cityLabel = row.city_label?.trim() || city;
    const neighborhood = row.neighborhood?.trim();

    if (!city || !cityLabel) {
      continue;
    }

    const option = cityOptions.get(city) ?? { key: city, label: cityLabel, neighborhoods: [] };

    if (neighborhood && !option.neighborhoods.includes(neighborhood)) {
      option.neighborhoods.push(neighborhood);
    }

    cityOptions.set(city, option);
  }

  return [...cityOptions.values()];
}
