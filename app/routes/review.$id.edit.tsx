import { data, redirect } from "react-router";
import type { Route } from "./+types/review.$id.edit";
import { CuratorEditForm } from "~/features/review/components/curator-edit-form";
import { requireCurator } from "~/lib/auth/require-curator.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import {
  getCuratorSubmission,
  getSubmissionLogo,
  getSubmissionPhotos,
  removeOrganizationLogo,
  removeSubmissionPhotos,
  updateCuratorOrganization,
  uploadOrganizationLogo,
  uploadSubmissionPhotos,
} from "~/lib/submissions/submissions.server";
import { getLogoFile, getPhotoFiles } from "~/lib/submissions/files";
import { submissionFormFromFormData } from "~/lib/submissions/validation";
import { publicPositionStatuses } from "~/lib/organizations/types";
import type { PublicPositionStatus } from "~/lib/organizations/types";

export function meta({ loaderData }: Route.MetaArgs) {
  const name = loaderData?.submission?.name;
  return [{ title: name ? `Edit: ${name} - Kintra` : "Edit submission - Kintra" }];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, `/review/${params.id}/edit`),
  );
  const submission = await getCuratorSubmission(supabase, params.id);
  if (!submission) throw new Response("Not found", { headers, status: 404 });
  const [logo, photos] = await Promise.all([
    getSubmissionLogo(supabase, submission.logo, true),
    getSubmissionPhotos(supabase, submission.id, true),
  ]);
  const errorMessage = new URL(request.url).searchParams.get("error");
  return data({ errorMessage, locale, logo, photos, submission }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const redirectPath = localizePath(locale, `/review/${params.id}/edit`);
  const { headers, supabase, user } = await requireCurator(request, redirectPath);
  const formData = await request.formData();

  const values = submissionFormFromFormData(formData);
  const slug = String(formData.get("slug") ?? "").trim().toLowerCase() || null;
  const acronym = String(formData.get("acronym") ?? "").trim() || null;
  const rawStatus = String(formData.get("publicPositionStatus") ?? "");
  const publicPositionStatus: PublicPositionStatus =
    publicPositionStatuses.includes(rawStatus as PublicPositionStatus)
      ? (rawStatus as PublicPositionStatus)
      : "unknown";
  const publicPositionText =
    String(formData.get("publicPositionText") ?? "").trim() || null;

  try {
    const submission = await updateCuratorOrganization(
      supabase,
      params.id,
      values,
      slug,
      acronym,
      publicPositionStatus,
      publicPositionText,
    );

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
        return redirect(`${redirectPath}?${search}`, { headers });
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
      return redirect(`${redirectPath}?${search}`, { headers });
    }

    return redirect(localizePath(locale, "/review"), { headers });
  } catch (err) {
    if (err instanceof Response) throw err;
    return data(
      { errors: { form: translate(locale, "Could not save changes. Please try again.") }, values: undefined },
      { headers, status: 500 },
    );
  }
}

export default function CuratorEditSubmission({
  actionData,
  loaderData,
}: Route.ComponentProps) {
  return (
    <CuratorEditForm
      errors={{ ...(actionData?.errors ?? {}), form: actionData?.errors?.form ?? loaderData.errorMessage ?? undefined }}
      logo={loaderData.logo}
      photos={loaderData.photos}
      submission={loaderData.submission}
    />
  );
}
