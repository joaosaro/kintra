import { listCategoryKeys } from "~/lib/categories/categories.server";
import { publicPositionStatuses, religiousAffiliationStatuses } from "~/lib/organizations/types";

import { getLogoFile, getOrderedPhotoUpload } from "./files";
import {
  getSubmissionLogo,
  getSubmissionPhotos,
  reconcileSubmissionPhotos,
  removeOrganizationLogo,
  uploadOrganizationLogo,
} from "./media.server";
import {
  getApprovedOrganizationEditorState,
  getCuratorSubmission,
  saveCuratorOrganizationEdits,
  updateOwnedOrganization,
} from "./review.server";
import { submissionFormFromFormData, validateSubmission } from "./validation";

import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { PublicPositionStatus, ReligiousAffiliationStatus } from "~/lib/organizations/types";

function parsePublicPosition(formData: FormData) {
  const rawStatus = String(formData.get("publicPositionStatus") ?? "");
  const publicPositionStatus: PublicPositionStatus | null = publicPositionStatuses.includes(
    rawStatus as PublicPositionStatus,
  )
    ? (rawStatus as PublicPositionStatus)
    : null;

  return {
    publicPositionStatus,
    publicPositionText: String(formData.get("publicPositionText") ?? "").trim() || null,
  };
}

function parseReligiousAffiliation(formData: FormData) {
  const rawStatus = String(formData.get("religiousAffiliationStatus") ?? "");
  const religiousAffiliationStatus: ReligiousAffiliationStatus | null =
    religiousAffiliationStatuses.includes(rawStatus as ReligiousAffiliationStatus)
      ? (rawStatus as ReligiousAffiliationStatus)
      : null;

  return {
    religiousAffiliationStatus,
    religiousAffiliationText: String(formData.get("religiousAffiliationText") ?? "").trim() || null,
  };
}

export async function loadOrganizationEditState({
  requestUrl,
  slug,
  supabase,
  userId,
}: {
  requestUrl: string;
  slug: string;
  supabase: SupabaseClient;
  userId: string;
}) {
  const state = await getApprovedOrganizationEditorState(supabase, slug, userId);

  if (!state) {
    return { kind: "not_found" } as const;
  }

  if (!state.curatorAccess && !state.ownerAccess) {
    return { kind: "forbidden" } as const;
  }

  const [logo, photos] = await Promise.all([
    getSubmissionLogo(supabase, state.submission.logo, true),
    getSubmissionPhotos(supabase, state.submission.id, true),
  ]);

  return {
    kind: "ok" as const,
    curatorAccess: state.curatorAccess,
    errorMessage: new URL(requestUrl).searchParams.get("error"),
    logo,
    photos,
    submission: state.submission,
  };
}

export async function saveOrganizationEditState({
  formData,
  slug,
  supabase,
  user,
}: {
  formData: FormData;
  slug: string;
  supabase: SupabaseClient;
  user: User;
}) {
  const state = await getApprovedOrganizationEditorState(supabase, slug, user.id);

  if (!state) {
    return { kind: "not_found" } as const;
  }

  if (!state.curatorAccess && !state.ownerAccess) {
    return { kind: "forbidden" } as const;
  }

  const orderedPhotos = getOrderedPhotoUpload(formData);

  if (orderedPhotos.error || !orderedPhotos.data) {
    return {
      errors: { form: orderedPhotos.error },
      kind: "validation_error" as const,
      values: undefined,
    };
  }

  const values = submissionFormFromFormData(formData, await listCategoryKeys(supabase));
  const slugValue =
    String(formData.get("slug") ?? "")
      .trim()
      .toLowerCase() || null;
  const acronym = String(formData.get("acronym") ?? "").trim() || null;
  const { publicPositionStatus, publicPositionText } = parsePublicPosition(formData);
  const { religiousAffiliationStatus, religiousAffiliationText } =
    parseReligiousAffiliation(formData);
  const updated = state.curatorAccess
    ? await saveCuratorOrganizationEdits({
        acronym,
        formData,
        id: state.submission.id,
        publicPositionStatus,
        publicPositionText,
        religiousAffiliationStatus,
        religiousAffiliationText,
        slug: slugValue,
        supabase,
        values,
      })
    : await updateOwnedOrganization(supabase, state.submission.id, values, {
        publicPositionStatus,
        publicPositionText,
        religiousAffiliationStatus,
        religiousAffiliationText,
      });

  if (!updated) {
    return { kind: "not_found" } as const;
  }

  const logoFile = getLogoFile(formData);

  if (logoFile) {
    const logoErrors = await uploadOrganizationLogo(
      supabase,
      user.id,
      updated.id,
      logoFile,
      updated.logo,
    );

    if (logoErrors.length > 0) {
      return { error: logoErrors[0], kind: "redirect_back" as const };
    }
  } else if (formData.get("removeLogo") === "1") {
    await removeOrganizationLogo(supabase, updated.id, updated.logo);
  }

  const existingPhotos = await getSubmissionPhotos(supabase, updated.id);
  const photoErrors = await reconcileSubmissionPhotos(
    supabase,
    user.id,
    updated.id,
    orderedPhotos.data,
    existingPhotos,
  );

  if (photoErrors.length > 0) {
    return { error: photoErrors[0], kind: "redirect_back" as const };
  }

  return {
    kind: "success" as const,
    redirectSlug: updated.slug ?? slug,
    values,
  };
}

