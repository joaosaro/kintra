import assert from "node:assert/strict";
import test from "node:test";

import { summarizeAffiliationConnections } from "../../app/lib/member-affiliations/member-affiliations.server";

const connection = (userId: string, relationship: "member" | "supporter" = "member") => ({
  userId,
  relationship,
});

test("counts an organization with only its owner as one member connection", () => {
  const result = summarizeAffiliationConnections([], ["owner"]);

  assert.equal(result.total, 1);
  assert.equal(result.relationships.get("member"), 1);
});

test("counts connections when there is no owner", () => {
  const result = summarizeAffiliationConnections(
    [connection("member-1"), connection("supporter-1", "supporter")],
    [],
  );

  assert.equal(result.total, 2);
  assert.equal(result.relationships.get("member"), 1);
  assert.equal(result.relationships.get("supporter"), 1);
});

test("counts an owner plus other connections", () => {
  const result = summarizeAffiliationConnections([connection("member-1")], ["owner"]);

  assert.equal(result.total, 2);
  assert.equal(result.relationships.get("member"), 2);
});

test("counts an organization with no owner or connections as empty", () => {
  const result = summarizeAffiliationConnections([], []);

  assert.equal(result.total, 0);
  assert.equal(result.relationships.size, 0);
});

test("does not double-count the signed-in user when they already own the organization", () => {
  const result = summarizeAffiliationConnections([connection("owner")], ["owner"]);

  assert.equal(result.total, 1);
  assert.equal(result.relationships.get("member"), 1);
});

test("counts each representative once, whether or not they declared a connection", () => {
  const result = summarizeAffiliationConnections(
    [connection("first", "supporter"), connection("member-1")],
    ["first", "second", "third"],
  );

  assert.equal(result.total, 4);
  assert.equal(result.relationships.get("member"), 3);
  assert.equal(result.relationships.get("supporter"), 1);
});
