import assert from "node:assert/strict";
import { test } from "node:test";

import { addViewedProfile, shouldShowJoinPrompt } from "../../app/lib/auth/join-prompt";

const visitor = { dismissed: false, isAuthenticated: false };

test("the prompt opens at the third different profile", () => {
  assert.equal(shouldShowJoinPrompt({ ...visitor, viewedProfileCount: 2 }), false);
  assert.equal(shouldShowJoinPrompt({ ...visitor, viewedProfileCount: 3 }), true);
  assert.equal(shouldShowJoinPrompt({ ...visitor, viewedProfileCount: 7 }), true);
});

test("the prompt never opens once dismissed or for signed-in people", () => {
  assert.equal(shouldShowJoinPrompt({ ...visitor, dismissed: true, viewedProfileCount: 9 }), false);
  assert.equal(
    shouldShowJoinPrompt({ ...visitor, isAuthenticated: true, viewedProfileCount: 9 }),
    false,
  );
});

test("reopening a profile does not count twice", () => {
  const once = addViewedProfile([], "casa-do-bairro");

  assert.deepEqual(addViewedProfile(once, "casa-do-bairro"), ["casa-do-bairro"]);
  assert.deepEqual(addViewedProfile(once, "horta-comunitaria"), [
    "casa-do-bairro",
    "horta-comunitaria",
  ]);
});
