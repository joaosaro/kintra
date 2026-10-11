import { locationAreaShapes } from "~/lib/organizations/location-area-shapes.server";

/** Neighborhood and city shapes for maps. They only change with a deploy. */
export function loader() {
  return Response.json(locationAreaShapes, {
    headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400" },
  });
}
