import { isCurator } from "~/lib/auth/require-curator.server";
import { notifySubmissionReviewed } from "~/lib/notifications/review-outcome-notifications.server";
import { howToJoinFromSupportOptions } from "~/lib/organizations/how-to-join";
import { isRepresentative } from "~/lib/ownership/ownership.server";

import { listSubmissionPhotosByOrganization } from "./media.server";
import {
  getApprovedOrganizationBySlug,
  getCuratorSubmission,
  updateCuratorOrganization,
  updateOwnedOrganization,
} from "./submissions.server";

import type { SubmissionFormValues } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { PublicPositionStatus, ReligiousAffiliationStatus } from "~/lib/organizations/types";

export {
  getApprovedOrganizationBySlug,
  getCuratorSubmission,
  updateCuratorOrganization,
  updateOwnedOrganization,
};

export async function getApprovedOrganizationEditorState(
  supabase: SupabaseClient,
  slug: string,
  userId: string,
) {
  const [submission, curatorAccess] = await Promise.all([
    getApprovedOrganizationBySlug(supabase, slug),
    isCurator(supabase),
  ]);

  if (!submission) {
    return null;
  }

  return {
    curatorAccess,
    ownerAccess: await isRepresentative(supabase, userId, submission.id),
    submission,
  };
}

export async function listPendingSubmissions(supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("directory_entries")
    .select(
      `
        id,
        submitter_id,
        owner_user_id,
        status,
        slug,
        acronym,
        name,
        description,
        entrance_criteria,
        support_options,
        primary_category,
        categories,
        city,
        address,
        neighborhood,
        location_visibility,
        latitude,
        longitude,
        organization_legal_form,
        entry_type,
        contact_email,
        website_url,
        submitter_relationship,
        source_url,
        supporting_note,
        claim_requested,
        public_position_status,
        public_position_text,
        religious_affiliation_status,
        religious_affiliation_text,
        logo_object_path,
        logo_original_name,
        logo_mime_type,
        logo_byte_size,
        created_at,
        updated_at,
        submitted_at
      `,
    )
    .eq("status", "pending_review")
    .order("submitted_at", { ascending: true });

  if (error) {
    throw new Error("Unable to load pending submissions.");
  }

  return (data ?? []).map((row) => ({
    acronym: row.acronym ? String(row.acronym) : null,
    address: String(row.address ?? ""),
    categories: Array.isArray(row.categories) ? (row.categories as string[]) : [],
    category: row.primary_category ?? null,
    city: String(row.city ?? "Lisbon"),
    claimRequested: row.claim_requested === true,
    contactEmail: String(row.contact_email ?? ""),
    createdAt: String(row.created_at),
    description: String(row.description ?? ""),
    entranceCriteria: row.entrance_criteria ? String(row.entrance_criteria) : null,
    howToJoin: howToJoinFromSupportOptions(row.support_options),
    id: String(row.id),
    latitude: row.latitude === null ? null : Number(row.latitude),
    locationVisibility: row.location_visibility ?? null,
    longitude: row.longitude === null ? null : Number(row.longitude),
    logo:
      row.logo_object_path &&
      row.logo_original_name &&
      row.logo_mime_type &&
      row.logo_byte_size != null
        ? {
            byteSize: Number(row.logo_byte_size),
            mimeType: String(row.logo_mime_type),
            objectPath: String(row.logo_object_path),
            originalName: String(row.logo_original_name),
          }
        : null,
    name: String(row.name ?? ""),
    neighborhood: String(row.neighborhood ?? ""),
    organizationLegalForm: row.organization_legal_form ?? null,
    organizationType:
      row.entry_type === "space" || row.entry_type === "initiative" ? row.entry_type : "initiative",
    hasRepresentative: Boolean(row.owner_user_id),
    publicPositionStatus: row.public_position_status ?? null,
    publicPositionText: row.public_position_text ? String(row.public_position_text) : null,
    religiousAffiliationStatus: row.religious_affiliation_status ?? null,
    religiousAffiliationText: row.religious_affiliation_text
      ? String(row.religious_affiliation_text)
      : null,
    slug: row.slug ? String(row.slug) : null,
    sourceUrl: row.source_url ? String(row.source_url) : null,
    status: row.status,
    submittedAt: row.submitted_at ? String(row.submitted_at) : null,
    submitterId: String(row.submitter_id),
    submitterRelationship: String(row.submitter_relationship ?? ""),
    supportingNote: row.supporting_note ? String(row.supporting_note) : null,
    updatedAt: String(row.updated_at),
    websiteUrl: String(row.website_url ?? ""),
  }));
}

export async function listPendingSubmissionsWithPhotos(supabase: SupabaseClient) {
  const submissions = await listPendingSubmissions(supabase);
  const photosBySubmission = await listSubmissionPhotosByOrganization(
    supabase,
    submissions.map((submission) => submission.id),
    true,
  );

  return { photosBySubmission, submissions };
}

export async function approveSubmission(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase.rpc("approve_organization", {
    org_id: id,
  });
  const row = Array.isArray(data) ? data[0] : data;

  if (error || !row) {
    throw new Error("Unable to approve submission.");
  }

  return row;
}

export async function rejectSubmission(supabase: SupabaseClient, id: string) {
  const { data, error } = await supabase.rpc("reject_organization", {
    org_id: id,
  });
  const row = Array.isArray(data) ? data[0] : data;

  if (error || !row) {
    throw new Error("Unable to reject submission.");
  }

  return row;
}

export async function handleReviewQueueIntent(
  supabase: SupabaseClient,
  formData: FormData,
  siteUrl: string,
) {
  const id = String(formData.get("id") ?? "");
  const intent = formData.get("intent");
  let row: Record<string, unknown>;

  try {
    if (intent === "approve") {
      row = await approveSubmission(supabase, id);
    } else if (intent === "reject") {
      row = await rejectSubmission(supabase, id);
    } else {
      return;
    }
  } catch {
    // Submission may have already been reviewed. Reload the queue.
    return;
  }

  if (row.submitter_id) {
    await notifySubmissionReviewed({
      claimRequested: row.claim_requested === true,
      decision: intent === "approve" ? "approved" : "rejected",
      organizationName: String(row.name ?? ""),
      siteUrl,
      slug: row.slug ? String(row.slug) : null,
      submitterId: String(row.submitter_id),
    });
  }
}

export async function saveCuratorOrganizationEdits({
  acronym,
  formData,
  id,
  publicPositionStatus,
  publicPositionText,
  religiousAffiliationStatus,
  religiousAffiliationText,
  slug,
  supabase,
  values,
}: {
  acronym: string | null;
  formData: FormData;
  id: string;
  publicPositionStatus: PublicPositionStatus | null;
  publicPositionText: string | null;
  religiousAffiliationStatus: ReligiousAffiliationStatus | null;
  religiousAffiliationText: string | null;
  slug: string | null;
  supabase: SupabaseClient;
  values: SubmissionFormValues;
}) {
  return updateCuratorOrganization(
    supabase,
    id,
    values,
    slug,
    acronym,
    publicPositionStatus,
    publicPositionText,
    religiousAffiliationStatus,
    religiousAffiliationText,
    {
      includeSubmissionFields: formData.get("scope") !== "profile",
    },
  );
}
