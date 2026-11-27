import { howToJoinFromSupportOptions } from "~/lib/organizations/how-to-join";
import { getProfileCompletion } from "~/lib/organizations/profile-completion";
import { listSubmissionPhotosByOrganization } from "~/lib/submissions/media.server";
import { createSupabaseAdminClient } from "~/lib/supabase.server";

import type { ManagedOrganization, OrganizationClaim } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

type Row = Record<string, unknown>;
type ClaimantAuthMetadata = {
  full_name?: string;
  name?: string;
};
type ClaimantAuthRecord = {
  email?: string | null;
  user_metadata?: unknown;
};
type SupabaseQueryError = {
  code?: string;
  details?: string;
  hint?: string;
  message?: string;
};

export type OrganizationClaimSubmissionFailure =
  | "duplicate"
  | "not_claimable"
  | "unavailable"
  | "unknown";

type PendingReviewClaimRow = {
  claimant_email: string | null;
  claimant_name: string | null;
  claimant_user_id: string | null;
  created_at: string;
  id: string;
  organization_email: string;
  organization_id: string;
  organization_name: string;
  organization_slug: string;
  relationship: string;
  review_note: string | null;
  role_title: string | null;
  status: OrganizationClaim["status"];
  verification_note: string;
};

export class OrganizationClaimSubmissionError extends Error {
  reason: OrganizationClaimSubmissionFailure;

  constructor(reason: OrganizationClaimSubmissionFailure, cause?: unknown) {
    super("Unable to submit organization claim.");
    this.name = "OrganizationClaimSubmissionError";
    this.reason = reason;
    this.cause = cause;
  }
}

function isMissingOwnershipSchemaError(error: SupabaseQueryError | null) {
  if (!error) {
    return false;
  }

  const message = `${error.code ?? ""} ${error.message ?? ""} ${error.details ?? ""} ${
    error.hint ?? ""
  }`.toLowerCase();

  return (
    error.code === "42P01" ||
    error.code === "42703" ||
    error.code === "PGRST204" ||
    error.code === "PGRST205" ||
    error.code === "PGRST202" ||
    message.includes("spaces_claims") ||
    message.includes("_representatives") ||
    message.includes("initiatives_claims") ||
    message.includes("owner_user_id")
  );
}

function getClaimSubmissionFailure(error: SupabaseQueryError): OrganizationClaimSubmissionFailure {
  const message = `${error.code ?? ""} ${error.message ?? ""} ${error.details ?? ""} ${
    error.hint ?? ""
  }`.toLowerCase();

  if (error.code === "23505" || message.includes("duplicate key")) {
    return "duplicate";
  }

  if (isMissingOwnershipSchemaError(error)) {
    return "unavailable";
  }

  if (
    error.code === "42501" ||
    message.includes("row-level security") ||
    message.includes("permission denied")
  ) {
    return "not_claimable";
  }

  return "unknown";
}

function mapClaim(row: Row, organization: Row | null): OrganizationClaim {
  return {
    claimantName: row.claimant_name ? String(row.claimant_name) : undefined,
    claimantEmail: row.claimant_email ? String(row.claimant_email) : undefined,
    claimantUserId: row.claimant_user_id ? String(row.claimant_user_id) : undefined,
    createdAt: String(row.created_at),
    id: String(row.id),
    organizationEmail: String(row.organization_email),
    organizationId: String(row.entry_id),
    organizationName: String(organization?.name ?? ""),
    organizationSlug: String(organization?.slug ?? ""),
    relationship: String(row.relationship),
    reviewNote: row.review_note ? String(row.review_note) : null,
    roleTitle: row.role_title ? String(row.role_title) : null,
    status: row.status as OrganizationClaim["status"],
    verificationNote: String(row.verification_note),
  };
}

