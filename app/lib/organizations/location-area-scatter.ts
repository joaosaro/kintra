import { isInsideShape } from "./location-area-match";

import type { AreaShape } from "./location-area-match";

type Position = [number, number];

/** Pulls points toward the center so they stay clear of edges and shorelines. */
const PULL_TO_CENTER = 0.3;
const MAX_TRIES = 60;

function seededRandom(seed: string) {
  let state = 2166136261;

  for (const char of seed) {
    state = Math.imul(state ^ char.charCodeAt(0), 16777619);
  }

  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;

    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function boundsOf(shape: AreaShape) {
  const polygons =
    shape.geometry.type === "Polygon" ? [shape.geometry.coordinates] : shape.geometry.coordinates;
  const points = polygons.flatMap((polygon) => polygon[0] ?? []);

  return {
    east: Math.max(...points.map(([lng]) => lng)),
    north: Math.max(...points.map(([, lat]) => lat)),
    south: Math.min(...points.map(([, lat]) => lat)),
    west: Math.min(...points.map(([lng]) => lng)),
  };
}

function round(value: number) {
  return Number(value.toFixed(5));
}

/**
 * A stable point inside an area for an entry shown by area on the main map,
 * so entries spread across their neighborhood or city instead of piling up on
 * its center. It depends only on the seed and the area, never on the entry's
 * private address.
 */
export function scatterInArea(
  seed: string,
  area: { center: number[]; radiusMeters: number },
  shape?: AreaShape | null,
): Position {
  const random = seededRandom(seed);
  const [centerLng, centerLat] = area.center;
  const towardCenter = ([lng, lat]: Position): Position => [
    centerLng + (lng - centerLng) * (1 - PULL_TO_CENTER),
    centerLat + (lat - centerLat) * (1 - PULL_TO_CENTER),
  ];

  if (shape) {
    const { east, north, south, west } = boundsOf(shape);

    for (let attempt = 0; attempt < MAX_TRIES; attempt += 1) {
      const point = towardCenter([
        west + (east - west) * random(),
        south + (north - south) * random(),
      ]);

      if (isInsideShape(point, shape)) {
        return [round(point[0]), round(point[1])];
      }
    }

    return [round(centerLng), round(centerLat)];
  }

  const angle = random() * Math.PI * 2;
  const distance = area.radiusMeters * (1 - PULL_TO_CENTER) * Math.sqrt(random());
  const latitudeOffset = (distance / 111_320) * Math.sin(angle);
  const longitudeOffset =
    (distance / (111_320 * Math.max(Math.cos((centerLat * Math.PI) / 180), 0.2))) * Math.cos(angle);

  return [round(centerLng + longitudeOffset), round(centerLat + latitudeOffset)];
}
