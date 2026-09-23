const PHOTON_URL = "https://photon.komoot.io/api/";

export async function action({ request }: { request: Request }) {
  const body = (await request.json().catch(() => null)) as { query?: unknown } | null;
  const query = typeof body?.query === "string" ? body.query.trim() : "";

  if (query.length < 3 || query.length > 160) {
    return Response.json({ features: [] }, { status: query.length > 160 ? 400 : 200 });
  }

  const upstream = new URL(PHOTON_URL);
  upstream.searchParams.set("q", query);
  upstream.searchParams.set("limit", "5");
  const response = await fetch(upstream, {
    headers: { "User-Agent": "Kintrae/1.0 (geocoding proxy; contact@kintrae.pt)" },
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    throw new Response("Geocoding unavailable", { status: 502 });
  }

  const payload = (await response.json()) as { features?: unknown[] };

  return Response.json(
    { features: Array.isArray(payload.features) ? payload.features.slice(0, 5) : [] },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}

export function loader() {
  throw new Response("Method not allowed", { headers: { Allow: "POST" }, status: 405 });
}
