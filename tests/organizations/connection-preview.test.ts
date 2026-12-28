import assert from "node:assert/strict";
import test from "node:test";

import { getPublicConnectionPreview } from "../../app/lib/members/member-connections";

test("there is no public preview without a positive whole count", () => {
  for (const count of [undefined, null, 0, -3, Number.NaN, 1.5]) {
    assert.equal(getPublicConnectionPreview(count), null);
  }
});

test("the public preview has one shape per person, up to four", () => {
  assert.deepEqual(getPublicConnectionPreview(1), { avatarCount: 1, total: 1 });
  assert.deepEqual(getPublicConnectionPreview(4), { avatarCount: 4, total: 4 });
  assert.deepEqual(getPublicConnectionPreview(12), { avatarCount: 4, total: 12 });
});
