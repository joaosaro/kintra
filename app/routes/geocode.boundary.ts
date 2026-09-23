import { waitForUpstreamRateLimit } from "~/lib/geocoding/upstream-rate-limit.server";

type Geometry = { coordinates: unknown; type: "Polygon" | "MultiPolygon" };

function isGeometry(value: unknown): value is Geometry {
  if (!value || typeof value !== "object") {
    return false;
  }

  const geometry = value as { coordinates?: unknown; type?: unknown };

  return (
    (geometry.type === "Polygon" || geometry.type === "MultiPolygon") &&
    geometry.coordinates !== undefined
  );
}

export async function action({ request }: { request: Request }) {
  const body = (await request.json().catch(() => null)) as { query?: unknown } | null;
  const query = typeof body?.query === "string" ? body.query.trim() : "";

  if (query.length < 2 || query.length > 160) {
    return Response.json({ geometry: null }, { status: query.length > 160 ? 400 : 200 });
  }

  const upstream = new URL("https://nominatim.openstreetmap.org/search");
  upstream.search = new URLSearchParams({
    format: "jsonv2",
    limit: "5",
    polygon_geojson: "1",
    q: query,
  }).toString();
  await waitForUpstreamRateLimit("nominatim", 1000);

  const response = await fetch(upstream, {
    headers: { "User-Agent": "Kintrae/1.0 (geocoding proxy; contact@kintrae.pt)" },
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    throw new Response("Boundary lookup unavailable", { status: 502 });
  }

  const results = (await response.json()) as Array<{ geojson?: unknown }>;
  const geometry = results.find((result) => isGeometry(result.geojson))?.geojson ?? null;

  return Response.json({ geometry }, { headers: { "Cache-Control": "private, no-store" } });
}

export function loader() {
  throw new Response("Method not allowed", { headers: { Allow: "POST" }, status: 405 });
}
