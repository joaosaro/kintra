import assert from "node:assert/strict";
import { test } from "node:test";

import { deleteMemberAccount, exportAccountData } from "../../app/lib/legal/account-data.server";

import type { User } from "@supabase/supabase-js";

type QueryLog = {
  column?: string;
  operation: string;
  table: string;
  value?: unknown;
};

function queryResult(data: unknown[] = [], count: number | null = null) {
  return {
    count,
    data,
    error: null,
  };
}

function makeQueryBuilder(table: string, log: QueryLog[], fixtures: Record<string, unknown[]>) {
  let selectedColumn = "id";
  const builder = {
    eq(column: string, value: unknown) {
      log.push({ column, operation: "eq", table, value });

      if (table === "user_roles") {
        return {
          data: { role: fixtures.userRole ?? "member" },
          error: null,
        };
      }

      return queryResult(fixtures[table] ?? []);
    },
    select(_select: string, options?: { count?: "exact"; head?: boolean }) {
      log.push({ operation: "select", table });

      if (options?.head) {
        return {
          eq(column: string, value: unknown) {
            log.push({ column, operation: "eq", table, value });

            return queryResult([], Number(fixtures[`${table}:count`] ?? 0));
          },
        };
      }

      return {
        eq(column: string, value: unknown) {
          selectedColumn = column;
          log.push({ column, operation: "eq", table, value });

          if (table === "user_roles") {
            return {
              single() {
                return {
                  data: { role: fixtures.userRole ?? "member" },
                  error: null,
                };
              },
            };
          }

          // Submitted-logo reads filter further with not().
          return {
            ...queryResult(fixtures[table] ?? []),
            not() {
              const rows = (fixtures[table] ?? []) as Array<{ logo_object_path: string | null }>;

              return queryResult(rows.filter((row) => row.logo_object_path));
            },
          };
        },
        // Other representatives of the submitted entries.
        in() {
          return {
            neq(column: string, value: unknown) {
              log.push({ column, operation: "neq", table, value });

              return queryResult(fixtures[table] ?? []);
            },
          };
        },
      };
    },
    update(value: unknown) {
      log.push({ operation: "update", table, value });

      return {
        in(column: string, value: unknown) {
          log.push({ column, operation: "in", table, value });

          return { data: null, error: null };
        },
      };
    },
  };

  return Object.assign(builder, { selectedColumn });
}

function makeAdmin(fixtures: Record<string, unknown[]> = {}, avatarNames: string[] = []) {
  const log: QueryLog[] = [];
  const removedAvatarPaths: string[][] = [];
  const removedStoragePaths: string[][] = [];
  const authCalls: Array<{ action: string; token?: string; userId?: string }> = [];

  return {
    admin: {
      auth: {
        admin: {
          deleteUser(userId: string) {
            authCalls.push({ action: "deleteUser", userId });

            return { data: null, error: null };
          },
          signOut(token: string) {
            authCalls.push({ action: "signOut", token });

            return { data: null, error: null };
          },
        },
      },
      from(table: string) {
        return makeQueryBuilder(table, log, fixtures);
      },
      storage: {
        from(bucket: string) {
          if (bucket === "avatars") {
            return {
              list(prefix: string) {
                assert.equal(prefix, "user-1");

                return { data: avatarNames.map((name) => ({ name })), error: null };
              },
              remove(paths: string[]) {
                removedAvatarPaths.push(paths);

                return { data: [], error: null };
              },
            };
          }

          assert.equal(bucket, "submission-photos");

          return {
            remove(paths: string[]) {
              removedStoragePaths.push(paths);

              return { data: [], error: null };
            },
          };
        },
      },
    },
    authCalls,
    log,
    removedAvatarPaths,
    removedStoragePaths,
  };
}

const user = {
  app_metadata: {},
  created_at: "2026-01-01T00:00:00Z",
  email: "member@example.com",
  id: "user-1",
  identities: [],
  last_sign_in_at: "2026-09-23T00:00:00Z",
  user_metadata: { name: "Member" },
} as unknown as User;

test("account export returns portable account and linked-record sections", async () => {
  const { admin, log } = makeAdmin({
    profiles: [{ id: "user-1", locale: "en" }],
    spaces_saved: [{ user_id: "user-1", space_id: "space-1" }],
  });

  const exported = await exportAccountData(user, admin as never);

  assert.equal(exported.account.id, "user-1");
  assert.equal(exported.records.profile.length, 1);
  assert.equal(exported.records.saved_spaces.length, 1);
  assert.ok("data_rights_requests" in exported.records);
  assert.ok("media_rights_attestations" in exported.records);
  assert.ok("contact_preferences" in exported.records);
  assert.ok(
    log.some((entry) => entry.table === "contact_preference_events" && entry.column === "user_id"),
  );
  assert.ok(log.some((entry) => entry.table === "profiles" && entry.column === "id"));
});

test("member account deletion removes media, clears submitted logos, revokes sessions, and deletes auth user", async () => {
  const { admin, authCalls, removedAvatarPaths, removedStoragePaths } = makeAdmin(
    {
      initiatives: [{ id: "init-1", logo_object_path: "user-1/init/logo.webp" }],
      initiatives_photos: [{ object_path: "user-1/init/photo.webp" }],
      spaces: [{ id: "space-1", logo_object_path: null }],
      spaces_photos: [{ object_path: "user-1/space/photo.webp" }],
    },
    ["avatar.webp"],
  );

  await deleteMemberAccount("user-1", "access-token", admin as never);

  assert.deepEqual(removedStoragePaths, [
    ["user-1/space/photo.webp", "user-1/init/photo.webp", "user-1/init/logo.webp"],
  ]);
  assert.deepEqual(removedAvatarPaths, [["user-1/avatar.webp"]]);
  assert.deepEqual(authCalls, [
    { action: "signOut", token: "access-token" },
    { action: "deleteUser", userId: "user-1" },
  ]);
});

test("member account deletion keeps logos of entries someone else represents", async () => {
  const { admin, log, removedStoragePaths } = makeAdmin({
    spaces: [
      { id: "shared", logo_object_path: "user-1/shared/logo.webp" },
      { id: "sole", logo_object_path: "user-1/sole/logo.webp" },
    ],
    spaces_representatives: [{ entry_id: "shared" }],
  });

  await deleteMemberAccount("user-1", "access-token", admin as never);

  assert.deepEqual(removedStoragePaths, [["user-1/sole/logo.webp"]]);
  assert.deepEqual(
    log.find((entry) => entry.operation === "in" && entry.table === "spaces")?.value,
    ["sole"],
  );
});

test("privileged or audited accounts require assisted deletion review", async () => {
  const { admin } = makeAdmin({ userRole: "curator" as never });

  await assert.rejects(
    () => deleteMemberAccount("user-1", "access-token", admin as never),
    /assisted_deletion_required/,
  );
});