export async function loadCuratorSubmissionEditState({
  id,
  requestUrl,
  supabase,
}: {
  id: string;
  requestUrl: string;
  supabase: SupabaseClient;
}) {
  const submission = await getCuratorSubmission(supabase, id);

  if (!submission) {
    return { kind: "not_found" } as const;
  }

  const [logo, photos] = await Promise.all([
    getSubmissionLogo(supabase, submission.logo, true),
    getSubmissionPhotos(supabase, submission.id, true),
  ]);

  return {
    kind: "ok" as const,
    errorMessage: new URL(requestUrl).searchParams.get("error"),
    logo,
    photos,
    submission,
  };
}

export async function saveCuratorSubmissionEditState({
  formData,
  id,
  supabase,
  user,
}: {
  formData: FormData;
  id: string;
  supabase: SupabaseClient;
  user: User;
}) {
  const orderedPhotos = getOrderedPhotoUpload(formData);

  if (orderedPhotos.error || !orderedPhotos.data) {
    return {
      errors: { form: orderedPhotos.error },
      kind: "validation_error" as const,
      values: undefined,
    };
  }

  const values = submissionFormFromFormData(formData, await listCategoryKeys(supabase));
  const validationErrors = validateSubmission(values, {
    organizationLegalForm: String(formData.get("organizationLegalForm") ?? ""),
    organizationType: String(formData.get("organizationType") ?? ""),
  });

  if (Object.keys(validationErrors).length > 0) {
    return { errors: validationErrors, kind: "validation_error" as const, values };
  }

  const slug =
    String(formData.get("slug") ?? "")
      .trim()
      .toLowerCase() || null;
  const acronym = String(formData.get("acronym") ?? "").trim() || null;
  const { publicPositionStatus, publicPositionText } = parsePublicPosition(formData);
  const { religiousAffiliationStatus, religiousAffiliationText } =
    parseReligiousAffiliation(formData);
  const submission = await saveCuratorOrganizationEdits({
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
  });

  if (!submission) {
    return { kind: "not_found" } as const;
  }

  const logoFile = getLogoFile(formData);

  if (logoFile) {
    const logoErrors = await uploadOrganizationLogo(
      supabase,
      user.id,
      submission.id,
      logoFile,
      submission.logo,
    );

    if (logoErrors.length > 0) {
      return { error: logoErrors[0], kind: "redirect_back" as const };
    }
  } else if (formData.get("removeLogo") === "1") {
    await removeOrganizationLogo(supabase, submission.id, submission.logo);
  }

  const existingPhotos = await getSubmissionPhotos(supabase, submission.id);
  const photoErrors = await reconcileSubmissionPhotos(
    supabase,
    user.id,
    submission.id,
    orderedPhotos.data,
    existingPhotos,
  );

  if (photoErrors.length > 0) {
    return { error: photoErrors[0], kind: "redirect_back" as const };
  }

  return { kind: "success" as const, values };
}
