import assert from "node:assert/strict";
import test from "node:test";

import {
  defaultLocationFilter,
  organizationMatchesLocationFilter,
} from "../../app/lib/discovery/location-filtering";

// Community ideas carry only a city key and neighbourhood, like this record.
const idea = { city: "Lisbon", neighborhood: "Arroios / Anjos" };

test("matches a city-and-neighbourhood record by region, city and neighbourhood", () => {
  assert.equal(organizationMatchesLocationFilter(idea, defaultLocationFilter), true);
  assert.equal(organizationMatchesLocationFilter(idea, { type: "city", city: "Lisbon" }), true);
  assert.equal(
    organizationMatchesLocationFilter(idea, {
      type: "neighborhood",
      city: "Lisbon",
      neighborhood: "Arroios / Anjos",
    }),
    true,
  );
});

test("rejects a record outside the chosen city or neighbourhood", () => {
  assert.equal(organizationMatchesLocationFilter(idea, { type: "city", city: "Almada" }), false);
  assert.equal(
    organizationMatchesLocationFilter(idea, {
      type: "neighborhood",
      city: "Lisbon",
      neighborhood: "Centro Histórico",
    }),
    false,
  );
});