async function attachClaimOrganizations(
  supabase: SupabaseClient,
  claims: Row[],
  // Claimants cannot read directory_entries for organizations they do not own, so their own
  // claims are named from the public view.
  table: "directory_entries" | "public_directory_entries" = "directory_entries",
) {
  const ids = [...new Set(claims.map((claim) => String(claim.entry_id)))];

  if (ids.length === 0) {
    return [];
  }

  const { data, error } = await supabase.from(table).select("id, name, slug").in("id", ids);

  if (error) {
    throw new Error("Unable to load organization claims.");
  }

  const organizationsById = new Map(
    ((data ?? []) as Row[]).map((row) => [String(row.id), row] as const),
  );

  return claims.map((claim) =>
    mapClaim(claim, organizationsById.get(String(claim.entry_id)) ?? null),
  );
}

function getClaimantNameFromAuth(authClaimant: ClaimantAuthRecord | null | undefined) {
  const authMetadata =
    authClaimant && typeof authClaimant.user_metadata === "object" && authClaimant.user_metadata
      ? (authClaimant.user_metadata as ClaimantAuthMetadata)
      : null;

  if (authMetadata?.full_name && authMetadata.full_name.trim()) {
    return authMetadata.full_name.trim();
  }

  if (authMetadata?.name && authMetadata.name.trim()) {
    return authMetadata.name.trim();
  }

  return null;
}

async function attachClaimants(
  supabase: SupabaseClient,
  claims: Row[],
  options?: { includeAuthIdentity?: boolean },
) {
  const ids = [
    ...new Set(
      claims
        .map((claim) => (claim.claimant_user_id ? String(claim.claimant_user_id) : null))
        .filter((id): id is string => Boolean(id)),
    ),
  ];

  if (ids.length === 0) {
    return claims;
  }

  const { data, error } = await supabase.from("profiles").select("id, display_name").in("id", ids);

  if (error) {
    throw new Error("Unable to load ownership claims.");
  }

  const claimantsById = new Map(
    ((data ?? []) as Row[]).map((row) => [String(row.id), row] as const),
  );
  const claimsWithProfileNames = claims.map((claim) => {
    const claimantId = claim.claimant_user_id ? String(claim.claimant_user_id) : null;

    if (!claimantId) {
      return claim;
    }

    const claimant = claimantsById.get(claimantId);
    const profileName =
      claimant?.display_name && String(claimant.display_name).trim()
        ? String(claimant.display_name).trim()
        : null;

    return profileName ? { ...claim, claimant_name: profileName } : claim;
  });

  if (!options?.includeAuthIdentity) {
    return claimsWithProfileNames;
  }

  let claimantAuthById = new Map<string, ClaimantAuthRecord>();

  try {
    const admin = createSupabaseAdminClient();
    const claimantAuthEntries = await Promise.all(
      ids.map(async (id) => {
        const { data: authUserData, error: authUserError } = await admin.auth.admin.getUserById(id);

        if (authUserError) {
          throw authUserError;
        }

        return [id, authUserData.user] as const;
      }),
    );

    claimantAuthById = new Map(claimantAuthEntries);
  } catch (error) {
    console.warn("Unable to load claimant auth details; falling back to profile data.", error);

    return claimsWithProfileNames;
  }

  return claimsWithProfileNames.map((claim) => {
    const claimantId = claim.claimant_user_id ? String(claim.claimant_user_id) : null;

    if (!claimantId) {
      return claim;
    }

    const authClaimant = claimantAuthById.get(claimantId);
    const authName = getClaimantNameFromAuth(authClaimant);
    const email = authClaimant?.email?.trim() || null;

    return {
      ...claim,
      claimant_email: email ?? claim.claimant_email,
      claimant_name: claim.claimant_name ?? authName ?? email ?? claim.claimant_name,
    };
  });
}

function normalizeClaimRow(row: Row, type: "space" | "initiative"): Row {
  return {
    ...row,
    entry_id: type === "space" ? row.space_id : row.initiative_id,
    entry_type: type,
  };
}

