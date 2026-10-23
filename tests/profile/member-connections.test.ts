import assert from "node:assert/strict";
import { test } from "node:test";

import { mergeMemberConnections } from "../../app/lib/members/member-connections";

test("member connections merge ownership into one entry per organization", () => {
  const connections = mergeMemberConnections(
    [
      { id: "b", name: "Bairro Vivo", relationship: "member", slug: "bairro-vivo" },
      { id: "a", name: "Atelier Comum", relationship: "interested", slug: "atelier-comum" },
    ],
    [{ id: "b", name: "Bairro Vivo", slug: "bairro-vivo" }],
  );

  assert.deepEqual(connections, [
    { id: "a", name: "Atelier Comum", relationships: ["interested"], slug: "atelier-comum" },
    { id: "b", name: "Bairro Vivo", relationships: ["owner", "member"], slug: "bairro-vivo" },
  ]);
});

test("member connections are empty without affiliations or ownership", () => {
  assert.deepEqual(mergeMemberConnections([], []), []);
});
