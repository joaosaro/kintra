import assert from "node:assert/strict";
import test from "node:test";

import {
  parseCardIds,
  parseDirectoryVersion,
  parseSearchQuery,
  withDirectoryVersion,
} from "../../app/lib/discovery/discovery-request";

const idA = "0b6f6f86-5a8a-4d0b-9e7c-3f1b1b2f9a10";
const idB = "7d1e0a2e-1c3b-4f6a-8e9d-2a4b6c8d0e1f";

test("parses only numeric directory versions", () => {
  assert.equal(parseDirectoryVersion(new URLSearchParams("v=42")), 42);

  for (const query of ["", "v=", "v=abc", "v=-1", "v=1.5", "v=1e3", "v=1234567890123456"]) {
    assert.equal(parseDirectoryVersion(new URLSearchParams(query)), null, query);
  }
});

test("pins a URL to a version and keeps other params", () => {
  assert.equal(
    withDirectoryVersion(new URL("https://kintrae.pt/api/discovery/search?q=horta&v=1"), 7),
    "/api/discovery/search?q=horta&v=7",
  );
  assert.equal(
    withDirectoryVersion(new URL("https://kintrae.pt/api/discovery/index"), 7),
    "/api/discovery/index?v=7",
  );
});

test("trims search queries and rejects overly long ones", () => {
  assert.equal(parseSearchQuery(new URLSearchParams("q=%20horta%20")), "horta");
  assert.equal(parseSearchQuery(new URLSearchParams("")), "");
  assert.equal(parseSearchQuery(new URLSearchParams(`q=${"a".repeat(101)}`)), null);
});

test("parses unique, valid card ids in order", () => {
  assert.deepEqual(parseCardIds(new URLSearchParams(`ids=${idB},${idA.toUpperCase()},${idB}`)), [
    idB,
    idA,
  ]);
});

test("rejects missing, malformed, or too many card ids", () => {
  const tooMany = Array.from(
    { length: 25 },
    (_, index) => `${idA.slice(0, -2)}${String(index).padStart(2, "0")}`,
  ).join(",");

  for (const query of ["", "ids=", `ids=${idA},nope`, `ids=${idA}'--`, `ids=${tooMany}`]) {
    assert.equal(parseCardIds(new URLSearchParams(query)), null, query);
  }
});
