import assert from "node:assert/strict";
import { test } from "node:test";

import {
  getContactPreferenceChanges,
  resolveContactPreferences,
} from "../../app/lib/profile/contact-preferences";

test("without a recorded choice, reminders are on and invitations are off", () => {
  assert.deepEqual(resolveContactPreferences([]), { invitations: false, reminders: true });
});

test("the latest choice of each kind wins, whatever the row order", () => {
  assert.deepEqual(
    resolveContactPreferences([
      { created_at: "2026-12-29T10:00:00Z", enabled: false, kind: "reminders" },
      { created_at: "2026-12-28T10:00:00Z", enabled: true, kind: "reminders" },
      { created_at: "2026-12-28T11:00:00Z", enabled: true, kind: "invitations" },
    ]),
    { invitations: true, reminders: false },
  );
});

test("an unchecked box means off and unchanged choices record nothing", () => {
  const current = { invitations: false, reminders: true };
  const unchanged = new FormData();

  unchanged.set("reminders", "on");

  assert.deepEqual(getContactPreferenceChanges(current, unchanged), []);
  assert.deepEqual(getContactPreferenceChanges(current, new FormData()), [
    { enabled: false, kind: "reminders" },
  ]);
});
