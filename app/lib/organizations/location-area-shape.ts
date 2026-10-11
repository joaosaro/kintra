type Position = [number, number];

/**
 * A polygon approximating a circle on the map, for areas Kintrae has no shape
 * for. `center` is [longitude, latitude].
 */
export function circlePolygon(center: Position, radiusMeters: number, steps = 48): Position[][] {
  const [longitude, latitude] = center;
  const latitudeRadius = radiusMeters / 111_320;
  const longitudeRadius =
    radiusMeters / (111_320 * Math.max(Math.cos((latitude * Math.PI) / 180), 0.2));
  const ring = Array.from({ length: steps }, (_, index): Position => {
    const angle = (index / steps) * Math.PI * 2;

    return [
      Number((longitude + longitudeRadius * Math.cos(angle)).toFixed(6)),
      Number((latitude + latitudeRadius * Math.sin(angle)).toFixed(6)),
    ];
  });

  return [[...ring, ring[0]]];
}
