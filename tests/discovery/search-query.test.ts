import assert from "node:assert/strict";
import test from "node:test";

import { buildDirectoryTsQuery } from "../../app/lib/discovery/search-query";

const scoutFamily =
  "(cne:* | aep:* | escuteiro:* | escuteiros:* | escutismo:* | escoteiro:* | escoteiros:* | escotismo:* | scout:* | scouts:* | scouting:*)";

test("matches every token as a prefix", () => {
  assert.equal(buildDirectoryTsQuery("horta comunitaria"), "horta:* & comunitaria:*");
});

test("removes accents and case", () => {
  assert.equal(buildDirectoryTsQuery("  Associação CULTURAL "), "associacao:* & cultural:*");
});

test("returns an empty query when nothing is searchable", () => {
  for (const query of ["", "   ", "!!!", "a", "&|"]) {
    assert.equal(buildDirectoryTsQuery(query), "");
  }
});

test("strips tsquery operators and quotes from visitor text", () => {
  const tsQuery = buildDirectoryTsQuery("horta') | !x & (y:* <-> 'z\\");

  assert.equal(tsQuery, "horta:*");
  assert.doesNotMatch(tsQuery.replaceAll(":*", ""), /['()|!<>\\-]/);
});

test("keeps single digits and drops single letters", () => {
  assert.equal(buildDirectoryTsQuery("agrupamento 5 a"), "agrupamento:* & 5:*");
});

test("expands scout family tokens", () => {
  assert.equal(buildDirectoryTsQuery("escuteiros alvalade"), `${scoutFamily} & alvalade:*`);
  assert.equal(buildDirectoryTsQuery("CNE"), scoutFamily);
  assert.equal(buildDirectoryTsQuery("Escoteiros"), scoutFamily);
});

test("deduplicates and caps tokens", () => {
  assert.equal(buildDirectoryTsQuery("horta horta"), "horta:*");
  assert.equal(buildDirectoryTsQuery("a1 b2 c3 d4 e5 f6 g7 h8 i9 j10").split(" & ").length, 8);
});
