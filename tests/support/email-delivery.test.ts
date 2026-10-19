import assert from "node:assert/strict";
import { test } from "node:test";

import { isEmailDeliveryDisabled } from "../../app/lib/email/email-delivery";

test("email delivery is disabled only by an explicit disabled value", () => {
  assert.equal(isEmailDeliveryDisabled("disabled"), true);
  assert.equal(isEmailDeliveryDisabled(" Disabled "), true);
  assert.equal(isEmailDeliveryDisabled(undefined), false);
  assert.equal(isEmailDeliveryDisabled(""), false);
  assert.equal(isEmailDeliveryDisabled("enabled"), false);
});
