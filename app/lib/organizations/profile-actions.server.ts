import {
  memberAffiliationRelationships,
  removeMemberAffiliation,
  setMemberAffiliation,
} from "~/lib/member-affiliations/member-affiliations.server";
import { saveOrganization, unsaveOrganization } from "~/lib/saved/saved.server";

import { getOrganizationBySlug } from "./organizations";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { MemberAffiliation } from "~/lib/member-affiliations/member-affiliations.server";

type OrganizationProfileActionResult =
  | { kind: "bad_request" }
  | { kind: "forbidden" }
  | { kind: "not_found" }
  | { affiliation: MemberAffiliation | null; kind: "affiliation" }
  | { isSaved: boolean; kind: "saved" };

export async function handleOrganizationProfileAction({
  formData,
  slug,
  supabase,
  userId,
}: {
  formData: FormData;
  slug: string;
  supabase: SupabaseClient;
  userId: string;
}): Promise<OrganizationProfileActionResult> {
  const intent = formData.get("intent");
  const organization = await getOrganizationBySlug(supabase, slug);

  if (!organization) {
    return { kind: "not_found" };
  }

  if (intent === "save") {
    if (organization.organizationType === "umbrella_organization") {
      return { kind: "forbidden" };
    }

    await saveOrganization(supabase, userId, organization.id);

    return { kind: "saved", isSaved: true };
  }

  if (intent === "unsave") {
    if (organization.organizationType === "umbrella_organization") {
      return { kind: "forbidden" };
    }

    await unsaveOrganization(supabase, userId, organization.id);

    return { kind: "saved", isSaved: false };
  }

  if (intent === "set-affiliation") {
    if (organization.organizationType === "umbrella_organization") {
      return { kind: "forbidden" };
    }

    const relationship = String(formData.get("relationship") ?? "");

    if (
      !memberAffiliationRelationships.includes(
        relationship as (typeof memberAffiliationRelationships)[number],
      )
    ) {
      return { kind: "bad_request" };
    }

    const affiliation = await setMemberAffiliation(
      supabase,
      userId,
      organization.id,
      relationship,
      String(formData.get("visibility") ?? ""),
    );

    return { kind: "affiliation", affiliation };
  }

  if (intent === "remove-affiliation") {
    if (organization.organizationType === "umbrella_organization") {
      return { kind: "forbidden" };
    }

    await removeMemberAffiliation(supabase, userId, organization.id);

    return { kind: "affiliation", affiliation: null };
  }

  return { kind: "bad_request" };
}
