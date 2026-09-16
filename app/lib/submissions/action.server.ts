import { data, redirect } from "react-router";

import { localizePath, type SupportedLocale } from "~/lib/i18n";
import { notifyOrganizationSubmission } from "~/lib/notifications/admin-notifications.server";

import { getLogoFile, getOrderedPhotoUpload } from "./files";
import {
  getSubmissionPhotos,
  recordMediaRightsAttestation,
  reconcileSubmissionPhotos,
  removeOrganizationLogo,
  uploadOrganizationLogo,
} from "./media.server";
import {
  createAnonymousSubmission,
  createSubmission,
  updateSubmission,
} from "./submissions.server";
import { submissionFormFromFormData, validateSubmission } from "./validation";

import type { SupabaseClient, User } from "@supabase/supabase-js";

export async function handleSubmissionAction({
  formData,
  headers,
  id,
  supabase,
  user,
  locale,
}: {
  formData: FormData;
  headers: Headers;
  id?: string;
  supabase: SupabaseClient;
  user: User | null;
  locale: SupportedLocale;
}) {
  const value = (name: string) => String(formData.get(name) ?? "");
  const values = submissionFormFromFormData(formData);
  const errors = validateSubmission(values, {
    organizationLegalForm: value("organizationLegalForm"),
    organizationType: value("organizationType"),
  });

  if (Object.keys(errors).length > 0) {
    return data({ errors, values }, { headers, status: 400 });
  }

  if (!user && id) {
    throw new Response("Sign in required.", {
      headers,
      status: 401,
    });
  }

  if (!user) {
    const submission = await createAnonymousSubmission(supabase, values);
    await notifyOrganizationSubmission(submission);

    return redirect(`${localizePath(locale, "/submissions/new")}?submitted=1`, {
      headers,
    });
  }

  const orderedPhotos = getOrderedPhotoUpload(formData);
  const logoFile = getLogoFile(formData);

  if (orderedPhotos.error || !orderedPhotos.data) {
    return data(
      {
        errors: { form: orderedPhotos.error ?? "The photo selection could not be read." },
        values,
      },
      { headers, status: 400 },
    );
  }

  const hasNewMedia = Boolean(logoFile) || orderedPhotos.data.filesByToken.size > 0;

  if (formData.get("retryLogoUpload") === "1" && !logoFile) {
    return data(
      {
        errors: { form: "Choose the logo again or explicitly continue without it." },
        values,
      },
      { headers, status: 400 },
    );
  }

  if (hasNewMedia && formData.get("mediaRightsAccepted") !== "1") {
    return data(
      {
        errors: {
          mediaRights: "Confirm the media rights and consent statement before uploading.",
        },
        values,
      },
      { headers, status: 400 },
    );
  }

  const submission = id
    ? await updateSubmission(supabase, user.id, id, values)
    : await createSubmission(supabase, user.id, values);

  if (!submission) {
    throw new Response("Submission not found or no longer editable.", {
      headers,
      status: 404,
    });
  }

  if (hasNewMedia) {
    await recordMediaRightsAttestation(supabase, user.id, submission.id);
  }
  if (logoFile) {
    const logoErrors = await uploadOrganizationLogo(
      supabase,
      user.id,
      submission.id,
      logoFile,
      submission.logo,
    );

    if (logoErrors.length > 0) {
      const search = new URLSearchParams({
        error: logoErrors[0],
        retryLogo: "1",
      });

      return redirect(`${localizePath(locale, `/submissions/${submission.id}/edit`)}?${search}`, {
        headers,
      });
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
    const search = new URLSearchParams({ error: photoErrors[0] });

    return redirect(`${localizePath(locale, `/submissions/${submission.id}/edit`)}?${search}`, {
      headers,
    });
  }

  if (!id) {
    await notifyOrganizationSubmission(submission);

    return redirect(`${localizePath(locale, `/submissions/${submission.id}`)}?submitted=1`, {
      headers,
    });
  }

  return redirect(`${localizePath(locale, `/submissions/${submission.id}`)}?updated=1`, {
    headers,
  });
}
