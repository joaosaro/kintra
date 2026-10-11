import { useEffect, useState } from "react";

import { circlePolygon } from "~/lib/organizations/location-area-shape";
import { getLocationAreaByKey } from "~/lib/organizations/location-privacy";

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
 * The neighborhood or city area to draw for an entry shown without a pin:
 * its shape when Kintrae has one, otherwise a filled circle.
 */
export function useLocationAreaBoundary(organization: OrganizationSummary | null) {
  const area = organization?.locationArea ?? null;
  const areaKey = area?.key ?? null;
  const radiusMeters = area?.radiusMeters ?? 0;
  // Circles center on the area, not on the entry's dot, which the main map
  // scatters inside the area.
  const center = areaKey ? getLocationAreaByKey(areaKey)?.center : undefined;
  const longitude = center?.[0] ?? organization?.location?.longitude;
  const latitude = center?.[1] ?? organization?.location?.latitude;
  const requestKey =
    areaKey && longitude !== undefined && latitude !== undefined
      ? `${areaKey}@${longitude},${latitude}`
      : null;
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

  return loaded && loaded.requestKey === requestKey ? loaded.boundary : null;
}
