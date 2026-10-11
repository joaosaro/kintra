import assert from "node:assert/strict";
import test from "node:test";

import { isInsideShape } from "../../app/lib/organizations/location-area-match";
import { scatterInArea } from "../../app/lib/organizations/location-area-scatter";

import type { AreaShape } from "../../app/lib/organizations/location-area-match";

const shape: AreaShape = {
  geometry: {
    coordinates: [
      [
        [-9.15, 38.72],
        [-9.13, 38.72],
        [-9.13, 38.74],
        [-9.15, 38.74],
        [-9.15, 38.72],
      ],
    ],
    type: "Polygon",
  },
  properties: { key: "Lisbon|Arroios / Anjos" },
};
const area = { center: [-9.14, 38.73], radiusMeters: 900 };

test("places each entry at a stable point inside its area's shape", () => {
  const first = scatterInArea("arroios-choir", area, shape);

  assert.deepEqual(scatterInArea("arroios-choir", area, shape), first);
  assert.ok(isInsideShape(first, shape));
});

test("spreads different entries apart", () => {
  const points = ["a", "b", "c", "d"].map((seed) => scatterInArea(seed, area, shape).join(","));

  assert.equal(new Set(points).size, 4);
});

test("keeps entries inside the circle when the area has no shape", () => {
  const [longitude, latitude] = scatterInArea("setubal-choir", area);
  const metersNorth = (latitude - 38.73) * 111_320;
  const metersEast = (longitude + 9.14) * 111_320 * Math.cos((38.73 * Math.PI) / 180);

  assert.ok(Math.hypot(metersNorth, metersEast) <= 900);
});
