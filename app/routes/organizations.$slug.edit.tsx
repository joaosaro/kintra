import { data, redirect } from "react-router";

import { CuratorEditForm } from "~/features/review/components/curator-edit-form";
import { requireCurator } from "~/lib/auth/require-curator.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { publicPositionStatuses } from "~/lib/organizations/types";
import { getLogoFile, getOrderedPhotoUpload } from "~/lib/submissions/files";
import {
  getApprovedOrganizationBySlug,
  getSubmissionLogo,
  getSubmissionPhotos,
  reconcileSubmissionPhotos,
  removeOrganizationLogo,
  updateCuratorOrganization,
  uploadOrganizationLogo,
} from "~/lib/submissions/submissions.server";
import { submissionFormFromFormData } from "~/lib/submissions/validation";

import type { Route } from "./+types/organizations.$slug.edit";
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
  const [logo, photos] = await Promise.all([
    getSubmissionLogo(supabase, submission.logo, true),
    getSubmissionPhotos(supabase, submission.id, true),
  ]);
  const errorMessage = new URL(request.url).searchParams.get("error");
  return data({ errorMessage, locale, logo, photos, submission }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const editPath = localizePath(locale, `/organizations/${params.slug}/edit`);
  const { headers, supabase, user } = await requireCurator(request, editPath);
  const formData = await request.formData();
  const orderedPhotos = getOrderedPhotoUpload(formData);
  if (orderedPhotos.error || !orderedPhotos.data) {
    return data(
      { errors: { form: orderedPhotos.error }, values: undefined },
      { headers, status: 400 },
    );
  }

  const values = submissionFormFromFormData(formData);
  const slug =
    String(formData.get("slug") ?? "")
      .trim()
      .toLowerCase() || null;
  const acronym = String(formData.get("acronym") ?? "").trim() || null;
  const rawStatus = String(formData.get("publicPositionStatus") ?? "");
  const publicPositionStatus: PublicPositionStatus = publicPositionStatuses.includes(
    rawStatus as PublicPositionStatus,
  )
    ? (rawStatus as PublicPositionStatus)
    : "unknown";
  const publicPositionText = String(formData.get("publicPositionText") ?? "").trim() || null;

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
        const search = new URLSearchParams({ error: logoErrors[0] });
        return redirect(`${editPath}?${search}`, { headers });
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
      const search = new URLSearchParams({ error: photoErrors[0] });
      return redirect(`${editPath}?${search}`, { headers });
    }

    const profileSlug = updated.slug ?? params.slug;
    return redirect(localizePath(locale, `/organizations/${profileSlug}`), { headers });
  } catch (err) {
    if (err instanceof Response) throw err;
    return data(
      {
        errors: { form: translate(locale, "Could not save changes. Please try again.") },
        values: undefined,
      },
      { headers, status: 500 },
    );
  }
}

export default function OrganizationEditRoute({ actionData, loaderData }: Route.ComponentProps) {
  const cancelPath = `/organizations/${loaderData.submission.slug ?? ""}`;
  return (
    <CuratorEditForm
      cancelPath={cancelPath}
      errors={{
        ...(actionData?.errors ?? {}),
        form: actionData?.errors?.form ?? loaderData.errorMessage ?? undefined,
      }}
      logo={loaderData.logo}
      photos={loaderData.photos}
      submission={loaderData.submission}
    />
  );
}
