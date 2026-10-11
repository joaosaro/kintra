/**
 * Builds the neighborhood and city areas used for non-exact public locations.
 *
 *   npx vite-node scripts/build-location-areas.ts
 *
 * Looks up each city and each part of a combined neighborhood
 * ("Arroios / Anjos") on OpenStreetMap Nominatim, at most once per second.
 * Writes:
 * - app/lib/organizations/location-areas.json: center and fallback radius per
 *   area, small enough to import on the server and the client.
 * - app/lib/organizations/location-area-shapes.json: the simplified shapes,
 *   served to maps by /location-areas.geojson and used on the server to match
 *   entries to an area. Areas with no shape are drawn as a filled circle.
 */
import console from "node:console";
import { writeFile } from "node:fs/promises";
import { setTimeout as sleep } from "node:timers/promises";
import { fileURLToPath } from "node:url";

import { cities } from "../app/lib/organizations/cities";
import { getLocationAreaKey } from "../app/lib/organizations/location-area-key";

type Position = [number, number];
type Polygon = Position[][];
type Geometry =
  | { coordinates: Polygon; type: "Polygon" }
  | { coordinates: Polygon[]; type: "MultiPolygon" };
type NominatimResult = {
  addresstype?: string;
  /** jsonv2 names the OSM class "category". */
  category?: string;
  geojson?: { coordinates?: unknown; type?: string };
  lat: string;
  lon: string;
  place_rank?: number;
  type?: string;
};
type Lookup = { center: Position; polygons: Polygon[] };
type Bounds = [number, number, number, number];
type Scope = { cityBounds: Bounds | null; cityCenter: Position; level: "city" | "neighborhood" };

const NEIGHBORHOOD_RADIUS_METERS = 900;
/**
 * Parishes for neighborhood names that are not official boundaries, so they
 * get a real shape and cover the city without gaps.
 */
const PARISHES_BY_NEIGHBORHOOD: Record<string, string[]> = {
  "Lisbon|Centro Histórico": ["Santa Maria Maior", "Misericórdia", "São Vicente", "Santo António"],
  "Lisbon|Centro / Avenidas": ["Avenidas Novas", "Campolide"],
  "Lisbon|Benfica / Carnide / Telheiras": ["Benfica", "Carnide", "São Domingos de Benfica"],
};
const CITY_RADIUS_METERS = 4000;
const MAX_DISTANCE_FROM_CITY_METERS = 30_000;
/** Parishes and smaller; municipalities and regions rank lower in Nominatim. */
const MIN_NEIGHBORHOOD_PLACE_RANK = 16;
/** A neighborhood shape larger than this share of its city is a wrong match. */
const MAX_NEIGHBORHOOD_SHARE_OF_CITY = 0.6;
/** Smaller shapes are buildings or squares that share the name, not areas. */
const MIN_AREA_KM2 = 0.2;
/** Nominatim classes that describe areas rather than buildings or amenities. */
const AREA_CLASSES = new Set(["boundary", "place"]);
const centersPath = fileURLToPath(
  new URL("../app/lib/organizations/location-areas.json", import.meta.url),
);
const shapesPath = fileURLToPath(
  new URL("../app/lib/organizations/location-area-shapes.json", import.meta.url),
);

function round(value: number) {
  return Number(value.toFixed(5));
}

function distanceMeters([lng1, lat1]: Position, [lng2, lat2]: Position) {
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) ** 2;

  return 6_371_000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function polygonsOf(geojson: NominatimResult["geojson"]): Polygon[] {
  if (geojson?.type === "Polygon") {
    return [geojson.coordinates as Polygon];
  }

  if (geojson?.type === "MultiPolygon") {
    return geojson.coordinates as Polygon[];
  }

  return [];
}

function boundsOf(polygons: Polygon[]): Bounds | null {
  const points = polygons.flatMap((polygon) => polygon[0] ?? []);

  if (points.length === 0) {
    return null;
  }

  const lngs = points.map(([lng]) => lng);
  const lats = points.map(([, lat]) => lat);

  return [Math.min(...lngs), Math.min(...lats), Math.max(...lngs), Math.max(...lats)];
}

function polygonAreaKm2(polygons: Polygon[]) {
  return polygons.reduce((total, polygon) => {
    const ring = polygon[0] ?? [];
    const latitude = ring.reduce((sum, [, lat]) => sum + lat, 0) / Math.max(ring.length, 1);
    const kmPerLng = 111.32 * Math.cos((latitude * Math.PI) / 180);
    const kmPerLat = 110.57;
    let twiceArea = 0;

    for (let index = 1; index < ring.length; index += 1) {
      const [x1, y1] = ring[index - 1];
      const [x2, y2] = ring[index];
      twiceArea += x1 * kmPerLng * (y2 * kmPerLat) - x2 * kmPerLng * (y1 * kmPerLat);
    }

    return total + Math.abs(twiceArea) / 2;
  }, 0);
}

function isAreaShape(result: NominatimResult) {
  const polygons = polygonsOf(result.geojson);

  return (
    AREA_CLASSES.has(result.category ?? "") &&
    polygons.length > 0 &&
    polygonAreaKm2(polygons) >= MIN_AREA_KM2
  );
}

function boundsArea([west, south, east, north]: Bounds) {
  return (east - west) * (north - south);
}

function isInside([lng, lat]: Position, [west, south, east, north]: Bounds) {
  return lng >= west && lng <= east && lat >= south && lat <= north;
}

