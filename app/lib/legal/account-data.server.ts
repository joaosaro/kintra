import { AVATAR_BUCKET } from "~/lib/profile/profile-settings";
import { createSupabaseAdminClient } from "~/lib/supabase.server";

import type { User } from "@supabase/supabase-js";

type SupabaseAdminClient = ReturnType<typeof createSupabaseAdminClient>;

type ExportQuery = {
  name: string;
  table: string;
  select: string;
  column: string;
};

const exportQueries: readonly ExportQuery[] = [
  { name: "profile", table: "profiles", select: "*", column: "id" },
  { name: "role", table: "user_roles", select: "role, created_at, updated_at", column: "user_id" },
  {
    name: "contact_preferences",
    table: "contact_preference_events",
    select: "kind, enabled, notice_version, created_at",
    column: "user_id",
  },
  { name: "spaces_submitted", table: "spaces", select: "*", column: "submitter_id" },
  { name: "initiatives_submitted", table: "initiatives", select: "*", column: "submitter_id" },
  {
    name: "space_claims",
    table: "spaces_claims",
    select:
      "id, space_id, status, relationship, role_title, organization_email, verification_note, created_at, updated_at, reviewed_at",
    column: "claimant_user_id",
  },
  {
    name: "initiative_claims",
    table: "initiatives_claims",
    select:
      "id, initiative_id, status, relationship, role_title, organization_email, verification_note, created_at, updated_at, reviewed_at",
    column: "claimant_user_id",
  },
  {
    name: "space_representations",
    table: "spaces_representatives",
    select: "space_id, source, created_at",
    column: "user_id",
  },
  {
    name: "initiative_representations",
    table: "initiatives_representatives",
    select: "initiative_id, source, created_at",
    column: "user_id",
  },
  {
    name: "representative_changes_made",
    table: "organization_representative_events",
    select: "organization_id, event, created_at",
    column: "actor_user_id",
  },
  {
    name: "representative_changes_about_you",
    table: "organization_representative_events",
    select: "organization_id, event, created_at",
    column: "subject_user_id",
  },
  {
    name: "space_affiliations",
    table: "spaces_member_affiliations",
    select: "*",
    column: "user_id",
  },
  {
    name: "initiative_affiliations",
    table: "initiatives_member_affiliations",
    select: "*",
    column: "user_id",
  },
  { name: "saved_spaces", table: "spaces_saved", select: "*", column: "user_id" },
  { name: "saved_initiatives", table: "initiatives_saved", select: "*", column: "user_id" },
  { name: "ideas_created", table: "community_ideas", select: "*", column: "created_by" },
  { name: "idea_memberships", table: "community_idea_members", select: "*", column: "user_id" },
  { name: "idea_replies", table: "community_idea_replies", select: "*", column: "author_id" },
  { name: "idea_updates", table: "community_idea_updates", select: "*", column: "author_id" },
  { name: "idea_reports", table: "community_idea_reports", select: "*", column: "reporter_id" },
  { name: "team_requests", table: "team_join_requests", select: "*", column: "user_id" },
  {
    name: "legal_notices",
    table: "legal_notices",
    select:
      "id, kind, content_url, explanation, alleged_legal_ground, status, created_at, updated_at, decided_at",
    column: "reporter_user_id",
  },
  {
    name: "data_rights_requests",
    table: "data_rights_requests",
    select:
      "id, request_type, status, description, due_at, identity_method, identity_verified_at, decision_reason, response_summary, decided_at, created_at, updated_at",
    column: "requester_user_id",
  },
  {
    name: "media_rights_attestations",
    table: "media_rights_attestations",
    select: "*",
    column: "contributor_id",
  },
  {
    name: "moderation_decisions",
    table: "content_moderation_decisions",
    select:
      "id, content_type, content_id, outcome, factual_basis, policy_or_legal_ground, restriction_scope, restriction_duration, automation_used, redress_information, outcome_summary, created_at",
    column: "affected_user_id",
  },
];

export async function exportAccountData(
  user: User,
  admin: SupabaseAdminClient = createSupabaseAdminClient(),
) {
  const results = await Promise.all(
    exportQueries.map(async (query) => {
      const { data, error } = await admin
        .from(query.table)
        .select(query.select)
        .eq(query.column, user.id);

      if (error) {
        throw new Error(`Unable to export ${query.name}.`);
      }

      return [query.name, data ?? []] as const;
    }),
  );

  return {
    exported_at: new Date().toISOString(),
    account: {
      id: user.id,
      email: user.email ?? null,
      created_at: user.created_at,
      last_sign_in_at: user.last_sign_in_at ?? null,
      app_metadata: user.app_metadata,
      identities: user.identities ?? [],
      user_metadata: user.user_metadata,
    },
    records: Object.fromEntries(results),
  };
}

/**
 * Submitted entries whose logo goes with the account. An entry that someone else
 * still represents keeps its logo.
 */
