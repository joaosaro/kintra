import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { URL } from "node:url";

const publicBoundaryMigrationPath = new URL(
  "../../supabase/migrations/20260909193920_secure_public_directory_boundary.sql",
  import.meta.url,
);
const privateAffiliationsMigrationPath = new URL(
  "../../supabase/migrations/20260909193921_default_sensitive_memberships_private.sql",
  import.meta.url,
);
const restoredPublicDatasetMigrationPath = new URL(
  "../../supabase/migrations/20260909205703_restore_public_directory_dataset.sql",
  import.meta.url,
);

function normalizeSql(sql) {
  return sql.replace(/\s+/g, " ").trim();
}

function extractPublicDirectoryView(sql) {
  const match = sql.match(
    /(create(?: or replace)? view public\.public_directory_entries[\s\S]+?where status = 'approved';)/i,
  );

  assert.ok(match, "public_directory_entries view definition should be present");
  return match[1];
}

test("public directory migration exposes non-personal approved directory data", async () => {
  const sql = await readFile(restoredPublicDatasetMigrationPath, "utf8");
  const normalizedSql = normalizeSql(sql);
  const publicViewSql = extractPublicDirectoryView(sql);

  assert.match(normalizedSql, /create(?: or replace)? view public\.public_directory_entries/i);
  assert.match(
    normalizedSql,
    /grant select on table public\.public_directory_entries to anon, authenticated/i,
  );

  for (const publicField of [
    "address",
    "postal_code",
    "latitude",
    "longitude",
    "logo_object_path",
    "logo_original_name",
    "logo_mime_type",
    "logo_byte_size",
    "source_url",
  ]) {
    assert.match(
      publicViewSql,
      new RegExp(`\\b${publicField}\\b`, "i"),
      `${publicField} should be projected by public_directory_entries`,
    );
  }

  for (const sensitiveField of [
    "owner_user_id",
    "submitter_id",
    "submitter_relationship",
    "supporting_note",
  ]) {
    assert.doesNotMatch(
      publicViewSql,
      new RegExp(`\\b${sensitiveField}\\b`, "i"),
      `${sensitiveField} should not be projected by public_directory_entries`,
    );
  }
});

test("initial public directory migration keeps raw table access behind the projection", async () => {
  const sql = await readFile(publicBoundaryMigrationPath, "utf8");
  const normalizedSql = normalizeSql(sql);

  assert.match(
    normalizedSql,
    /revoke all on table public\.directory_entries from anon, authenticated/i,
  );

  for (const tableName of ["spaces", "initiatives", "umbrella_organizations"]) {
    assert.match(
      normalizedSql,
      new RegExp(`revoke all on table public\\.${tableName} from anon`, "i"),
      `${tableName} should not remain directly readable by anon`,
    );
  }

  assert.match(
    normalizedSql,
    /grant select on table public\.public_directory_entries to anon, authenticated/i,
  );
});

test("public directory migration removes broad approved-row RLS policies", async () => {
  const sql = await readFile(publicBoundaryMigrationPath, "utf8");
  const normalizedSql = normalizeSql(sql);

  assert.match(normalizedSql, /drop policy if exists "spaces_select_approved_or_own"/i);
  assert.match(normalizedSql, /drop policy if exists "initiatives_select_approved_or_own"/i);
  assert.match(normalizedSql, /create policy "spaces_select_scoped"/i);
  assert.match(normalizedSql, /create policy "initiatives_select_scoped"/i);
  assert.match(normalizedSql, /create policy "umbrella_organizations_select_curator"/i);
});

test("affiliation migration makes member relationships private-only", async () => {
  const sql = await readFile(privateAffiliationsMigrationPath, "utf8");
  const normalizedSql = normalizeSql(sql);

  for (const tableName of [
    "spaces_member_affiliations",
    "initiatives_member_affiliations",
    "community_idea_members",
  ]) {
    assert.match(
      normalizedSql,
      new RegExp(
        `alter table public\\.${tableName} alter column visibility set default 'private'`,
        "i",
      ),
      `${tableName} should default visibility to private`,
    );
    assert.match(
      normalizedSql,
      new RegExp(
        `update public\\.${tableName} set visibility = 'private' where visibility <> 'private'`,
        "i",
      ),
      `${tableName} existing non-private rows should migrate to private`,
    );
  }

  assert.match(
    normalizedSql,
    /add constraint community_idea_members_visibility_check check \(visibility = 'private'\)/i,
  );
});

test("affiliation migration removes public, owner, and profile side-channel policies", async () => {
  const sql = await readFile(privateAffiliationsMigrationPath, "utf8");
  const normalizedSql = normalizeSql(sql);

  for (const policyName of [
    "spaces_member_affiliations_select_public_org_page",
    "spaces_member_affiliations_select_owner",
    "initiatives_member_affiliations_select_public_org_page",
    "initiatives_member_affiliations_select_owner",
    "profiles_select_visible_member_affiliations",
    "profiles_select_privileged_member_affiliations",
    "community_idea_members_select_visible",
    "community_idea_members_select_owner",
  ]) {
    assert.match(
      normalizedSql,
      new RegExp(`drop policy if exists "${policyName}"`, "i"),
      `${policyName} should be dropped`,
    );
  }

  assert.match(
    normalizedSql,
    /with check \(user_id = \(select auth\.uid\(\)\) and visibility = 'private'\)/i,
  );
  assert.match(normalizedSql, /revoke select on table public\.community_idea_members from anon/i);
});
