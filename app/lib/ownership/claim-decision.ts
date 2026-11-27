export type ClaimDecision =
  | { decision: "approved" | "needs_information" | "rejected"; replaceUserIds: string[] }
  | { error: "replace_selection" };

/**
 * Reads the claim review form. Ticked representatives only count for "Approve
 * and replace", so "Add as representative" never removes anyone.
 */
export function parseClaimDecision(formData: FormData): ClaimDecision | null {
  const decision = String(formData.get("decision") ?? "");

  if (decision === "approved_replace") {
    const replaceUserIds = formData.getAll("replaceUserId").map(String).filter(Boolean);

    return replaceUserIds.length > 0
      ? { decision: "approved", replaceUserIds }
      : { error: "replace_selection" };
  }

  if (decision === "approved" || decision === "rejected" || decision === "needs_information") {
    return { decision, replaceUserIds: [] };
  }

  return null;
}
