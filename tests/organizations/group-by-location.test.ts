import assert from "node:assert/strict";
import test from "node:test";

import { groupByLocation } from "../../app/lib/organizations/group-by-location";

const space = (name: string, city: string, neighborhood = "") => ({ name, city, neighborhood });

test("groups entries by region, then city, then neighborhood", () => {
  const groups = groupByLocation([
    space("Venteira 1", "Amadora", "Venteira"),
    space("Coimbra 1", "Coimbra", "Alta / Universidade"),
    space("Águas Livres 1", "Amadora", "Águas Livres"),
    space("Almada city", "Almada"),
    space("Águas Livres 2", "Amadora", "Águas Livres"),
  ]);

  assert.deepEqual(
    groups.map((group) => group.region),
    ["lisbon-metropolitan-area", "coimbra-region"],
  );

  const [lisbon] = groups;

  assert.deepEqual(
    lisbon.cities.map((group) => group.city),
    ["Almada", "Amadora"],
  );
  assert.deepEqual(
    lisbon.cities[0].spaces.map((entry) => entry.name),
    ["Almada city"],
  );
  assert.deepEqual(
    lisbon.cities[1].neighborhoods.map((group) => [
      group.neighborhood,
      group.spaces.map((entry) => entry.name),
    ]),
    [
      ["Águas Livres", ["Águas Livres 1", "Águas Livres 2"]],
      ["Venteira", ["Venteira 1"]],
    ],
  );
});

test("prefers the public area over the typed-in city and neighborhood", () => {
  const [region] = groupByLocation([
    {
      name: "Damaia",
      city: "Lisbon",
      neighborhood: "Damaia",
      locationArea: { key: "Amadora|Águas Livres" },
    },
    { name: "Buraca", city: "Lisbon", neighborhood: "Buraca", locationArea: { key: "Lisbon" } },
  ]);

  assert.deepEqual(
    region.cities.map((group) => [
      group.city,
      group.spaces.map((entry) => entry.name),
      group.neighborhoods.map((item) => item.neighborhood),
    ]),
    [
      ["Amadora", [], ["Águas Livres"]],
      ["Lisbon", ["Buraca"], []],
    ],
  );
});

test("puts cities outside every known region last", () => {
  const groups = groupByLocation([space("Far away", "Porto"), space("Lisbon", "Lisbon")]);

  assert.deepEqual(
    groups.map((group) => group.region),
    ["lisbon-metropolitan-area", null],
  );
});
