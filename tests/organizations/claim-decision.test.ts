import assert from "node:assert/strict";
import test from "node:test";

import { parseClaimDecision } from "../../app/lib/ownership/claim-decision";

function claimForm(decision: string, replaceUserIds: string[] = []) {
  const formData = new FormData();
  formData.set("decision", decision);

  for (const userId of replaceUserIds) {
    formData.append("replaceUserId", userId);
  }

  return formData;
}

test("adding a representative ignores ticked representatives", () => {
  assert.deepEqual(parseClaimDecision(claimForm("approved", ["first"])), {
    decision: "approved",
    replaceUserIds: [],
  });
});

test("replacing removes only the ticked representatives", () => {
  assert.deepEqual(parseClaimDecision(claimForm("approved_replace", ["first", "second"])), {
    decision: "approved",
    replaceUserIds: ["first", "second"],
  });
});

test("replacing needs at least one ticked representative", () => {
  assert.deepEqual(parseClaimDecision(claimForm("approved_replace")), {
    error: "replace_selection",
  });
});

test("other decisions remove nobody and unknown ones are ignored", () => {
  assert.deepEqual(parseClaimDecision(claimForm("rejected", ["first"])), {
    decision: "rejected",
    replaceUserIds: [],
  });
  assert.equal(parseClaimDecision(claimForm("delete")), null);
});
