import assert from "node:assert/strict";
import test from "node:test";

import { filterMemberSpaces, hasMemberIn } from "../../app/lib/organizations/filter-member-spaces";

import type { OrganizationSummary } from "../../app/lib/organizations/types";

function member(name: string, city: string, neighborhood = "") {
  return { name, acronym: "", city, neighborhood } as OrganizationSummary;
}

const members = [
  member("Agrupamento 1008", "Vila Franca de Xira", "Forte da Casa"),
  member("Agrupamento 109", "Coimbra", "Santo António dos Olivais"),
];

function names(query: string, city?: string) {
  return filterMemberSpaces(members, {
    query,
    locationFilter: city ? { type: "city", city } : null,
  }).map((item) => item.name);
}

test("lists every member without a place or search", () => {
  assert.deepEqual(names(""), ["Agrupamento 1008", "Agrupamento 109"]);
});

test("searches names and places, ignoring accents", () => {
  assert.deepEqual(names("1008"), ["Agrupamento 1008"]);
  assert.deepEqual(names("santo antonio"), ["Agrupamento 109"]);
  assert.deepEqual(names("agrupamento coimbra"), ["Agrupamento 109"]);
  assert.deepEqual(names("lisboa"), []);
});

test("combines the place filter with the search", () => {
  assert.deepEqual(names("", "Coimbra"), ["Agrupamento 109"]);
  assert.deepEqual(names("1008", "Coimbra"), []);
});

test("knows whether any member is in a place", () => {
  assert.equal(hasMemberIn(members, { type: "region", region: "coimbra-region" }), true);
  assert.equal(hasMemberIn(members, { type: "city", city: "Sintra" }), false);
});
