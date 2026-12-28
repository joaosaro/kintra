import assert from "node:assert/strict";
import { test } from "node:test";

import { getLoginHeading, parseLoginContext } from "../../app/lib/auth/login-context";

test("login context accepts known values only", () => {
  assert.equal(parseLoginContext("submit-community"), "submit-community");
  assert.equal(parseLoginContext("Submit-Community"), null);
  assert.equal(parseLoginContext("<script>"), null);
  assert.equal(parseLoginContext(""), null);
  assert.equal(parseLoginContext(null), null);
});

test("login context accepts the prompt contexts", () => {
  assert.equal(parseLoginContext("connections"), "connections");
  assert.equal(parseLoginContext("join-prompt"), "join-prompt");
  assert.equal(parseLoginContext("join_prompt"), null);
});

test("each login context has its heading and unknown values use the default", () => {
  const fallback = { eyebrow: "Your local network", title: "Sign in to Kintrae" };

  assert.deepEqual(getLoginHeading(null), fallback);
  assert.deepEqual(getLoginHeading(parseLoginContext("<script>")), fallback);
  assert.deepEqual(getLoginHeading("submit-community"), {
    eyebrow: "Add a community",
    title: "Sign in to add a community",
  });
  assert.deepEqual(getLoginHeading("connections"), {
    eyebrow: "People connected here",
    title: "Sign in to see who is connected",
  });
  assert.deepEqual(getLoginHeading("join-prompt"), {
    eyebrow: "Your local network",
    title: "Sign in or create your account",
  });
});
