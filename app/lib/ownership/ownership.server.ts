import type { ManagedOrganization, OrganizationClaim } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

type Row = Record<string, unknown>;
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
    message.includes("organization_claims") ||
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
    claimantEmail: row.claimant_email ? String(row.claimant_email) : undefined,
    createdAt: String(row.created_at),
    id: String(row.id),
    organizationEmail: String(row.organization_email),
    organizationId: String(row.organization_id),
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
  const ids = [...new Set(claims.map((claim) => String(claim.organization_id)))];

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
    mapClaim(claim, organizationsById.get(String(claim.organization_id)) ?? null),
  );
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
  const { error } = await supabase.from("organization_claims").insert({
    claimant_user_id: userId,
    organization_email: values.organizationEmail,
    organization_id: organizationId,
    relationship: values.relationship,
    role_title: values.roleTitle,
    verification_note: values.verificationNote,
  });

  if (error) {
    throw new OrganizationClaimSubmissionError(getClaimSubmissionFailure(error), error);
  }
}

export async function listManagedOrganizations(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("directory_entries")
    .select("id, name, slug, updated_at")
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

  return ((data ?? []) as Row[]).map(
    (row): ManagedOrganization => ({
      id: String(row.id),
      name: String(row.name),
      slug: String(row.slug),
      updatedAt: String(row.updated_at),
    }),
  );
}

export async function listOwnOrganizationClaims(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("organization_claims")
    .select("*")
    .eq("claimant_user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    if (isMissingOwnershipSchemaError(error)) {
      console.warn("Ownership schema is unavailable; organization claims will be hidden.", error);

      return [];
    }

    throw new Error("Unable to load organization claims.");
  }

  return attachClaimOrganizations(supabase, (data ?? []) as Row[]);
}

export async function listPendingOrganizationClaims(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("organization_claims")
    .select("*")
    .in("status", ["pending", "needs_information"])
    .order("created_at");

  if (error) {
    if (isMissingOwnershipSchemaError(error)) {
      console.warn(
        "Ownership schema is unavailable; pending organization claims will be hidden.",
        error,
      );

      return [];
    }

    throw new Error("Unable to load ownership claims.");
  }

  return attachClaimOrganizations(supabase, (data ?? []) as Row[]);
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
