import { cities, locationRegions } from "./cities";

import type { LocationFilter } from "./types";
import type { TFunction } from "i18next";

type Translation = TFunction<"translation", undefined>;

export function getCityLabel(cityKey: string, t: Translation) {
  const city = cities.find((item) => item.key === cityKey);

  if (!city) {
    return cityKey;
  }

  return t(city.label);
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

  return getCityLabel(locationFilter.city, t);
}

/** Compact form for tight spots like the search bar: "Área Metropolitana de Lisboa" → "AM Lisboa". */
export function getShortLocationLabel(label: string) {
  return label.replace(/^Área Metropolitana d[aeo]s? /i, "AM ");
}
