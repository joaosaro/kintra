import { relinquishOrganizationOwnership } from "./ownership.server";
import { parseRemovalReason, requestOrganizationRemoval } from "./removal-requests.server";

import type { MyOrganizationsActionError } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

export function isMyOrganizationsActionError(value: unknown): value is MyOrganizationsActionError {
  return (
    value === "relinquish_failed" ||
    value === "removal_duplicate" ||
    value === "removal_failed" ||
    value === "removal_reason"
  );
}

function isUniqueViolation(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "23505";
}

export async function handleMyOrganizationsIntent(
  supabase: SupabaseClient,
  formData: FormData,
): Promise<MyOrganizationsActionError | null> {
  const intent = formData.get("intent");
  const organizationId = String(formData.get("organizationId") ?? "");

  if (intent === "relinquish") {
    try {
      await relinquishOrganizationOwnership(supabase, organizationId);
    } catch (error) {
      console.error("Unable to relinquish organization ownership.", error);

      return "relinquish_failed";
    }
  }

  if (intent === "request_removal") {
    const reason = parseRemovalReason(formData.get("reason"));

    if (!reason) {
      return "removal_reason";
    }

    try {
      await requestOrganizationRemoval(supabase, organizationId, reason);
    } catch (error) {
      if (isUniqueViolation(error)) {
        return "removal_duplicate";
      }

      console.error("Unable to request organization removal.", error);

      return "removal_failed";
    }
  }

  return null;
}
