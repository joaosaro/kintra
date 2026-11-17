import assert from "node:assert/strict";
import test from "node:test";

import { groupConnectedPeople } from "../../app/lib/members/member-connections";

import type { ConnectedPerson } from "../../app/lib/members/member-connections";

const person = (
  userId: string,
  relationship: ConnectedPerson["relationship"],
  connectionRole?: "owner",
): ConnectedPerson => ({
  avatarUrl: null,
  connectionRole,
  displayName: userId,
  relationship,
  userId,
  visibility: "organization_page",
});

const summarize = (people: ConnectedPerson[]) =>
  groupConnectedPeople(people).map((group) => [
    group.relationship,
    group.people.map(({ userId }) => userId),
  ]);

test("groups connected people in member-profile order", () => {
  assert.deepEqual(
    summarize([
      person("tiago", "interested"),
      person("rui", "member"),
      person("ines", "supporter"),
      person("ana", "member", "owner"),
      person("joana", "member"),
    ]),
    [
      ["owner", ["ana"]],
      ["member", ["rui", "joana"]],
      ["supporter", ["ines"]],
      ["interested", ["tiago"]],
    ],
  );
});

test("lists a representative only once, whatever they declared", () => {
  assert.deepEqual(
    summarize([person("ana", "interested", "owner"), person("tiago", "interested")]),
    [
      ["owner", ["ana"]],
      ["interested", ["tiago"]],
    ],
  );
});

test("leaves out empty groups", () => {
  assert.deepEqual(summarize([person("ines", "supporter")]), [["supporter", ["ines"]]]);
  assert.deepEqual(summarize([]), []);
});
