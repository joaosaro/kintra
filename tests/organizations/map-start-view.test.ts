import assert from "node:assert/strict";
import { test } from "node:test";

import { getLocationArea } from "../../app/lib/organizations/location-privacy";
import { getMapStartView } from "../../app/lib/organizations/map-start-view";

test("map start view opens on the neighborhood, then the city, then nothing", () => {
  const arroios = getLocationArea("Lisbon", "Arroios / Anjos");
  assert.ok(arroios);
  assert.deepEqual(getMapStartView("Lisbon", "Arroios / Anjos"), {
    center: [arroios.center[0], arroios.center[1]],
    zoom: 15,
  });
  assert.deepEqual(getMapStartView("Lisbon", "Unknown place"), {
    center: [-9.1393, 38.7223],
    zoom: 12,
  });
  assert.deepEqual(getMapStartView("Lisbon", ""), { center: [-9.1393, 38.7223], zoom: 12 });
  assert.equal(getMapStartView("", "Arroios / Anjos"), null);
});
