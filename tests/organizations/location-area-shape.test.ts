import assert from "node:assert/strict";
import test from "node:test";

import { circlePolygon } from "../../app/lib/organizations/location-area-shape";

test("builds a closed ring around the center at the given radius", () => {
  const [ring] = circlePolygon([-9.1393, 38.7223], 1000, 16);

  assert.equal(ring.length, 17);
  assert.deepEqual(ring[0], ring.at(-1));

  const [east] = ring;
  const northLatitude = ring[4][1];

  assert.ok(Math.abs((northLatitude - 38.7223) * 111_320 - 1000) < 5);
  assert.ok(east[0] > -9.1393);
});
