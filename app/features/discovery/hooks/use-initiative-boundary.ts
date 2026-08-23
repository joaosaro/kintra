import { useEffect, useState } from "react";

import type { InitiativeReferencePoint } from "~/lib/organizations/initiative-areas";

type GeoJsonGeometry = {
  type: "Polygon" | "MultiPolygon";
  coordinates: unknown;
};

type BoundaryFeature = {
  type: "Feature";
  geometry: GeoJsonGeometry;
  properties: {
    emphasis: "selected" | "context";
  };
};

type BoundaryFeatureCollection = {
  type: "FeatureCollection";
  features: BoundaryFeature[];
};

type NominatimResult = {
  geojson?: GeoJsonGeometry;
  lat?: string;
  lon?: string;
};

const boundaryCache = new Map<string, BoundaryFeatureCollection | null>();
const NOMINATIM_BASE_URL = "https://nominatim.openstreetmap.org/search";

function isPolygonGeometry(value: unknown): value is GeoJsonGeometry {
  if (!value || typeof value !== "object") {
    return false;
  }

  const geometry = value as { type?: unknown; coordinates?: unknown };

  return (
    (geometry.type === "Polygon" || geometry.type === "MultiPolygon") &&
    geometry.coordinates !== undefined
  );
}

function featureCollectionFromGeometry(geometry: GeoJsonGeometry): BoundaryFeatureCollection {
  return {
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        geometry,
        properties: {
          emphasis: "selected",
        },
      },
    ],
  };
}

async function fetchBoundaryForQuery(query: string, signal: AbortSignal) {
  const params = new URLSearchParams({
    format: "jsonv2",
    limit: "5",
    polygon_geojson: "1",
    q: query,
  });
  const response = await fetch(`${NOMINATIM_BASE_URL}?${params.toString()}`, { signal });

  if (!response.ok) {
    throw new Error("Boundary lookup failed");
  }

  const results = (await response.json()) as NominatimResult[];
  const match = results.find((item) => isPolygonGeometry(item.geojson));

  if (!match?.geojson) {
    return null;
  }

  return featureCollectionFromGeometry(match.geojson);
}

export function useInitiativeBoundary({
  queries,
}: {
  queries: string[];
}) {
  const [boundary, setBoundary] = useState<BoundaryFeatureCollection | null>(null);
  const queryKey = queries.join("|");

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function load() {
      const cached = boundaryCache.get(queryKey);

      if (cached !== undefined) {
        if (active) {
          setBoundary(cached);
        }

        return;
      }

      for (const query of queries) {
        try {
          const nextBoundary = await fetchBoundaryForQuery(query, controller.signal);

          if (!nextBoundary) {
            continue;
          }

          boundaryCache.set(queryKey, nextBoundary);

          if (active) {
            setBoundary(nextBoundary);
          }

          return;
        } catch {
          if (controller.signal.aborted) {
            return;
          }
        }
      }

      boundaryCache.set(queryKey, null);

      if (active) {
        setBoundary(null);
      }
    }

    setBoundary(null);
    void load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [queries, queryKey]);

  return boundary;
}

export type { BoundaryFeatureCollection };