function roundPolygon(polygon: Polygon): Polygon {
  return polygon.map((ring) => ring.map(([lng, lat]) => [round(lng), round(lat)] as Position));
}

let lastRequestAt = 0;

async function search(query: string): Promise<NominatimResult[]> {
  const wait = 1100 - (Date.now() - lastRequestAt);

  if (wait > 0) {
    await sleep(wait);
  }

  lastRequestAt = Date.now();
  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.search = new URLSearchParams({
    countrycodes: "pt",
    format: "jsonv2",
    limit: "5",
    polygon_geojson: "1",
    polygon_threshold: "0.0003",
    q: query,
  }).toString();
  const response = await fetch(url, {
    headers: { "User-Agent": "Kintrae/1.0 (location areas build; contact@kintrae.pt)" },
  });

  if (!response.ok) {
    throw new Error(`Nominatim ${response.status} for "${query}"`);
  }

  return (await response.json()) as NominatimResult[];
}

function fitsScope(result: NominatimResult, scope: Scope) {
  const center: Position = [Number(result.lon), Number(result.lat)];

  if (distanceMeters(center, scope.cityCenter) > MAX_DISTANCE_FROM_CITY_METERS) {
    return false;
  }

  if (scope.level === "city") {
    return true;
  }

  if ((result.place_rank ?? 0) < MIN_NEIGHBORHOOD_PLACE_RANK) {
    return false;
  }

  if (!scope.cityBounds) {
    return true;
  }

  const bounds = boundsOf(polygonsOf(result.geojson));

  return (
    isInside(center, scope.cityBounds) &&
    (!bounds || boundsArea(bounds) <= boundsArea(scope.cityBounds) * MAX_NEIGHBORHOOD_SHARE_OF_CITY)
  );
}

/** Prefers an administrative boundary within scope; falls back to a point. */
async function lookup(query: string, scope: Scope): Promise<Lookup | null> {
  const results = (await search(query)).filter((result) => fitsScope(result, scope));
  const boundary =
    results.find((result) => result.category === "boundary" && isAreaShape(result)) ??
    results.find(isAreaShape);
  const best = boundary ?? results[0];

  if (!best) {
    return null;
  }

  return {
    center: [round(Number(best.lon)), round(Number(best.lat))],
    polygons: boundary ? polygonsOf(boundary.geojson).map(roundPolygon) : [],
  };
}

/** "A / B / C" → "União das freguesias de A, B e C", the official parish name. */
function unionParishName(parts: string[]) {
  return `União das freguesias de ${parts.slice(0, -1).join(", ")} e ${parts.at(-1)}`;
}

function averageCenter(centers: Position[]): Position {
  const total = centers.reduce(([lng, lat], [x, y]) => [lng + x, lat + y], [0, 0]);

  return [round(total[0] / centers.length), round(total[1] / centers.length)];
}

const areas: Record<string, { center: Position; radiusMeters: number; shape: boolean }> = {};
const features: Array<{
  geometry: Geometry;
  properties: { key: string };
  type: "Feature";
}> = [];

function addArea(key: string, center: Position, radiusMeters: number, polygons: Polygon[]) {
  areas[key] = { center, radiusMeters, shape: polygons.length > 0 };

  if (polygons.length > 0) {
    features.push({
      geometry:
        polygons.length === 1
          ? { coordinates: polygons[0], type: "Polygon" }
          : { coordinates: polygons, type: "MultiPolygon" },
      properties: { key },
      type: "Feature",
    });
  }
}

for (const city of cities) {
  const cityCenter = city.center;
  const cityResult = await lookup(`${city.key}, Portugal`, {
    cityBounds: null,
    cityCenter,
    level: "city",
  });
  const scope: Scope = {
    cityBounds: boundsOf(cityResult?.polygons ?? []),
    cityCenter,
    level: "neighborhood",
  };
  addArea(
    getLocationAreaKey(city.key),
    cityResult?.center ?? cityCenter,
    CITY_RADIUS_METERS,
    cityResult?.polygons ?? [],
  );
  console.log(`${city.key}: ${cityResult?.polygons.length ? "shape" : "circle"}`);

  for (const neighborhood of city.neighborhoods) {
    const parishes = PARISHES_BY_NEIGHBORHOOD[getLocationAreaKey(city.key, neighborhood)];
    const parts = parishes ?? neighborhood.split("/").map((part) => part.trim());
    const union =
      !parishes && parts.length > 1
        ? await lookup(`${unionParishName(parts)}, ${city.key}`, scope)
        : null;
    const found: Lookup[] = union?.polygons.length ? [union] : [];

    if (found.length === 0) {
      for (const part of parts) {
        const result = await lookup(`${part}, ${city.key}, Portugal`, scope);

        if (result) {
          found.push(result);
        }
      }
    }

    const polygons = found.flatMap((result) => result.polygons);
    const center =
      found.length > 0 ? averageCenter(found.map((result) => result.center)) : cityCenter;
    addArea(
      getLocationAreaKey(city.key, neighborhood),
      center,
      NEIGHBORHOOD_RADIUS_METERS,
      polygons,
    );
    console.log(
      `  ${neighborhood}: ${polygons.length ? "shape" : "circle"} (${
        union?.polygons.length ? "union parish" : `${found.length}/${parts.length} parts`
      })`,
    );
  }
}

await writeFile(centersPath, `${JSON.stringify(areas, null, 2)}\n`);
await writeFile(shapesPath, JSON.stringify({ features, type: "FeatureCollection" }));
console.log(`Wrote ${Object.keys(areas).length} areas, ${features.length} shapes.`);
