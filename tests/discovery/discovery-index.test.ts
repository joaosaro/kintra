import assert from "node:assert/strict";
import test from "node:test";

import { mapDiscoveryIndexEntry } from "../../app/lib/discovery/discovery-index";

const memberRow = {
  id: "0b6f6f86-5a8a-4d0b-9e7c-3f1b1b2f9a10",
  slug: "agrupamento-263",
  name: "Escuteiros CNE Agrupamento 263",
  acronym: null,
  entry_type: "space",
  primary_category: "youth",
  categories: ["youth", "outdoors"],
  city: "Lisbon",
  neighborhood: "Campolide",
  location_visibility: "exact",
  latitude: 38.73,
  longitude: -9.16,
  is_umbrella: false,
  umbrella_aliases: [],
  umbrella_organization_id: "7d1e0a2e-1c3b-4f6a-8e9d-2a4b6c8d0e1f",
  umbrella_relationship_label: "Agrupamento",
  umbrella_sort_order: 263,
  organization_legal_form: null,
  public_position_status: null,
  religious_affiliation_status: "religious",
  listing_score: 25,
  connection_count: 3,
  // Fields outside the index projection must not leak into entries.
  description: "Long profile text",
  contact_email: "private@example.org",
};

test("maps a member row to a compact index entry", () => {
  const entry = mapDiscoveryIndexEntry(memberRow);

  assert.deepEqual(entry, {
    id: memberRow.id,
    slug: "agrupamento-263",
    name: "Escuteiros CNE Agrupamento 263",
    acronym: "",
    organizationType: "space",
    primaryCategory: "youth",
    categories: ["youth", "outdoors"],
    city: "Lisbon",
    neighborhood: "Campolide",
    location: { latitude: 38.73, longitude: -9.16 },
    locationArea: null,
    isUmbrella: false,
    aliases: [],
    umbrellaId: memberRow.umbrella_organization_id,
    umbrellaRelationshipLabel: "Agrupamento",
    umbrellaSortOrder: 263,
    organizationLegalForm: null,
    publicPositionStatus: null,
    religiousAffiliationStatus: "religious",
    listingScore: 25,
    connectionCount: 3,
  });
});

test("places an exact entry without coordinates at its area, if Kintrae knows it", () => {
  const unpinned = mapDiscoveryIndexEntry({ ...memberRow, latitude: null, longitude: null });

  assert.equal(unpinned.locationArea?.key, "Lisbon");
  assert.notDeepEqual(unpinned.location, { latitude: 38.73, longitude: -9.16 });
  assert.equal(
    mapDiscoveryIndexEntry({ ...memberRow, city: "Porto", longitude: null }).location,
    null,
  );
});

test("places a city-level entry at the city area's center", () => {
  const entry = mapDiscoveryIndexEntry({
    ...memberRow,
    latitude: null,
    location_visibility: "city",
    longitude: null,
  });

  assert.equal(entry.locationArea?.level, "city");
  assert.notEqual(entry.location, null);
});

test("never includes fields outside the index projection", () => {
  const serialized = JSON.stringify(mapDiscoveryIndexEntry(memberRow));

  assert.equal(serialized.includes("Long profile text"), false);
  assert.equal(serialized.includes("private@example.org"), false);
});

test("maps umbrella rows with their aliases and no parent", () => {
  const entry = mapDiscoveryIndexEntry({
    ...memberRow,
    entry_type: "umbrella_organization",
    is_umbrella: true,
    umbrella_aliases: ["CNE", "Escutismo Católico"],
    umbrella_organization_id: null,
    umbrella_relationship_label: null,
    umbrella_sort_order: 0,
  });

  assert.equal(entry.organizationType, "umbrella_organization");
  assert.equal(entry.isUmbrella, true);
  assert.deepEqual(entry.aliases, ["CNE", "Escutismo Católico"]);
  assert.equal(entry.umbrellaId, null);
  assert.equal(entry.umbrellaRelationshipLabel, null);
});
