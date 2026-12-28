import assert from "node:assert/strict";
import { test } from "node:test";

import { loadContactPreferences } from "../../app/lib/profile/contact-preferences.server";
import { runProfileSettingsAction } from "../../app/lib/profile/profile-settings.server";

import type { User } from "@supabase/supabase-js";

const user = { email: "member@example.com", id: "user-1" } as User;

function makeSupabase({
  events = [] as unknown[],
  eventsError = null as Error | null,
  represented = [] as string[],
} = {}) {
  const inserted: unknown[] = [];
  const client = {
    from(table: string) {
      return {
        insert(rows: unknown[]) {
          inserted.push(...rows);

          return Promise.resolve({ error: null });
        },
        select() {
          return {
            eq() {
              if (table === "contact_preference_events") {
                return Promise.resolve({ data: eventsError ? null : events, error: eventsError });
              }

              const data =
                table === "spaces_representatives"
                  ? represented.map((space_id) => ({ space_id }))
                  : [];

              return Promise.resolve({ data, error: null });
            },
          };
        },
      };
    },
  };

  return { client: client as never, inserted };
}

function preferencesForm(fields: Record<string, string> = {}) {
  const form = new FormData();

  form.set("intent", "contactPreferences");

  for (const [name, value] of Object.entries(fields)) {
    form.set(name, value);
  }

  return form;
}

test("members who represent no community get no preferences and cannot save any", async () => {
  const { client, inserted } = makeSupabase();

  assert.equal(await loadContactPreferences(client, user.id), null);
  assert.deepEqual(await runProfileSettingsAction(client, user, preferencesForm()), {
    error: "saveFailed",
    ok: false,
  });
  assert.deepEqual(inserted, []);
});

test("saving records only the changed choices with the notice version", async () => {
  const { client, inserted } = makeSupabase({ represented: ["space-1"] });
  const result = await runProfileSettingsAction(
    client,
    user,
    preferencesForm({ invitations: "on", reminders: "on" }),
  );

  assert.deepEqual(result, { ok: true, saved: "contactPreferences" });
  assert.deepEqual(inserted, [
    { enabled: true, kind: "invitations", notice_version: "2026-12-28", user_id: "user-1" },
  ]);
});

test("a failed read is an error, never the defaults", async () => {
  const { client, inserted } = makeSupabase({
    eventsError: new Error("unavailable"),
    represented: ["space-1"],
  });

  await assert.rejects(loadContactPreferences(client, user.id));
  assert.deepEqual(await runProfileSettingsAction(client, user, preferencesForm()), {
    error: "saveFailed",
    ok: false,
  });
  assert.deepEqual(inserted, []);
});
