import assert from "node:assert/strict";
import test from "node:test";

import { validateOrganizationType } from "./organization-type-validation.ts";

test("requires an organization type", () => {
  assert.equal(validateOrganizationType(null), "Choose an entity type.");
});

test("accepts space and initiative organization types", () => {
  assert.equal(validateOrganizationType("space"), undefined);
  assert.equal(validateOrganizationType("initiative"), undefined);
});
