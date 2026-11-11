import { cities } from "./cities";
import { getLocationArea } from "./location-privacy";

export type MapStartView = { center: [number, number]; zoom: number };

/**
 * Where a location picker should open when no coordinates are set yet: the neighborhood when
 * Kintrae knows it, else the city, else null (the picker's own default).
 */
export function getMapStartView(city: string, neighborhood?: string | null): MapStartView | null {
  if (!city.trim()) {
    return null;
  }
  const neighborhoodArea = neighborhood?.trim() ? getLocationArea(city, neighborhood) : null;

  if (neighborhoodArea) {
    return { center: [neighborhoodArea.center[0], neighborhoodArea.center[1]], zoom: 15 };
  }
  const cityData = cities.find((item) => item.key === city);

  if (cityData) {
    return { center: cityData.center, zoom: cityData.zoom };
  }
  const cityArea = getLocationArea(city);

  return cityArea ? { center: [cityArea.center[0], cityArea.center[1]], zoom: 13 } : null;
}
