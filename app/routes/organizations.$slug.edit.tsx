import { data, redirect } from "react-router";
import type { Route } from "./+types/organizations.$slug.edit";
import { CuratorEditForm } from "~/features/review/components/curator-edit-form";
import { requireCurator } from "~/lib/auth/require-curator.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import {
  getApprovedOrganizationBySlug,
  getSubmissionPhotos,
  removeSubmissionPhotos,
  updateCuratorOrganization,
  uploadSubmissionPhotos,
} from "~/lib/submissions/submissions.server";
import { submissionFormFromFormData } from "~/lib/submissions/validation";
import { publicPositionStatuses } from "~/lib/organizations/types";
import type { PublicPositionStatus } from "~/lib/organizations/types";

export function meta({ loaderData }: Route.MetaArgs) {
  const name = loaderData?.submission?.name;
  return [{ title: name ? `Edit: ${name} - Kintra` : "Edit organization - Kintra" }];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, `/organizations/${params.slug}/edit`),
  );
  const submission = await getApprovedOrganizationBySlug(supabase, params.slug);
  if (!submission) throw new Response("Not found", { headers, status: 404 });
  const photos = await getSubmissionPhotos(supabase, submission.id, true);
  const errorMessage = new URL(request.url).searchParams.get("error");
  return data({ errorMessage, locale, photos, submission }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const editPath = localizePath(locale, `/organizations/${params.slug}/edit`);
  const { headers, supabase, user } = await requireCurator(request, editPath);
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
    const submission = await getApprovedOrganizationBySlug(supabase, params.slug);
    if (!submission) {
      throw new Response("Organization not found.", { headers, status: 404 });
    }

    const updated = await updateCuratorOrganization(
      supabase,
      submission.id,
      values,
      slug,
      acronym,
      publicPositionStatus,
      publicPositionText,
    );

    if (!updated) {
      throw new Response("Organization not found or no longer editable.", {
        headers,
        status: 404,
      });
    }

    const removePhotoIds = formData
      .getAll("removePhoto")
      .map(String)
      .filter(Boolean);
    await removeSubmissionPhotos(supabase, updated.id, removePhotoIds);

    const existingPhotos = await getSubmissionPhotos(supabase, updated.id);
    const files = formData
      .getAll("photos")
      .filter((v: FormDataEntryValue): v is File => v instanceof File && v.size > 0);
    const photoErrors = await uploadSubmissionPhotos(
      supabase,
      user.id,
      updated.id,
      files,
      existingPhotos,
    );

    if (photoErrors.length > 0) {
      const search = new URLSearchParams({ error: photoErrors[0] });
      return redirect(`${editPath}?${search}`, { headers });
    }

    const profileSlug = updated.slug ?? params.slug;
    return redirect(localizePath(locale, `/organizations/${profileSlug}`), { headers });
  } catch (err) {
    if (err instanceof Response) throw err;
    return data(
      { errors: { form: translate(locale, "Could not save changes. Please try again.") }, values: undefined },
      { headers, status: 500 },
    );
  }
}

export default function OrganizationEditRoute({
  actionData,
  loaderData,
}: Route.ComponentProps) {
  const cancelPath = `/organizations/${loaderData.submission.slug ?? ""}`;
  return (
    <CuratorEditForm
      cancelPath={cancelPath}
      errors={{ ...(actionData?.errors ?? {}), form: actionData?.errors?.form ?? loaderData.errorMessage ?? undefined }}
      photos={loaderData.photos}
      submission={loaderData.submission}
    />
  );
}
