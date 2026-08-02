import { cities, locationRegions } from "~/lib/organizations/cities";

import type { TFunction } from "i18next";
import type { LocationFilter, OrganizationSummary } from "~/lib/organizations/types";

type Translation = TFunction<"translation", undefined>;
type City = (typeof cities)[number];
type Region = (typeof locationRegions)[number];

export type MatchingCity = {
  city: City;
  neighborhoods: string[];
};

export type MatchingRegion = {
  region: Region;
  cities: MatchingCity[];
};

function cityHasOrganizationNeighborhood(organization: OrganizationSummary, cityKey: string) {
  if (organization.city !== cityKey) {
    return false;
  }

  return Boolean(organization.neighborhood);
}

function getNeighborhoodsForCity(city: City, allOrganizations: OrganizationSummary[]) {
  if (city.neighborhoods.length > 0) {
    return [...city.neighborhoods];
  }

  return [
    ...new Set(
      allOrganizations
        .filter((organization) => cityHasOrganizationNeighborhood(organization, city.key))
        .map((organization) => organization.neighborhood),
    ),
  ].sort();
}

export function buildNeighborhoodsByCity(allOrganizations: OrganizationSummary[]) {
  return cities.reduce<Record<string, string[]>>((acc, city) => {
    acc[city.key] = getNeighborhoodsForCity(city, allOrganizations);

    return acc;
  }, {});
}

export function getLocationLabel(locationFilter: LocationFilter, t: Translation) {
  if (locationFilter.type === "region") {
    const region = locationRegions.find((item) => item.key === locationFilter.region);

    if (!region) {
      return locationFilter.region;
    }

    return t(region.label);
  }

  if (locationFilter.type === "neighborhood") {
    return locationFilter.neighborhood;
  }

  const city = cities.find((item) => item.key === locationFilter.city);

  if (!city) {
    return locationFilter.city;
  }

  return t(city.label);
}

function neighborhoodMatchesSearch({
  cityMatches,
  neighborhood,
  regionMatches,
  searchLower,
}: {
  cityMatches: boolean;
  neighborhood: string;
  regionMatches: boolean;
  searchLower: string;
}) {
  if (regionMatches) {
    return true;
  }

  if (cityMatches) {
    return true;
  }

  return neighborhood.toLowerCase().includes(searchLower);
}

function cityGroupHasMatches({
  cityMatches,
  neighborhoods,
  regionMatches,
}: {
  cityMatches: boolean;
  neighborhoods: string[];
  regionMatches: boolean;
}) {
  if (regionMatches) {
    return true;
  }

  if (cityMatches) {
    return true;
  }

  return neighborhoods.length > 0;
}

function regionGroupHasMatches({
  regionMatches,
  cities,
}: {
  regionMatches: boolean;
  cities: unknown[];
}) {
  if (regionMatches) {
    return true;
  }

  return cities.length > 0;
}

function buildMatchingCity({
  city,
  neighborhoodsByCity,
  regionMatches,
  searchLower,
  t,
}: {
  city: City;
  neighborhoodsByCity: Record<string, string[]>;
  regionMatches: boolean;
  searchLower: string;
  t: Translation;
}): MatchingCity | null {
  const cityMatches = t(city.label).toLowerCase().includes(searchLower);
  const neighborhoods = (neighborhoodsByCity[city.key] ?? []).filter((neighborhood) =>
    neighborhoodMatchesSearch({
      cityMatches,
      neighborhood,
      regionMatches,
      searchLower,
    }),
  );

  const hasMatches = cityGroupHasMatches({ cityMatches, neighborhoods, regionMatches });

  if (!hasMatches) {
    return null;
  }

  return { city, neighborhoods };
}

function buildMatchingRegion({
  neighborhoodsByCity,
  region,
  searchLower,
  t,
}: {
  neighborhoodsByCity: Record<string, string[]>;
  region: Region;
  searchLower: string;
  t: Translation;
}): MatchingRegion | null {
  const regionMatches = t(region.label).toLowerCase().includes(searchLower);
  const matchingCities = cities
    .filter((city) => city.region === region.key)
    .map((city) =>
      buildMatchingCity({
        city,
        neighborhoodsByCity,
        regionMatches,
        searchLower,
        t,
      }),
    )
    .filter((city): city is MatchingCity => city !== null);

  const hasMatches = regionGroupHasMatches({ regionMatches, cities: matchingCities });

  if (!hasMatches) {
    return null;
  }

  return { region, cities: matchingCities };
}

export function buildMatchingGroups({
  neighborhoodsByCity,
  searchLower,
  t,
}: {
  neighborhoodsByCity: Record<string, string[]>;
  searchLower: string;
  t: Translation;
}) {
  return locationRegions
    .map((region) => buildMatchingRegion({ neighborhoodsByCity, region, searchLower, t }))
    .filter((region): region is MatchingRegion => region !== null);
}