export async function createOrganizationClaim(
  supabase: SupabaseClient,
  organizationId: string,
  values: {
    organizationEmail: string;
    relationship: string;
    roleTitle: string | null;
    verificationNote: string;
  },
) {
  // Ordinary users cannot read unowned organizations through RLS, so the database function checks
  // the organization is approved and unowned and inserts the claim for auth.uid().
  const { error } = await supabase.rpc("submit_organization_claim", {
    claim_organization_email: values.organizationEmail,
    claim_relationship: values.relationship,
    claim_role_title: values.roleTitle,
    claim_verification_note: values.verificationNote,
    org_id: organizationId,
  });

  if (error) {
    throw new OrganizationClaimSubmissionError(getClaimSubmissionFailure(error), error);
  }
}

/** Ids of the spaces and initiatives a user represents, whatever their status. */
export async function listRepresentedEntryIds(supabase: SupabaseClient, userId: string) {
  // Representatives can read their colleagues' rows, so always filter by user.
  const [spaces, initiatives] = await Promise.all([
    supabase.from("spaces_representatives").select("space_id").eq("user_id", userId),
    supabase.from("initiatives_representatives").select("initiative_id").eq("user_id", userId),
  ]);
  const error = spaces.error ?? initiatives.error;

  if (error) {
    throw new Error("Unable to load represented organizations.", { cause: error });
  }

  return [
    ...(spaces.data ?? []).map((row) => String(row.space_id)),
    ...(initiatives.data ?? []).map((row) => String(row.initiative_id)),
  ];
}

export async function isRepresentative(
  supabase: SupabaseClient,
  userId: string,
  organizationId: string,
): Promise<boolean> {
  const entryIds = await listRepresentedEntryIds(supabase, userId);

  if (!entryIds.includes(organizationId)) {
    return false;
  }

  const { data, error } = await supabase
    .from("directory_entries")
    .select("id")
    .eq("id", organizationId)
    .eq("status", "approved")
    .maybeSingle();

  if (error) {
    throw new Error("Unable to check organization access.", { cause: error });
  }

  return data !== null;
}

/** Server-only: callers must check the viewer first and never expose the ids publicly. */
export async function getRepresentativeUserIds(organizationId: string): Promise<string[]> {
  const admin = createSupabaseAdminClient();
  const entry = await admin
    .from("directory_entries")
    .select("id")
    .eq("id", organizationId)
    .eq("status", "approved")
    .maybeSingle();

  if (entry.error) {
    throw new Error("Unable to load organization representatives.", { cause: entry.error });
  }

  if (!entry.data) {
    return [];
  }

  const [spaces, initiatives] = await Promise.all([
    admin
      .from("spaces_representatives")
      .select("user_id")
      .eq("space_id", organizationId)
      .order("created_at"),
    admin
      .from("initiatives_representatives")
      .select("user_id")
      .eq("initiative_id", organizationId)
      .order("created_at"),
  ]);
  const error = spaces.error ?? initiatives.error;

  if (error) {
    throw new Error("Unable to load organization representatives.", { cause: error });
  }

  return [...(spaces.data ?? []), ...(initiatives.data ?? [])].map((row) => String(row.user_id));
}

function nullableText(value: unknown) {
  return typeof value === "string" ? value : null;
}

export async function countIncompleteManagedOrganizations(
  supabase: SupabaseClient,
  userId: string,
) {
  const organizations = await listManagedOrganizations(supabase, userId);

  return organizations.filter((organization) => !organization.completion.keyItemsDone).length;
}

