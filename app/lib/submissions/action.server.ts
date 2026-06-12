import { data, redirect } from "react-router";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import {
  localizePath,
  translate,
  type SupportedLocale,
} from "~/lib/i18n";
import {
  createDraft,
  getSubmissionLogo,
  getSubmissionPhotos,
  removeOrganizationLogo,
  removeSubmissionPhotos,
  submitDraft,
  updateDraft,
  uploadOrganizationLogo,
  uploadSubmissionPhotos,
} from "./submissions.server";
import {
  submissionFormFromFormData,
  validateSubmission,
  type SubmissionIntent,
} from "./validation";
import { getLogoFile, getPhotoFiles } from "./files";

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
  user: User;
  locale: SupportedLocale;
}) {
  const intent: SubmissionIntent =
    formData.get("intent") === "submit" ? "submit" : "draft";
  const values = submissionFormFromFormData(formData);
  const errors = validateSubmission(values, intent);

  if (Object.keys(errors).length > 0) {
    return data({ errors, values }, { headers, status: 400 });
  }

  let submission = id
    ? await updateDraft(supabase, user.id, id, values)
    : await createDraft(supabase, user.id, values);

  if (!submission) {
    throw new Response("Submission not found or no longer editable.", {
      headers,
      status: 404,
    });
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
      const search = new URLSearchParams({ error: logoErrors[0] });
      return redirect(
        `${localizePath(locale, `/submissions/${submission.id}/edit`)}?${search}`,
        { headers },
      );
    }
  } else if (formData.get("removeLogo") === "1") {
    await removeOrganizationLogo(supabase, submission.id, submission.logo);
  }

  const removePhotoIds = formData
    .getAll("removePhoto")
    .map(String)
    .filter(Boolean);
  await removeSubmissionPhotos(supabase, submission.id, removePhotoIds);

  const existingPhotos = await getSubmissionPhotos(supabase, submission.id);
  const files = getPhotoFiles(formData);
  const photoErrors = await uploadSubmissionPhotos(
    supabase,
    user.id,
    submission.id,
    files,
    existingPhotos,
  );

  if (photoErrors.length > 0) {
    const search = new URLSearchParams({ error: photoErrors[0] });
    return redirect(
      `${localizePath(locale, `/submissions/${submission.id}/edit`)}?${search}`,
      { headers },
    );
  }

  if (intent === "submit") {
    try {
      submission = await submitDraft(supabase, submission.id, submission.name);
    } catch {
      const search = new URLSearchParams({
        error: translate(locale, "Your draft was saved, but it could not be submitted. Review it and try again."),
      });
      return redirect(`${localizePath(locale, `/submissions/${submission.id}/edit`)}?${search}`, {
        headers,
      });
    }
    return redirect(
      `${localizePath(locale, `/submissions/${submission.id}`)}?submitted=1`,
      { headers },
    );
  }

  return redirect(
    `${localizePath(locale, `/submissions/${submission.id}`)}?saved=1`,
    { headers },
  );
}
