import assert from "node:assert/strict";
import test from "node:test";

import { mapOrganizationDetail } from "../../app/lib/organizations/organizations";

for (const entryType of ["space", "initiative"]) {
  test(`preserves verified ownership on a public ${entryType} without an owner account ID`, () => {
    const organization = mapOrganizationDetail({
      id: "test-entry",
      slug: "test-entry",
      name: "Test entry",
      entry_type: entryType,
      has_verified_owner: true,
    });

    assert.equal(organization.organizationType, entryType);
    assert.equal(organization.hasVerifiedOwner, true);
    assert.equal("ownerUserId" in organization, false);
  });
}

test("does not infer verified ownership from a private account ID or a missing public flag", () => {
  for (const publicFlag of [false, null, undefined]) {
    const organization = mapOrganizationDetail({
      id: "test-entry",
      slug: "test-entry",
      entry_type: "space",
      has_verified_owner: publicFlag,
      owner_user_id: "private-owner-id",
    });

    assert.equal(organization.hasVerifiedOwner, false);
    assert.equal("ownerUserId" in organization, false);
    assert.equal("owner_user_id" in organization, false);
    assert.equal(JSON.stringify(organization).includes("private-owner-id"), false);
  }
});
