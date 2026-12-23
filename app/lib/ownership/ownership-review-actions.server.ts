import { notifyClaimReviewed } from "~/lib/notifications/review-outcome-notifications.server";

import { parseClaimDecision } from "./claim-decision";
import { getReviewedClaimNotificationDetails, reviewOrganizationClaim } from "./ownership.server";
import { reviewOrganizationRemovalRequest } from "./removal-requests.server";

import type { OwnershipReviewActionError } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

export async function handleOwnershipReviewIntent(
  supabase: SupabaseClient,
  formData: FormData,
  siteUrl: string,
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

  const claimDecision = parseClaimDecision(formData);

  if (claimDecision && "error" in claimDecision) {
    return claimDecision.error;
  }

  if (claimDecision) {
    const claimId = String(formData.get("claimId") ?? "");
    const reviewed = await reviewOrganizationClaim(
      supabase,
      claimId,
      claimDecision.decision,
      reviewNote,
      claimDecision.replaceUserIds,
    );
    const details = await getReviewedClaimNotificationDetails(supabase, claimId, reviewed);

    if (details) {
      await notifyClaimReviewed({
        ...details,
        decision: claimDecision.decision,
        reviewNote,
        siteUrl,
      });
    }
  }

  return null;
}
