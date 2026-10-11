import { getLocationAreaKey } from "./location-area-key";
import locationAreas from "./location-areas.json";

import type { OrganizationSummary } from "./types";

export const locationVisibilities = ["exact", "neighborhood", "city"] as const;

export type LocationVisibility = (typeof locationVisibilities)[number];

type LocationArea = { center: number[]; radiusMeters: number; shape: boolean };

const areas: Record<string, LocationArea> = locationAreas;

/**
 * Reads a stored visibility. "approximate" and "neighborhood_only" are the
 * values used before areas existed; both now mean neighborhood.
 */
export function normalizeLocationVisibility(value: unknown): LocationVisibility | null {
  if (value === "approximate" || value === "neighborhood_only") {
    return "neighborhood";
  }

  return locationVisibilities.includes(value as LocationVisibility)
    ? (value as LocationVisibility)
    : null;
}

/** The generated area for a city or neighborhood, when Kintrae knows it. */
export function getLocationArea(city: string, neighborhood?: string | null) {
  const area = areas[getLocationAreaKey(city, neighborhood)];

  return area ? { ...area, key: getLocationAreaKey(city, neighborhood) } : null;
}

/** The generated area for a key like "Lisbon|Arroios / Anjos" or "Lisbon". */
export function getLocationAreaByKey(key: string) {
  const [city, neighborhood] = key.split("|");

  return getLocationArea(city, neighborhood);
}

type PublicLocationInput = {
  address?: string | null;
  /** Area key stored with the entry; see resolveLocationArea. */
  area?: string | null;
  city?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  neighborhood?: string | null;
  postalCode?: string | null;
  visibility: unknown;
};

type PublicLocationProjection = {
  address: string;
  location: OrganizationSummary["location"];
  locationArea: OrganizationSummary["locationArea"];
  postalCode: string;
};

const hidden: PublicLocationProjection = {
  address: "",
  location: null,
  locationArea: null,
  postalCode: "",
};

/**
 * What the public may see of an entry's location. Exact entries keep their
 * coordinates. Neighborhood and city entries never expose them: they sit at
 * the center of their area, and maps draw the area instead of a pin. An exact
 * entry with no pin yet is shown by its neighborhood, or else its city.
 */
export function projectPublicLocation({
  address,
  area,
  city,
  latitude,
  longitude,
  neighborhood,
  postalCode,
  visibility,
}: PublicLocationInput): PublicLocationProjection {
  const normalized = normalizeLocationVisibility(visibility);

  if (normalized === "exact" && latitude != null && longitude != null) {
    return {
      address: address ?? "",
      location: { latitude, longitude },
      locationArea: null,
      postalCode: postalCode ?? "",
    };
  }

  if (!normalized) {
    return hidden;
  }

  // The stored key is "City" or "City|Neighborhood" for the entry's real area.
  const [storedCity, storedNeighborhood] = area ? area.split("|") : [];
  const areaCity = storedCity && areas[storedCity] ? storedCity : (city ?? "");
  // Exact entries without a pin show the most precise area known instead.
  const neighborhoodArea =
    normalized !== "city"
      ? storedNeighborhood
        ? getLocationArea(storedCity, storedNeighborhood)
        : neighborhood && city
          ? getLocationArea(city, neighborhood)
          : null
      : null;
  const shownArea = neighborhoodArea ?? (areaCity ? getLocationArea(areaCity) : null);

  if (!shownArea) {
    return hidden;
  }

  const isExact = normalized === "exact";

  return {
    address: isExact ? (address ?? "") : "",
    location: { latitude: shownArea.center[1], longitude: shownArea.center[0] },
    locationArea: {
      key: shownArea.key,
      level: neighborhoodArea ? "neighborhood" : "city",
      radiusMeters: shownArea.radiusMeters,
    },
    postalCode: isExact ? (postalCode ?? "") : "",
  };
}
