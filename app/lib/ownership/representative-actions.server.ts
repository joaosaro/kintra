import { notifyRepresentativeAdded } from "~/lib/notifications/review-outcome-notifications.server";

import { relinquishOrganizationOwnership } from "./ownership.server";
import {
  addRepresentativeError,
  parseRepresentativeEmail,
  type RepresentativesActionResult,
} from "./representative-forms";

import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Add, remove and leave on the representatives page. The database functions
 * check who may do each. Returns "left" when the caller gave up their access.
 */
export async function handleRepresentativesIntent({
  formData,
  organizationId,
  siteUrl,
  supabase,
}: {
  formData: FormData;
  organizationId: string;
  siteUrl: string;
  supabase: SupabaseClient;
}): Promise<RepresentativesActionResult | "left" | "removed"> {
  const intent = formData.get("intent");

  if (intent === "add") {
    const email = parseRepresentativeEmail(formData.get("email"));

    if (!email) {
      return { error: "email_required" };
    }

    const { data, error } = await supabase.rpc("add_organization_representative", {
      member_email: email,
      org_id: organizationId,
    });

    if (error) {
      console.error("Unable to add representative.", error);

      return { error: "failed" };
    }

    const result = data as { organization_name?: string; status?: string; user_id?: string };
    const failure = addRepresentativeError(result.status);

    if (failure) {
      return { error: failure };
    }

    await notifyRepresentativeAdded({
      organizationName: String(result.organization_name),
      siteUrl,
      userId: String(result.user_id),
    });

    return { added: true };
  }

  if (intent === "remove") {
    const { error } = await supabase.rpc("remove_organization_representative", {
      member_user_id: String(formData.get("userId") ?? ""),
      org_id: organizationId,
    });

    if (error) {
      console.error("Unable to remove representative.", error);

      return { error: "remove_failed" };
    }

    return "removed";
  }

  if (intent === "leave") {
    try {
      await relinquishOrganizationOwnership(supabase, organizationId);
    } catch (error) {
      console.error("Unable to stop managing the organization.", error);

      return { error: "leave_failed" };
    }

    return "left";
  }

  return { error: "failed" };
}
