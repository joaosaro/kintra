import assert from "node:assert/strict";
import { test } from "node:test";

import { parseArchiveReason } from "../../app/lib/organizations/archive-reason";

test("archive reason is trimmed and required, up to 1000 characters", () => {
  assert.equal(parseArchiveReason("  Duplicate of another entry  "), "Duplicate of another entry");
  assert.equal(parseArchiveReason("   "), null);
  assert.equal(parseArchiveReason(null), null);
  assert.equal(parseArchiveReason("a".repeat(1000))?.length, 1000);
  assert.equal(parseArchiveReason("a".repeat(1001)), null);
});
