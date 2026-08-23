import { isCurator } from "~/lib/auth/require-curator.server";
import {
  memberAffiliationRelationships,
  removeMemberAffiliation,
  setMemberAffiliation,
} from "~/lib/member-affiliations/member-affiliations.server";
import { publicPositionStatuses, religiousAffiliationStatuses } from "~/lib/organizations/types";
import { saveOrganization, unsaveOrganization } from "~/lib/saved/saved.server";
import {
  getApprovedOrganizationBySlug,
  updateCuratorOrganization,
  updateOwnedOrganization,
} from "~/lib/submissions/review.server";
import { submissionFormFromFormData } from "~/lib/submissions/validation";

import { getOrganizationBySlug, updateOrganizationProfileContent } from "./organizations";

import type { OrganizationDetail, PublicPositionStatus, ReligiousAffiliationStatus } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { MemberAffiliation } from "~/lib/member-affiliations/member-affiliations.server";
import type { SubmissionRecord } from "~/lib/submissions/types";

const profileTextareaMaxLength = 1000;

type OrganizationProfileActionResult =
  | { kind: "bad_request" }
  | { kind: "forbidden" }
  | { kind: "not_found" }
  | { affiliation: MemberAffiliation | null; kind: "affiliation" }
  | { isSaved: boolean; kind: "saved" }
  | { kind: "updated" };

function fieldValue(formData: FormData, name: string) {
  return String(formData.get(name) ?? "")
    .trim()
    .slice(0, profileTextareaMaxLength);
}

function parseActivities(formData: FormData): OrganizationDetail["activities"] {
  const text = fieldValue(formData, "activitiesText");

  return text
    ? [
        {
          dateLabel: "",
          description: text,
          id: "activities-text",
          imageTone: "brunch",
          timeLabel: "",
          title: "",
        },
      ]
    : [];
}

function parseSupportOptions(formData: FormData): OrganizationDetail["supportOptions"] {
  const text = fieldValue(formData, "supportText");

  return text
    ? [
        {
          category: "other",
          description: text,
          id: "support-text",
          title: "",
        },
      ]
    : [];
}

