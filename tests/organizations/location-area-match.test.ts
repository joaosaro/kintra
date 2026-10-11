import assert from "node:assert/strict";
import test from "node:test";

import { matchLocationArea } from "../../app/lib/organizations/location-area-match";

import type { AreaShape } from "../../app/lib/organizations/location-area-match";

function square(key: string, [west, south, east, north]: number[]): AreaShape {
  return {
    geometry: {
      coordinates: [
        [
          [west, south],
          [east, south],
          [east, north],
          [west, north],
          [west, south],
        ],
      ],
      type: "Polygon",
    },
    properties: { key },
  };
}

const shapes = [
  square("Cascais", [-9.5, 38.65, -9.3, 38.8]),
  square("Cascais|Carcavelos / Parede", [-9.35, 38.67, -9.31, 38.7]),
  square("Lisbon", [-9.25, 38.69, -9.08, 38.8]),
];
const known = (center: number[], shape = true) => ({ center, radiusMeters: 900, shape });
const knownKeys = {
  Cascais: known([-9.4, 38.72]),
  "Cascais|Carcavelos / Parede": known([-9.33, 38.685]),
  Lisbon: known([-9.14, 38.72]),
  "Lisbon|Arroios / Anjos": known([-9.135, 38.73]),
  "Lisbon|Centro Histórico": known([-9.135, 38.711], false),
};

test("uses the neighborhood picked from Kintrae's list", () => {
  assert.equal(
    matchLocationArea({ city: "Lisbon", neighborhood: "Arroios / Anjos" }, shapes, knownKeys),
    "Lisbon|Arroios / Anjos",
  );
});

test("finds the neighborhood containing the private pin, whatever the stored city", () => {
  assert.equal(
    matchLocationArea(
      { city: "Lisbon", latitude: 38.685, longitude: -9.33, neighborhood: "Parede" },
      shapes,
      knownKeys,
    ),
    "Cascais|Carcavelos / Parede",
  );
});

test("matches a parish name to its neighborhood when there is no pin", () => {
  assert.equal(
    matchLocationArea({ city: "Lisbon", neighborhood: "Carcavelos" }, shapes, knownKeys),
    "Cascais|Carcavelos / Parede",
  );
});

test("falls back to the city containing the pin, then the stored city", () => {
  assert.equal(
    matchLocationArea({ city: "Lisbon", latitude: 38.75, longitude: -9.45 }, shapes, knownKeys),
    "Cascais",
  );
  assert.equal(
    matchLocationArea({ city: "Lisbon", neighborhood: "Somewhere" }, shapes, knownKeys),
    "Lisbon",
  );
  assert.equal(matchLocationArea({ city: "Porto" }, shapes, knownKeys), null);
});

test("matches a pin inside the circle of a neighborhood without a shape", () => {
  assert.equal(
    matchLocationArea({ city: "Lisbon", latitude: 38.712, longitude: -9.136 }, shapes, knownKeys),
    "Lisbon|Centro Histórico",
  );
});
