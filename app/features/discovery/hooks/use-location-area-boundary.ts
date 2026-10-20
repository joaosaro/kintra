import { useEffect, useMemo, useState } from "react";

import { circlePolygon } from "~/lib/organizations/location-area-shape";

import type { BoundaryFeatureCollection } from "./use-initiative-boundary";
import type { OrganizationSummary } from "~/lib/organizations/types";

type AreaGeometry = BoundaryFeatureCollection["features"][number]["geometry"];
type AreaShapes = Map<string, AreaGeometry>;

const SHAPES_URL = "/api/location-areas";
let shapesRequest: Promise<AreaShapes> | null = null;

function loadShapes() {
  shapesRequest ??= fetch(SHAPES_URL)
    .then((response) => {
      if (!response.ok) {
        throw new Error("Location areas unavailable");
      }

      return response.json() as Promise<{
        features: Array<{ geometry: AreaGeometry; properties: { key: string } }>;
      }>;
    })
    .then(
      (collection) =>
        new Map(collection.features.map((feature) => [feature.properties.key, feature.geometry])),
    )
    .catch(() => {
      // Let a later selection retry; until then areas draw as circles.
      shapesRequest = null;

      return new Map();
    });

  return shapesRequest;
}

function toCollection(geometry: AreaGeometry): BoundaryFeatureCollection {
  return {
    type: "FeatureCollection",
    features: [{ type: "Feature", geometry, properties: { emphasis: "selected" } }],
  };
}

/**
 * The neighborhood or city area to draw for an entry shown by area: a filled
 * circle around its pin when it has one, otherwise its area's shape when
 * Kintrae has one, or a circle at the area's center.
 */
export function useLocationAreaBoundary(
  organization: Pick<OrganizationSummary, "location" | "locationArea"> | null,
) {
  const area = organization?.locationArea ?? null;
  const location = organization?.location ?? null;
  const areaKey = area?.key ?? null;
  const radiusMeters = area?.radiusMeters ?? 0;
  const pinned = area?.pinned === true;
  const longitude = location?.longitude;
  const latitude = location?.latitude;
  const hasArea = Boolean(areaKey) && longitude !== undefined && latitude !== undefined;
  // Only unpinned entries wait for the area's shape.
  const requestKey = hasArea && !pinned ? `${areaKey}@${longitude},${latitude}` : null;
  const pinnedCircle = useMemo(
    () =>
      hasArea && pinned && longitude !== undefined && latitude !== undefined
        ? toCollection({
            type: "Polygon",
            coordinates: circlePolygon([longitude, latitude], radiusMeters),
          })
        : null,
    [hasArea, latitude, longitude, pinned, radiusMeters],
  );
  const [loaded, setLoaded] = useState<{
    boundary: BoundaryFeatureCollection;
    requestKey: string;
  } | null>(null);

  useEffect(() => {
    if (!requestKey || !areaKey || longitude === undefined || latitude === undefined) {
      return;
    }

    let active = true;
    const circle: AreaGeometry = {
      type: "Polygon",
      coordinates: circlePolygon([longitude, latitude], radiusMeters),
    };

    void loadShapes().then((shapes) => {
      if (active) {
        setLoaded({ boundary: toCollection(shapes.get(areaKey) ?? circle), requestKey });
      }
    });

    return () => {
      active = false;
    };
  }, [areaKey, latitude, longitude, radiusMeters, requestKey]);

  return pinnedCircle ?? (loaded && loaded.requestKey === requestKey ? loaded.boundary : null);
}
