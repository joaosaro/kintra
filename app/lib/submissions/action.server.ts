import { data, redirect } from "react-router";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import {
  createDraft,
  getSubmissionPhotos,
  removeSubmissionPhotos,
  submitDraft,
  updateDraft,
  uploadSubmissionPhotos,
} from "./submissions.server";
import {
  submissionFormFromFormData,
  validateSubmission,
  type SubmissionIntent,
} from "./validation";

export async function handleSubmissionAction({
  formData,
  headers,
  id,
  supabase,
  user,
}: {
  formData: FormData;
  headers: Headers;
  id?: string;
  supabase: SupabaseClient;
  user: User;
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

  const removePhotoIds = formData
    .getAll("removePhoto")
    .map(String)
    .filter(Boolean);
  await removeSubmissionPhotos(supabase, submission.id, removePhotoIds);

  const existingPhotos = await getSubmissionPhotos(supabase, submission.id);
  const files = formData
    .getAll("photos")
    .filter((value): value is File => value instanceof File && value.size > 0);
  const photoErrors = await uploadSubmissionPhotos(
    supabase,
    user.id,
    submission.id,
    files,
    existingPhotos,
  );

  if (photoErrors.length > 0) {
    const search = new URLSearchParams({ error: photoErrors[0] });
    return redirect(`/submissions/${submission.id}/edit?${search}`, { headers });
  }

  if (intent === "submit") {
    try {
      submission = await submitDraft(supabase, submission.id);
    } catch {
      const search = new URLSearchParams({
        error: "Your draft was saved, but it could not be submitted. Review it and try again.",
      });
      return redirect(`/submissions/${submission.id}/edit?${search}`, {
        headers,
      });
    }
    return redirect(`/submissions/${submission.id}?submitted=1`, { headers });
  }

  return redirect(`/submissions/${submission.id}?saved=1`, { headers });
}
