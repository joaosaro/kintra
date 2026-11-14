import assert from "node:assert/strict";
import test from "node:test";

import { buildIdeaTimeline } from "../../app/features/community-ideas/idea-timeline";

function entry(id: string, createdAt: string) {
  return { authorDisplayName: "Someone", body: "Body text", createdAt, id };
}

test("replies nest under the latest update posted before them, newest thread first", () => {
  const timeline = buildIdeaTimeline(
    [entry("u2", "2026-03-10T10:00:00Z"), entry("u1", "2026-03-01T10:00:00Z")],
    [
      entry("r3", "2026-03-11T10:00:00Z"),
      entry("r1", "2026-03-02T10:00:00Z"),
      entry("r2", "2026-03-03T10:00:00Z"),
    ],
  );

  assert.deepEqual(
    timeline.map((thread) => [thread.update?.id, thread.replies.map((reply) => reply.id)]),
    [
      ["u2", ["r3"]],
      ["u1", ["r1", "r2"]],
    ],
  );
});

test("replies posted before any update form a trailing thread without an update", () => {
  const timeline = buildIdeaTimeline(
    [entry("u1", "2026-03-05T10:00:00Z")],
    [entry("r1", "2026-03-01T10:00:00Z")],
  );

  assert.deepEqual(
    timeline.map((thread) => [thread.update?.id ?? null, thread.replies.map((reply) => reply.id)]),
    [
      ["u1", []],
      [null, ["r1"]],
    ],
  );
});

test("an idea with no updates or replies has an empty timeline", () => {
  assert.deepEqual(buildIdeaTimeline([], []), []);
});
