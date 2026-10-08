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
    message.includes("spaces_claims") ||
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

async function attachClaimOrganizations(supabase: SupabaseClient, claims: Row[]) {
  const ids = [...new Set(claims.map((claim) => String(claim.entry_id)))];

  if (ids.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("directory_entries")
    .select("id, name, slug")
    .in("id", ids);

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

async function getEntryType(
  supabase: SupabaseClient,
  id: string,
): Promise<"space" | "initiative" | null> {
  const { data, error } = await supabase
    .from("directory_entries")
    .select("id, entry_type")
    .eq("id", id)
    .eq("status", "approved")
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return data.entry_type === "space" || data.entry_type === "initiative" ? data.entry_type : null;
}

function claimsTableForEntryType(type: "space" | "initiative") {
  return type === "space" ? "spaces_claims" : "initiatives_claims";
}

function claimEntryIdColumnForEntryType(type: "space" | "initiative") {
  return type === "space" ? "space_id" : "initiative_id";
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
  userId: string,
  organizationId: string,
  values: {
    organizationEmail: string;
    relationship: string;
    roleTitle: string | null;
    verificationNote: string;
  },
) {
  const entryType = await getEntryType(supabase, organizationId);

  if (!entryType) {
    throw new OrganizationClaimSubmissionError("not_claimable");
  }

  const { error } = await supabase.from(claimsTableForEntryType(entryType)).insert({
    claimant_user_id: userId,
    organization_email: values.organizationEmail,
    [claimEntryIdColumnForEntryType(entryType)]: organizationId,
    relationship: values.relationship,
    role_title: values.roleTitle,
    verification_note: values.verificationNote,
  });

  if (error) {
    throw new OrganizationClaimSubmissionError(getClaimSubmissionFailure(error), error);
  }
}

export async function isOrganizationOwner(
  supabase: SupabaseClient,
  userId: string,
  organizationId: string,
): Promise<boolean> {
  const { data, error } = await supabase
    .from("directory_entries")
    .select("id")
    .eq("id", organizationId)
    .eq("owner_user_id", userId)
    .eq("status", "approved")
    .maybeSingle();

  if (error) {
    throw new Error("Unable to check organization ownership.", { cause: error });
  }

  return data !== null;
}

export async function getOrganizationOwnerUserId(organizationId: string): Promise<string | null> {
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin
    .from("directory_entries")
    .select("owner_user_id")
    .eq("id", organizationId)
    .eq("status", "approved")
    .maybeSingle();

  if (error) {
    throw new Error("Unable to load organization ownership.", { cause: error });
  }

  return typeof data?.owner_user_id === "string" ? data.owner_user_id : null;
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
  const { data, error } = await supabase
    .from("directory_entries")
    .select(
      "id, name, slug, updated_at, description, entrance_criteria, support_options, city, contact_email, website_url, logo_object_path",
    )
    .eq("owner_user_id", userId)
    .eq("status", "approved")
    .order("name");

  if (error) {
    if (isMissingOwnershipSchemaError(error)) {
      console.warn("Ownership schema is unavailable; managed organizations will be hidden.", error);

      return [];
    }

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
        canAddLogo: false,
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

  return attachClaimOrganizations(supabase, await attachClaimants(supabase, claims));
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
) {
  const { error } = await supabase.rpc("review_organization_claim", {
    claim_id: claimId,
    decision,
    reviewer_note: reviewNote,
  });

  if (error) {
    throw error;
  }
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