export async function listManagedOrganizations(supabase: SupabaseClient, userId: string) {
  let entryIds: string[];

  try {
    entryIds = await listRepresentedEntryIds(supabase, userId);
  } catch (error) {
    const cause = error instanceof Error ? (error.cause as SupabaseQueryError) : null;

    if (isMissingOwnershipSchemaError(cause)) {
      console.warn("Ownership schema is unavailable; managed organizations will be hidden.", cause);

      return [];
    }

    throw error;
  }

  if (entryIds.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("directory_entries")
    .select(
      "id, name, slug, updated_at, description, entrance_criteria, support_options, city, contact_email, website_url, logo_object_path",
    )
    .in("id", entryIds)
    .eq("status", "approved")
    .order("name");

  if (error) {
    throw new Error("Unable to load managed organizations.");
  }

  const rows = (data ?? []) as Row[];
  const photosByOrganization = await listSubmissionPhotosByOrganization(
    supabase,
    rows.map((row) => String(row.id)),
  );

  return rows.map(
    (row): ManagedOrganization => ({
      completion: getProfileCompletion({
        city: nullableText(row.city),
        contactEmail: nullableText(row.contact_email),
        description: nullableText(row.description),
        entranceCriteria: nullableText(row.entrance_criteria),
        hasLogo: Boolean(row.logo_object_path),
        howToJoin: howToJoinFromSupportOptions(row.support_options),
        photoCount: photosByOrganization[String(row.id)]?.length ?? 0,
        websiteUrl: nullableText(row.website_url),
      }),
      id: String(row.id),
      name: String(row.name),
      slug: String(row.slug),
      updatedAt: String(row.updated_at),
    }),
  );
}

export async function listOwnOrganizationClaims(supabase: SupabaseClient, userId: string) {
  const [spacesResult, initiativesResult] = await Promise.all([
    supabase
      .from("spaces_claims")
      .select("*")
      .eq("claimant_user_id", userId)
      .order("created_at", { ascending: false }),
    supabase
      .from("initiatives_claims")
      .select("*")
      .eq("claimant_user_id", userId)
      .order("created_at", { ascending: false }),
  ]);

  if (spacesResult.error || initiativesResult.error) {
    const queryError = spacesResult.error ?? initiativesResult.error;

    if (isMissingOwnershipSchemaError(queryError)) {
      console.warn(
        "Ownership schema is unavailable; organization claims will be hidden.",
        queryError,
      );

      return [];
    }

    throw new Error("Unable to load organization claims.");
  }

  const claims = [
    ...((spacesResult.data ?? []) as Row[]).map((row) => normalizeClaimRow(row, "space")),
    ...((initiativesResult.data ?? []) as Row[]).map((row) => normalizeClaimRow(row, "initiative")),
  ].sort((first, second) => String(second.created_at).localeCompare(String(first.created_at)));

  return attachClaimOrganizations(
    supabase,
    await attachClaimants(supabase, claims),
    "public_directory_entries",
  );
}

export async function listPendingOrganizationClaims(supabase: SupabaseClient) {
  const { data: pendingReviewClaims, error: pendingReviewClaimsError } = await supabase.rpc(
    "list_pending_organization_claims_for_review",
  );

  if (!pendingReviewClaimsError && Array.isArray(pendingReviewClaims)) {
    const rows = pendingReviewClaims as PendingReviewClaimRow[];

    return rows.map(
      (row): OrganizationClaim => ({
        claimantEmail: row.claimant_email ?? undefined,
        claimantName: row.claimant_name ?? undefined,
        claimantUserId: row.claimant_user_id ?? undefined,
        createdAt: row.created_at,
        id: row.id,
        organizationEmail: row.organization_email,
        organizationId: row.organization_id,
        organizationName: row.organization_name,
        organizationSlug: row.organization_slug,
        relationship: row.relationship,
        reviewNote: row.review_note,
        roleTitle: row.role_title,
        status: row.status,
        verificationNote: row.verification_note,
      }),
    );
  }

  const [spacesResult, initiativesResult] = await Promise.all([
    supabase
      .from("spaces_claims")
      .select("*")
      .in("status", ["pending", "needs_information"])
      .order("created_at"),
    supabase
      .from("initiatives_claims")
      .select("*")
      .in("status", ["pending", "needs_information"])
      .order("created_at"),
  ]);

  if (spacesResult.error || initiativesResult.error) {
    if (
      isMissingOwnershipSchemaError(
        pendingReviewClaimsError ?? spacesResult.error ?? initiativesResult.error,
      )
    ) {
      console.warn(
        "Ownership schema is unavailable; pending organization claims will be hidden.",
        pendingReviewClaimsError ?? spacesResult.error ?? initiativesResult.error,
      );

      return [];
    }

    if (pendingReviewClaimsError) {
      console.warn(
        "Pending claim review RPC is unavailable; falling back to legacy claimant loading.",
        pendingReviewClaimsError,
      );
    }

    throw new Error("Unable to load ownership claims.");
  }

  const claims = [
    ...((spacesResult.data ?? []) as Row[]).map((row) => normalizeClaimRow(row, "space")),
    ...((initiativesResult.data ?? []) as Row[]).map((row) => normalizeClaimRow(row, "initiative")),
  ].sort((first, second) => String(first.created_at).localeCompare(String(second.created_at)));

  return attachClaimOrganizations(
    supabase,
    await attachClaimants(supabase, claims, { includeAuthIdentity: true }),
  );
}

export async function countPendingOrganizationClaims(supabase: SupabaseClient) {
  const [spacesResult, initiativesResult] = await Promise.all([
    supabase
      .from("spaces_claims")
      .select("id", { count: "exact", head: true })
      .in("status", ["pending", "needs_information"]),
    supabase
      .from("initiatives_claims")
      .select("id", { count: "exact", head: true })
      .in("status", ["pending", "needs_information"]),
  ]);

  if (spacesResult.error || initiativesResult.error) {
    if (isMissingOwnershipSchemaError(spacesResult.error ?? initiativesResult.error)) {
      console.warn(
        "Ownership schema is unavailable; pending organization claim count will be hidden.",
        spacesResult.error ?? initiativesResult.error,
      );

      return 0;
    }

    throw new Error("Unable to load ownership claims.");
  }

  return (spacesResult.count ?? 0) + (initiativesResult.count ?? 0);
}

export async function reviewOrganizationClaim(
  supabase: SupabaseClient,
  claimId: string,
  decision: "approved" | "rejected" | "needs_information",
  reviewNote: string | null,
  replaceUserIds: string[] = [],
) {
  const { data, error } = await supabase.rpc("review_organization_claim", {
    claim_id: claimId,
    decision,
    replace_user_ids: replaceUserIds,
    reviewer_note: reviewNote,
  });

  if (error) {
    throw error;
  }

  return data as { entry_id: string; entry_type: "initiative" | "space" };
}

/** Claimant and organization name for telling the claimant about a review. */
export async function getReviewedClaimNotificationDetails(
  supabase: SupabaseClient,
  claimId: string,
  reviewed: { entry_id: string; entry_type: "initiative" | "space" },
) {
  const claimsTable = reviewed.entry_type === "space" ? "spaces_claims" : "initiatives_claims";
  const [claimResult, organizationResult] = await Promise.all([
    supabase.from(claimsTable).select("claimant_user_id").eq("id", claimId).maybeSingle(),
    supabase.from("directory_entries").select("name").eq("id", reviewed.entry_id).maybeSingle(),
  ]);

  if (claimResult.error || organizationResult.error || !claimResult.data) {
    return null;
  }

  return {
    claimantId: String(claimResult.data.claimant_user_id),
    organizationName: String(organizationResult.data?.name ?? ""),
  };
}

export async function relinquishOrganizationOwnership(
  supabase: SupabaseClient,
  organizationId: string,
) {
  const { error } = await supabase.rpc("relinquish_organization_ownership", {
    org_id: organizationId,
  });

  if (error) {
    throw error;
  }
}
