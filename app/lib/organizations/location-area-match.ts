import { cities } from "./cities";
import { getLocationAreaKey } from "./location-area-key";

type Position = [number, number];
type Polygon = Position[][];

export type AreaShape = {
  geometry:
    | { coordinates: Polygon; type: "Polygon" }
    | { coordinates: Polygon[]; type: "MultiPolygon" };
  properties: { key: string };
};

export type KnownArea = { center: number[]; radiusMeters: number; shape: boolean };

export type LocationAreaInput = {
  city?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  neighborhood?: string | null;
};

function isInsideRing([x, y]: Position, ring: Position[]) {
  let inside = false;

  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index++) {
    const [xi, yi] = ring[index];
    const [xj, yj] = ring[previous];

    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }

  return inside;
}

function isInsidePolygon(point: Position, [outer, ...holes]: Polygon) {
  return (
    Boolean(outer) && isInsideRing(point, outer) && !holes.some((hole) => isInsideRing(point, hole))
  );
}

export function isInsideShape(point: Position, shape: AreaShape) {
  const polygons =
    shape.geometry.type === "Polygon" ? [shape.geometry.coordinates] : shape.geometry.coordinates;

  return polygons.some((polygon) => isInsidePolygon(point, polygon));
}

function distanceMeters([lng1, lat1]: Position, [lng2, lat2]: number[]) {
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const a =
    Math.sin(toRadians(lat2 - lat1) / 2) ** 2 +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(toRadians(lng2 - lng1) / 2) ** 2;

  return 6_371_000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/** Neighborhoods drawn as circles, nearest first, whose circle contains the point. */
function containingCircles(point: Position, areas: Record<string, KnownArea>) {
  return Object.entries(areas)
    .filter(([key, area]) => key.includes("|") && !area.shape)
    .map(([key, area]) => ({ distance: distanceMeters(point, area.center), key, area }))
    .filter(({ area, distance }) => distance <= area.radiusMeters)
    .sort((left, right) => left.distance - right.distance)
    .map(({ key }) => key);
}

function normalizeName(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Neighborhood keys whose name or one of its parishes matches the text. */
function matchNeighborhoodByName(neighborhood: string) {
  const wanted = normalizeName(neighborhood);
  const matches = cities.flatMap((city) =>
    city.neighborhoods
      .filter(
        (group) =>
          normalizeName(group) === wanted ||
          group.split("/").some((part) => normalizeName(part) === wanted),
      )
      .map((group) => getLocationAreaKey(city.key, group)),
  );

  return matches;
}

/**
 * The most specific known area for an entry, used to place it on the map when
 * its exact address is not public. In order: the neighborhood picked from
 * Kintrae's list, the neighborhood containing its private pin (by shape, or by
 * circle for areas without one), a neighborhood whose parish has the same name
 * (only when unambiguous), the city containing its pin, and finally its city.
 */
export function matchLocationArea(
  { city, latitude, longitude, neighborhood }: LocationAreaInput,
  shapes: AreaShape[],
  areas: Record<string, KnownArea>,
): string | null {
  const cityName = city?.trim() ?? "";
  const neighborhoodName = neighborhood?.trim() ?? "";

  if (cityName && neighborhoodName) {
    const pickedKey = getLocationAreaKey(cityName, neighborhoodName);

    if (areas[pickedKey]) {
      return pickedKey;
    }
  }

  const point: Position | null =
    latitude != null && longitude != null ? [longitude, latitude] : null;
  const containing = point ? shapes.filter((shape) => isInsideShape(point, shape)) : [];
  const containingNeighborhood = containing.find((shape) => shape.properties.key.includes("|"));

  if (containingNeighborhood) {
    return containingNeighborhood.properties.key;
  }

  const [circle] = point ? containingCircles(point, areas) : [];

  if (circle) {
    return circle;
  }

  if (neighborhoodName) {
    const byName = matchNeighborhoodByName(neighborhoodName);

    if (byName.length === 1) {
      return byName[0];
    }
  }

  const containingCity = containing.find((shape) => !shape.properties.key.includes("|"));

  if (containingCity) {
    return containingCity.properties.key;
  }

  return cityName && areas[getLocationAreaKey(cityName)] ? getLocationAreaKey(cityName) : null;
}
