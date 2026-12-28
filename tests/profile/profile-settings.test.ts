import assert from "node:assert/strict";
import { test } from "node:test";

import {
  MAX_AVATAR_BYTES,
  getOwnedAvatarObjectPath,
  normalizeDisplayName,
  parseProfileSettingsIntent,
  validateAvatarFile,
} from "../../app/lib/profile/profile-settings";

const supabaseUrl = "https://project.supabase.co";
const publicPrefix = `${supabaseUrl}/storage/v1/object/public/avatars`;

test("display names are trimmed, collapsed, and bounded", () => {
  assert.deepEqual(normalizeDisplayName("  Ana   Silva "), { error: null, value: "Ana Silva" });
  assert.deepEqual(normalizeDisplayName("   "), { error: "nameRequired", value: null });
  assert.deepEqual(normalizeDisplayName(null), { error: "nameRequired", value: null });
  assert.deepEqual(normalizeDisplayName("a".repeat(81)), { error: "nameTooLong", value: null });
});

test("avatar files must be small supported images", () => {
  assert.equal(validateAvatarFile({ size: 1000, type: "image/png" }), null);
  assert.equal(validateAvatarFile({ size: 1000, type: "image/gif" }), "avatarType");
  assert.equal(
    validateAvatarFile({ size: MAX_AVATAR_BYTES + 1, type: "image/jpeg" }),
    "avatarTooLarge",
  );
});

test("profile settings intents accept known values only", () => {
  assert.equal(parseProfileSettingsIntent("useAccount"), "useAccount");
  assert.equal(parseProfileSettingsIntent("contactPreferences"), "contactPreferences");
  assert.equal(parseProfileSettingsIntent("removePhoto"), null);
  assert.equal(parseProfileSettingsIntent(null), null);
});

test("only the user's own uploaded avatars are treated as removable", () => {
  assert.equal(
    getOwnedAvatarObjectPath(`${publicPrefix}/user-1/a.webp`, supabaseUrl, "user-1"),
    "user-1/a.webp",
  );
  assert.equal(
    getOwnedAvatarObjectPath(`${publicPrefix}/user-1/a.webp?v=1`, `${supabaseUrl}/`, "user-1"),
    "user-1/a.webp",
  );
  assert.equal(
    getOwnedAvatarObjectPath(`${publicPrefix}/user-2/a.webp`, supabaseUrl, "user-1"),
    null,
  );
  assert.equal(
    getOwnedAvatarObjectPath(`${publicPrefix}/user-1/../user-2/a.webp`, supabaseUrl, "user-1"),
    null,
  );
  assert.equal(
    getOwnedAvatarObjectPath("https://lh3.googleusercontent.com/a/photo", supabaseUrl, "user-1"),
    null,
  );
  assert.equal(getOwnedAvatarObjectPath(null, supabaseUrl, "user-1"), null);
});
