import { getCityRegionKey, locationRegions } from "./cities";

type Located = {
  city: string;
  neighborhood?: string | null;
  locationArea?: { key: string } | null;
};

export type CityGroup<T> = {
  city: string;
  /** Entries known only by their city, listed before the neighborhoods. */
  spaces: T[];
  neighborhoods: { neighborhood: string; spaces: T[] }[];
};

export type RegionGroup<T> = {
  /** Null for cities outside every known region. */
  region: string | null;
  cities: CityGroup<T>[];
};

const byName = (left: string, right: string) => left.localeCompare(right, "pt");

/**
 * Where an entry sits in Kintrae's own list of cities and neighborhoods. The
 * public area (matched from its pin, and only as precise as its visibility
 * allows) is preferred: typed-in cities and neighborhoods are often a district
 * and a town, e.g. "Lisbon" and "Damaia" for Amadora's Águas Livres.
 */
export function getPlace(entry: Located) {
  if (entry.locationArea) {
    const [city, neighborhood = ""] = entry.locationArea.key.split("|");

    return { city, neighborhood };
  }

  return { city: entry.city, neighborhood: entry.neighborhood ?? "" };
}

/**
 * Groups entries by region, then city, then neighborhood. Regions follow the
 * location picker's order (unknown ones last); cities and neighborhoods are
 * alphabetical; entries keep their given order.
 */
export function groupByLocation<T extends Located>(entries: T[]): RegionGroup<T>[] {
  const regions = new Map<string | null, Map<string, CityGroup<T>>>();

  for (const entry of entries) {
    const { city, neighborhood } = getPlace(entry);
    const region = getCityRegionKey(city) ?? null;
    const cities = regions.get(region) ?? new Map<string, CityGroup<T>>();
    const cityGroup = cities.get(city) ?? { city, spaces: [], neighborhoods: [] };

    if (neighborhood) {
      const neighborhoodGroup = cityGroup.neighborhoods.find(
        (group) => group.neighborhood === neighborhood,
      );

      if (neighborhoodGroup) {
        neighborhoodGroup.spaces.push(entry);
      } else {
        cityGroup.neighborhoods.push({ neighborhood, spaces: [entry] });
      }
    } else {
      cityGroup.spaces.push(entry);
    }

    cities.set(city, cityGroup);
    regions.set(region, cities);
  }

  const regionOrder = (region: string | null) => {
    const index = locationRegions.findIndex((item) => item.key === region);

    return index === -1 ? locationRegions.length : index;
  };

  return [...regions.entries()]
    .sort(([left], [right]) => regionOrder(left) - regionOrder(right))
    .map(([region, cities]) => ({
      region,
      cities: [...cities.values()]
        .sort((left, right) => byName(left.city, right.city))
        .map((group) => ({
          ...group,
          neighborhoods: [...group.neighborhoods].sort((left, right) =>
            byName(left.neighborhood, right.neighborhood),
          ),
        })),
    }));
}
