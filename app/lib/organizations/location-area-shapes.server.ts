import { matchLocationArea } from "./location-area-match";
import shapesCollection from "./location-area-shapes.json";
import locationAreas from "./location-areas.json";

import type { AreaShape, LocationAreaInput } from "./location-area-match";

/** Shapes stay on the server; maps fetch them from /api/location-areas. */
export const locationAreaShapes = shapesCollection as unknown as {
  features: AreaShape[];
  type: string;
};

/** The area key stored with an entry, so maps can place it without its address. */
export function resolveLocationArea(input: LocationAreaInput) {
  return matchLocationArea(input, locationAreaShapes.features, locationAreas);
}