async function listUnsharedSubmittedLogos(
  admin: SupabaseAdminClient,
  userId: string,
  kind: { column: string; representatives: string; table: "initiatives" | "spaces" },
) {
  const entries = await admin
    .from(kind.table)
    .select("id, logo_object_path")
    .eq("submitter_id", userId)
    .not("logo_object_path", "is", null);

  if (entries.error) {
    throw entries.error;
  }

  const rows = (entries.data ?? []) as Array<{ id: string; logo_object_path: string }>;

  if (rows.length === 0) {
    return [];
  }

  const others = await admin
    .from(kind.representatives)
    .select(`entry_id:${kind.column}`)
    .in(
      kind.column,
      rows.map((row) => row.id),
    )
    .neq("user_id", userId);

  if (others.error) {
    throw others.error;
  }

  const sharedIds = new Set(
    ((others.data ?? []) as unknown as Array<{ entry_id: string }>).map((row) => row.entry_id),
  );

  return rows.filter((row) => !sharedIds.has(row.id));
}

async function getDeletionMedia(admin: SupabaseAdminClient, userId: string) {
  const [spacePhotos, initiativePhotos, spaces, initiatives] = await Promise.all([
    admin.from("spaces_photos").select("object_path").eq("submitter_id", userId),
    admin.from("initiatives_photos").select("object_path").eq("submitter_id", userId),
    listUnsharedSubmittedLogos(admin, userId, {
      column: "space_id",
      representatives: "spaces_representatives",
      table: "spaces",
    }),
    listUnsharedSubmittedLogos(admin, userId, {
      column: "initiative_id",
      representatives: "initiatives_representatives",
      table: "initiatives",
    }),
  ]);

  for (const result of [spacePhotos, initiativePhotos]) {
    if (result.error) {
      throw result.error;
    }
  }

  return {
    initiativeIdsWithLogo: initiatives.map((row) => row.id),
    paths: Array.from(
      new Set(
        [
          ...(spacePhotos.data ?? []).map((row) => row.object_path),
          ...(initiativePhotos.data ?? []).map((row) => row.object_path),
          ...spaces.map((row) => row.logo_object_path),
          ...initiatives.map((row) => row.logo_object_path),
        ].filter((path): path is string => Boolean(path)),
      ),
    ),
    spaceIdsWithLogo: spaces.map((row) => row.id),
  };
}

async function removeAvatarMedia(admin: SupabaseAdminClient, userId: string) {
  const storage = admin.storage.from(AVATAR_BUCKET);
  const { data, error } = await storage.list(userId, { limit: 1000 });

  if (error) {
    throw new Error("Unable to list account avatars.");
  }

  const paths = (data ?? []).map((object) => `${userId}/${object.name}`);

  if (paths.length > 0) {
    const { error: removeError } = await storage.remove(paths);

    if (removeError) {
      throw new Error("Unable to remove account avatars.");
    }
  }
}

export async function deleteMemberAccount(
  userId: string,
  accessToken: string,
  admin: SupabaseAdminClient = createSupabaseAdminClient(),
) {
  const [roleResult, auditResult, moderationResult] = await Promise.all([
    admin.from("user_roles").select("role").eq("user_id", userId).single(),
    admin
      .from("role_change_audit")
      .select("id", { count: "exact", head: true })
      .eq("changed_by_user_id", userId),
    admin
      .from("content_moderation_decisions")
      .select("id", { count: "exact", head: true })
      .eq("reviewer_id", userId),
  ]);

  if (roleResult.error || auditResult.error || moderationResult.error) {
    throw new Error("Unable to verify account deletion eligibility.");
  }

  if (
    roleResult.data.role !== "member" ||
    (auditResult.count ?? 0) > 0 ||
    (moderationResult.count ?? 0) > 0
  ) {
    throw new Error("assisted_deletion_required");
  }

  const media = await getDeletionMedia(admin, userId);

  const clearedLogo = {
    logo_byte_size: null,
    logo_mime_type: null,
    logo_object_path: null,
    logo_original_name: null,
  };
  const [spacesResult, initiativesResult] = await Promise.all([
    admin.from("spaces").update(clearedLogo).in("id", media.spaceIdsWithLogo),
    admin.from("initiatives").update(clearedLogo).in("id", media.initiativeIdsWithLogo),
  ]);

  if (spacesResult.error || initiativesResult.error) {
    throw new Error("Unable to anonymize contributed media.");
  }

  if (media.paths.length > 0) {
    const { error } = await admin.storage.from("submission-photos").remove(media.paths);

    if (error) {
      throw new Error("Unable to remove account media.");
    }
  }

  await removeAvatarMedia(admin, userId);

  const { error: signOutError } = await admin.auth.admin.signOut(accessToken, "global");

  if (signOutError) {
    throw signOutError;
  }

  const { error: deleteError } = await admin.auth.admin.deleteUser(userId);

  if (deleteError) {
    throw deleteError;
  }
}
