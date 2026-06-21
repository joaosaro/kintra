import { data, redirect } from "react-router";

import { CuratorEditForm } from "~/features/review/components/curator-edit-form";
import { requireCurator } from "~/lib/auth/require-curator.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { publicPositionStatuses } from "~/lib/organizations/types";
import { getLogoFile, getOrderedPhotoUpload } from "~/lib/submissions/files";
import {
  getCuratorSubmission,
  getSubmissionLogo,
  getSubmissionPhotos,
  reconcileSubmissionPhotos,
  removeOrganizationLogo,
  updateCuratorOrganization,
  uploadOrganizationLogo,
} from "~/lib/submissions/submissions.server";
import { submissionFormFromFormData, validateSubmission } from "~/lib/submissions/validation";

import type { Route } from "./+types/review.$id.edit";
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

  if (!submission) {
    throw new Response("Not found", { headers, status: 404 });
  }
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
  const orderedPhotos = getOrderedPhotoUpload(formData);

  if (orderedPhotos.error || !orderedPhotos.data) {
    return data(
      { errors: { form: orderedPhotos.error }, values: undefined },
      { headers, status: 400 },
    );
  }

  const values = submissionFormFromFormData(formData);
  const validationErrors = validateSubmission(values, {
    organizationLegalForm: String(formData.get("organizationLegalForm") ?? ""),
    organizationType: String(formData.get("organizationType") ?? ""),
  });

  if (Object.keys(validationErrors).length > 0) {
    return data({ errors: validationErrors, values }, { headers, status: 400 });
  }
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
    : "none_disclosed";
  const publicPositionTextPt = String(formData.get("publicPositionTextPt") ?? "").trim() || null;
  const publicPositionTextEn = String(formData.get("publicPositionTextEn") ?? "").trim() || null;

  try {
    const submission = await updateCuratorOrganization(
      supabase,
      params.id,
      values,
      slug,
      acronym,
      publicPositionStatus,
      publicPositionTextPt,
      publicPositionTextEn,
      { syncShortDescription: true },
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

      return redirect(`${redirectPath}?${search}`, { headers });
    }

    return redirect(localizePath(locale, "/review"), { headers });
  } catch (err) {
    if (err instanceof Response) {
      throw err;
    }

    return data(
      {
        errors: { form: translate(locale, "Could not save changes. Please try again.") },
        values,
      },
      { headers, status: 500 },
    );
  }
}

export default function CuratorEditSubmission({ actionData, loaderData }: Route.ComponentProps) {
  const submission = {
    ...loaderData.submission,
    ...(actionData?.values ?? {}),
  };

  return (
    <CuratorEditForm
      errors={{
        ...(actionData?.errors ?? {}),
        form: actionData?.errors?.form ?? loaderData.errorMessage ?? undefined,
      }}
      logo={loaderData.logo}
      photos={loaderData.photos}
      submission={submission}
    />
  );
}
