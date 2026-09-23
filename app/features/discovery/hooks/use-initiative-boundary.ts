import { useEffect, useState } from "react";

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

const boundaryCache = new Map<string, BoundaryFeatureCollection | null>();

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
  const response = await fetch("/api/geocode/boundary", {
    body: JSON.stringify({ query }),
    headers: { "Content-Type": "application/json" },
    method: "POST",
    signal,
  });

  if (!response.ok) {
    throw new Error("Boundary lookup failed");
  }

  const result = (await response.json()) as { geometry?: unknown };

  if (!isPolygonGeometry(result.geometry)) {
    return null;
  }

  return featureCollectionFromGeometry(result.geometry);
}

export function useInitiativeBoundary({ queries }: { queries: string[] }) {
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

    void load();

    return () => {
      active = false;
      controller.abort();
    };
  }, [queries, queryKey]);

  return boundary;
}

export type { BoundaryFeatureCollection };
