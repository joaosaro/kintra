import { notifyOwnershipAssigned } from "~/lib/notifications/review-outcome-notifications.server";

import {
  ownerAssignmentErrorFromMessage,
  parseOwnerAssignment,
  type OwnerAssignmentResult,
  type UnownedOrganization,
} from "./owner-assignment";

import type { SupabaseClient } from "@supabase/supabase-js";

const unownedPageSize = 25;

/** Approved spaces and initiatives nobody owns, optionally filtered by name. */
export async function listUnownedOrganizations(supabase: SupabaseClient, query: string) {
  let request = supabase
    .from("directory_entries")
    .select("id, name, slug, city, neighborhood", { count: "exact" })
    .eq("status", "approved")
    .is("owner_user_id", null)
    .in("entry_type", ["space", "initiative"])
    .order("name", { ascending: true })
    .limit(unownedPageSize);

  if (query) {
    request = request.ilike("name", `%${query.replace(/[%_\\]/g, "\\$&")}%`);
  }

  const { count, data, error } = await request;

  if (error) {
    throw new Error("Unable to load organizations without an owner.", { cause: error });
  }

  const organizations: UnownedOrganization[] = (data ?? []).map((row) => ({
    city: String(row.city ?? ""),
    id: String(row.id),
    name: String(row.name ?? ""),
    neighborhood: String(row.neighborhood ?? ""),
    slug: String(row.slug ?? ""),
  }));

  return { organizations, total: count ?? organizations.length };
}

/** Makes an existing account the owner of an unowned organization, then emails them. */
export async function handleOwnerAssignment({
  formData,
  siteUrl,
  supabase,
}: {
  formData: FormData;
  siteUrl: string;
  supabase: SupabaseClient;
}): Promise<OwnerAssignmentResult> {
  const parsed = parseOwnerAssignment(formData);

  if (parsed.error) {
    return { error: parsed.error, organizationId: parsed.organizationId };
  }

  const { data, error } = await supabase.rpc("assign_organization_owner", {
    change_reason: parsed.reason,
    org_id: parsed.organizationId,
    owner_email: parsed.email,
  });

  if (error || !data) {
    if (error) {
      console.error("Unable to assign organization owner.", error);
    }

    return {
      error: ownerAssignmentErrorFromMessage(error?.message ?? ""),
      organizationId: parsed.organizationId,
    };
  }

  const assignment = data as { new_owner_user_id: string; organization_name: string };

  await notifyOwnershipAssigned({
    newOwnerId: assignment.new_owner_user_id,
    organizationName: assignment.organization_name,
    siteUrl,
  });

  return {
    organizationId: parsed.organizationId,
    organizationName: assignment.organization_name,
  };
}
