import assert from "node:assert/strict";
import test from "node:test";

import {
  ownerAssignmentErrorFromMessage,
  parseOwnerAssignment,
} from "../../app/lib/ownership/owner-assignment";

function ownerForm(fields: Record<string, string>) {
  const formData = new FormData();

  for (const [name, value] of Object.entries(fields)) {
    formData.set(name, value);
  }

  return formData;
}

test("assigning an owner needs an account email and a reason", () => {
  assert.deepEqual(
    parseOwnerAssignment(ownerForm({ organizationId: "org", ownerReason: "Call" })),
    {
      error: "email_required",
      organizationId: "org",
    },
  );
  assert.deepEqual(
    parseOwnerAssignment(ownerForm({ organizationId: "org", ownerEmail: "a@example.com" })),
    { error: "reason_required", organizationId: "org" },
  );
  assert.deepEqual(
    parseOwnerAssignment(
      ownerForm({ organizationId: "org", ownerEmail: " a@example.com ", ownerReason: " Call " }),
    ),
    { email: "a@example.com", organizationId: "org", reason: "Call" },
  );
});

test("maps database refusals to form errors", () => {
  assert.equal(ownerAssignmentErrorFromMessage("No account uses that email"), "account_not_found");
  assert.equal(
    ownerAssignmentErrorFromMessage("Organization already has an owner"),
    "already_owned",
  );
  assert.equal(ownerAssignmentErrorFromMessage("Insufficient permissions"), "failed");
});
