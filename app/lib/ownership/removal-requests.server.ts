import type { OrganizationRemovalRequest } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

type RemovalRequestRow = {
  created_at: string;
  id: string;
  organization_id: string;
  organization_name: string;
  organization_slug: string;
  reason: string;
  review_note: string | null;
  status: OrganizationRemovalRequest["status"];
};

const removalRequestColumns =
  "id, organization_id, organization_name, organization_slug, reason, review_note, status, created_at";
const maxReasonLength = 2000;

function toRemovalRequest(row: RemovalRequestRow): OrganizationRemovalRequest {
  return {
    createdAt: row.created_at,
    id: row.id,
    organizationId: row.organization_id,
    organizationName: row.organization_name,
    organizationSlug: row.organization_slug,
    reason: row.reason,
    reviewNote: row.review_note,
    status: row.status,
  };
}

export function parseRemovalReason(value: FormDataEntryValue | null) {
  const reason = String(value ?? "").trim();

  return reason.length > 0 && reason.length <= maxReasonLength ? reason : null;
}

export async function requestOrganizationRemoval(
  supabase: SupabaseClient,
  organizationId: string,
  reason: string,
) {
  const { error } = await supabase.rpc("request_organization_removal", {
    org_id: organizationId,
    removal_reason: reason,
  });

  if (error) {
    throw error;
  }
}

/** The user's own requests, plus colleagues' requests for organizations they represent. */
export async function listOwnOrganizationRemovalRequests(
  supabase: SupabaseClient,
  userId: string,
  representedIds: string[],
) {
  const filters = [`requester_user_id.eq.${userId}`];

  if (representedIds.length > 0) {
    filters.push(`organization_id.in.(${representedIds.join(",")})`);
  }

  const { data, error } = await supabase
    .from("organization_removal_requests")
    .select(removalRequestColumns)
    .or(filters.join(","))
    .order("created_at", { ascending: false });

  if (error) {
    console.warn("Unable to load organization removal requests.", error);

    return [];
  }

  return ((data ?? []) as RemovalRequestRow[]).map(toRemovalRequest);
}

export async function listPendingOrganizationRemovalRequests(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("organization_removal_requests")
    .select(removalRequestColumns)
    .eq("status", "pending")
    .order("created_at");

  if (error) {
    console.warn("Unable to load pending organization removal requests.", error);

    return [];
  }

  return ((data ?? []) as RemovalRequestRow[]).map(toRemovalRequest);
}

export async function countPendingOrganizationRemovalRequests(supabase: SupabaseClient) {
  const { count, error } = await supabase
    .from("organization_removal_requests")
    .select("id", { count: "exact", head: true })
    .eq("status", "pending");

  if (error) {
    console.warn("Unable to count pending organization removal requests.", error);

    return 0;
  }

  return count ?? 0;
}

export async function reviewOrganizationRemovalRequest(
  supabase: SupabaseClient,
  requestId: string,
  decision: "approved" | "rejected",
  reviewNote: string | null,
) {
  const { error } = await supabase.rpc("review_organization_removal_request", {
    decision,
    request_id: requestId,
    reviewer_note: reviewNote,
  });

  // Approving archives (soft-deletes) the organization; its photos and logo are kept so it can be
  // restored. Permanent deletion only happens directly in the database.
  if (error) {
    throw error;
  }
}
