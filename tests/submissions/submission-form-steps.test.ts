import assert from "node:assert/strict";
import { test } from "node:test";

import {
  firstStepWithError,
  minutesLeft,
} from "../../app/features/submissions/components/submission-form-steps";

test("first step with error picks the earliest step that has a field error", () => {
  assert.equal(firstStepWithError({}), null);
  assert.equal(firstStepWithError({ form: "Something went wrong." }), null);
  assert.equal(firstStepWithError({ contactEmail: "Invalid email." }), 4);
  assert.equal(firstStepWithError({ contactEmail: "Invalid email.", name: "Required." }), 2);
  assert.equal(firstStepWithError({ mediaRights: "Required.", organizationType: "Required." }), 1);
  assert.equal(firstStepWithError({ latitude: "Out of range." }), 3);
  assert.equal(firstStepWithError({ name: "" }), null);
});

test("minutes left counts the current step and every step after it", () => {
  assert.equal(minutesLeft(0), 8);
  assert.equal(minutesLeft(1), 7);
  assert.equal(minutesLeft(5), 1);
});
