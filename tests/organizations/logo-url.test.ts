import assert from "node:assert/strict";
import test from "node:test";

import { getLogoKey, getPublicLogoUrl } from "../../app/lib/organizations/logo-url";

const entryId = "0b6f6f86-5a8a-4d0b-9e7c-3f1b1b2f9a10";
const objectPath = "user-123/0b6f6f86/logo/7d1e0a2e-1c3b-4f6a-8e9d-2a4b6c8d0e1f.webp";

test("logo keys are stable, short, and change with the stored object", () => {
  assert.equal(getLogoKey(objectPath), getLogoKey(objectPath));
  assert.match(getLogoKey(objectPath), /^[0-9a-f]{16}$/);
  assert.notEqual(getLogoKey(objectPath), getLogoKey(objectPath.replace("7d1e", "8d1e")));
});

test("public logo URLs never expose the storage path", () => {
  const url = getPublicLogoUrl(entryId, objectPath);

  assert.equal(url, `/api/logos/${entryId}?k=${getLogoKey(objectPath)}`);
  assert.equal(url.includes("user-123"), false);
  assert.equal(url.includes("logo/"), false);
});