function submissionFormDataWithUpdates(submission: SubmissionRecord, formData: FormData) {
  const merged = new FormData();
  const appendValue = (name: string, value: string | number | null | undefined) => {
    merged.set(name, value == null ? "" : String(value));
  };

  appendValue("name", submission.name);
  appendValue("description", submission.description);
  appendValue("entranceCriteria", submission.entranceCriteria);
  appendValue("city", submission.city);
  appendValue("neighborhood", submission.neighborhood);
  appendValue("address", submission.address);
  appendValue("latitude", submission.latitude);
  appendValue("longitude", submission.longitude);
  appendValue("locationVisibility", submission.locationVisibility);
  appendValue("organizationLegalForm", submission.organizationLegalForm);
  appendValue("organizationType", submission.organizationType);
  appendValue("contactEmail", submission.contactEmail);
  appendValue("websiteUrl", submission.websiteUrl);
  appendValue("submitterRelationship", submission.submitterRelationship);
  appendValue("sourceUrl", submission.sourceUrl);
  appendValue("supportingNote", submission.supportingNote);

  if (submission.category) {
    merged.append("categories", submission.category);
  }

  for (const category of submission.categories) {
    merged.append("categories", category);
  }

  for (const key of [
    "name",
    "description",
    "entranceCriteria",
    "city",
    "neighborhood",
    "address",
    "latitude",
    "longitude",
    "locationVisibility",
    "organizationLegalForm",
    "organizationType",
    "contactEmail",
    "websiteUrl",
    "submitterRelationship",
    "sourceUrl",
    "supportingNote",
  ]) {
    if (formData.has(key)) {
      merged.set(key, String(formData.get(key) ?? ""));
    }
  }

  if (formData.has("categories")) {
    merged.delete("categories");
    for (const category of formData.getAll("categories").map(String)) {
      merged.append("categories", category);
    }
  }

  if (formData.has("categoriesAdditional")) {
    for (const category of String(formData.get("categoriesAdditional") ?? "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean)) {
      merged.append("categories", category);
    }
  }

  return merged;
}

function parsePublicPosition(
  formData: FormData,
  submission: SubmissionRecord,
): {
  publicPositionStatus: PublicPositionStatus | null;
  publicPositionText: string | null;
} {
  const rawStatus = String(formData.get("publicPositionStatus") ?? submission.publicPositionStatus);
  const publicPositionStatus: PublicPositionStatus | null = publicPositionStatuses.includes(
    rawStatus as PublicPositionStatus,
  )
    ? (rawStatus as PublicPositionStatus)
    : rawStatus === ""
      ? null
      : submission.publicPositionStatus;

  const publicPositionText = formData.has("publicPositionText")
    ? String(formData.get("publicPositionText") ?? "").trim() || null
    : submission.publicPositionText;

  return { publicPositionStatus, publicPositionText };
}

function parseReligiousAffiliation(
  formData: FormData,
  submission: SubmissionRecord,
): {
  religiousAffiliationStatus: ReligiousAffiliationStatus | null;
  religiousAffiliationText: string | null;
} {
  const rawStatus = String(
    formData.get("religiousAffiliationStatus") ?? submission.religiousAffiliationStatus,
  );
  const religiousAffiliationStatus: ReligiousAffiliationStatus | null =
    religiousAffiliationStatuses.includes(rawStatus as ReligiousAffiliationStatus)
      ? (rawStatus as ReligiousAffiliationStatus)
      : rawStatus === ""
        ? null
        : submission.religiousAffiliationStatus;

  const religiousAffiliationText = formData.has("religiousAffiliationText")
    ? String(formData.get("religiousAffiliationText") ?? "").trim() || null
    : submission.religiousAffiliationText;

  return { religiousAffiliationStatus, religiousAffiliationText };
}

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

  if (typeof intent !== "string" || !intent.startsWith("edit:")) {
    return { kind: "bad_request" };
  }

  const curatorAccess = await isCurator(supabase);
  const submission = await getApprovedOrganizationBySlug(supabase, slug);

  if (!submission) {
    return { kind: "not_found" };
  }

  const ownerAccess = submission.ownerUserId === userId;

  if (!curatorAccess && !ownerAccess) {
    return { kind: "forbidden" };
  }

  if (
    (intent === "edit:public-position" || intent === "edit:religious-affiliation") &&
    !curatorAccess
  ) {
    return { kind: "forbidden" };
  }

  if (intent === "edit:activities") {
    const updated = await updateOrganizationProfileContent(supabase, submission.id, {
      activities: parseActivities(formData),
    });

    return updated ? { kind: "updated" } : { kind: "not_found" };
  }

  if (intent === "edit:support") {
    const updated = await updateOrganizationProfileContent(supabase, submission.id, {
      quote: null,
      supportOptions: parseSupportOptions(formData),
    });

    return updated ? { kind: "updated" } : { kind: "not_found" };
  }

  const values = submissionFormFromFormData(submissionFormDataWithUpdates(submission, formData));
  const { publicPositionStatus, publicPositionText } = parsePublicPosition(formData, submission);
  const { religiousAffiliationStatus, religiousAffiliationText } = parseReligiousAffiliation(
    formData,
    submission,
  );

  const updated = curatorAccess
    ? await updateCuratorOrganization(
        supabase,
        submission.id,
        values,
        submission.slug,
        submission.acronym,
        publicPositionStatus,
        publicPositionText,
        religiousAffiliationStatus,
        religiousAffiliationText,
        { includeSubmissionFields: false },
      )
    : await updateOwnedOrganization(supabase, submission.id, values);

  return updated ? { kind: "updated" } : { kind: "not_found" };
}
