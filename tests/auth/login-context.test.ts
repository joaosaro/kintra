import assert from "node:assert/strict";
import { test } from "node:test";

import { parseLoginContext } from "../../app/lib/auth/login-context";

test("login context accepts known values only", () => {
  assert.equal(parseLoginContext("submit-community"), "submit-community");
  assert.equal(parseLoginContext("Submit-Community"), null);
  assert.equal(parseLoginContext("<script>"), null);
  assert.equal(parseLoginContext(""), null);
  assert.equal(parseLoginContext(null), null);
});
