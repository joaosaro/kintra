import type { OrganizationSummary } from "./types";

type LocationVisibility = "exact" | "approximate" | "neighborhood_only";

type PublicLocationInput = {
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  postalCode?: string | null;
  seed: string;
  visibility: LocationVisibility | null;
};

type PublicLocationProjection = {
  address: string;
  location: OrganizationSummary["location"];
  postalCode: string;
};

const APPROXIMATE_LOCATION_JITTER_DEGREES = 0.0025;

function hashFraction(value: string) {
  let hash = 0;

  for (const char of value) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }

  return hash / 0xffffffff;
}

function jitterCoordinate(value: number, seed: string) {
  const fraction = hashFraction(seed);
  const offset = (fraction * 2 - 1) * APPROXIMATE_LOCATION_JITTER_DEGREES;

  return Number((value + offset).toFixed(6));
}

export function projectPublicLocation({
  address,
  latitude,
  longitude,
  postalCode,
  seed,
  visibility,
}: PublicLocationInput): PublicLocationProjection {
  if (visibility === "exact" && latitude != null && longitude != null) {
    return {
      address: address ?? "",
      location: { latitude, longitude },
      postalCode: postalCode ?? "",
    };
  }

  if (visibility === "approximate" && latitude != null && longitude != null) {
    return {
      address: "",
      location: {
        latitude: jitterCoordinate(latitude, `${seed}:lat`),
        longitude: jitterCoordinate(longitude, `${seed}:lng`),
      },
      postalCode: "",
    };
  }

  return {
    address: "",
    location: null,
    postalCode: "",
  };
}
