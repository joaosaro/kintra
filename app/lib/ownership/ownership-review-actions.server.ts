import { reviewOrganizationClaim } from "./ownership.server";
import { reviewOrganizationRemovalRequest } from "./removal-requests.server";

import type { OwnershipReviewActionError } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

export function isOwnershipReviewActionError(value: unknown): value is OwnershipReviewActionError {
  return value === "removal_confirmation" || value === "removal_failed";
}

export async function handleOwnershipReviewIntent(
  supabase: SupabaseClient,
  formData: FormData,
): Promise<OwnershipReviewActionError | null> {
  const decision = String(formData.get("decision") ?? "");
  const reviewNote = String(formData.get("reviewNote") ?? "").trim() || null;
  const removalRequestId = formData.get("removalRequestId");

  if (typeof removalRequestId === "string") {
    if (decision !== "approved" && decision !== "rejected") {
      return null;
    }

    if (decision === "approved" && formData.get("confirmDeletion") !== "yes") {
      return "removal_confirmation";
    }

    try {
      await reviewOrganizationRemovalRequest(supabase, removalRequestId, decision, reviewNote);
    } catch (error) {
      console.error("Unable to review organization removal request.", error);

      return "removal_failed";
    }

    return null;
  }

  if (decision === "approved" || decision === "rejected" || decision === "needs_information") {
    await reviewOrganizationClaim(
      supabase,
      String(formData.get("claimId") ?? ""),
      decision,
      reviewNote,
    );
  }

  return null;
}
