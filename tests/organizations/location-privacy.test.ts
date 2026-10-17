import assert from "node:assert/strict";
import test from "node:test";

import {
  getLocationArea,
  normalizeLocationVisibility,
  projectPublicLocation,
} from "../../app/lib/organizations/location-privacy";

const stored = {
  address: "Rua de Arroios 1",
  city: "Lisbon",
  latitude: 38.7301,
  longitude: -9.1349,
  neighborhood: "Arroios / Anjos",
  postalCode: "1150-001",
};

test("keeps the address and pin for exact locations", () => {
  const projection = projectPublicLocation({ ...stored, visibility: "exact" });

  assert.deepEqual(projection.location, { latitude: 38.7301, longitude: -9.1349 });
  assert.equal(projection.address, "Rua de Arroios 1");
  assert.equal(projection.locationArea, null);
});

test("keeps the pin of neighborhood locations without the stored address", () => {
  const area = getLocationArea("Lisbon", "Arroios / Anjos");
  const projection = projectPublicLocation({ ...stored, visibility: "neighborhood" });

  assert.ok(area);
  assert.deepEqual(projection.location, { latitude: 38.7301, longitude: -9.1349 });
  assert.equal(projection.locationArea?.pinned, true);
  assert.equal(projection.address, "");
  assert.equal(projection.postalCode, "");
  assert.equal(projection.locationArea?.level, "neighborhood");
});

test("places neighborhood locations without a pin at the area center", () => {
  const area = getLocationArea("Lisbon", "Arroios / Anjos");
  const projection = projectPublicLocation({
    ...stored,
    latitude: null,
    longitude: null,
    visibility: "neighborhood",
  });

  assert.ok(area);
  assert.deepEqual(projection.location, { latitude: area.center[1], longitude: area.center[0] });
  assert.equal(projection.locationArea?.pinned, false);
});

test("shows only the city area for city locations", () => {
  const projection = projectPublicLocation({ ...stored, visibility: "city" });

  assert.equal(projection.locationArea?.level, "city");
  assert.equal(projection.locationArea?.key, "Lisbon");
  assert.deepEqual(projection.location, { latitude: 38.7301, longitude: -9.1349 });
  assert.equal(projection.address, "");
});

test("falls back to the city area for an unknown neighborhood", () => {
  const projection = projectPublicLocation({
    ...stored,
    neighborhood: "Somewhere else",
    visibility: "neighborhood",
  });

  assert.equal(projection.locationArea?.level, "city");
});

test("shows an exact entry without a pin by its neighborhood, keeping its address", () => {
  const projection = projectPublicLocation({
    ...stored,
    latitude: null,
    longitude: null,
    visibility: "exact",
  });

  assert.equal(projection.locationArea?.level, "neighborhood");
  assert.equal(projection.address, "Rua de Arroios 1");
});

test("hides the location when visibility is not set", () => {
  const projection = projectPublicLocation({ ...stored, visibility: null });

  assert.equal(projection.location, null);
  assert.equal(projection.address, "");
});

test("reads values stored before areas existed as neighborhood", () => {
  assert.equal(normalizeLocationVisibility("approximate"), "neighborhood");
  assert.equal(normalizeLocationVisibility("neighborhood_only"), "neighborhood");
  assert.equal(normalizeLocationVisibility("anything"), null);
});
