import { data, redirect } from "react-router";

import { CuratorEditForm } from "~/features/review/components/curator-edit-form";
import { isCurator } from "~/lib/auth/require-curator.server";
import { requireUser } from "~/lib/auth/require-user.server";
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
  updateOwnedOrganization,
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
  const { headers, supabase, user } = await requireUser(
    request,
    localizePath(locale, `/organizations/${params.slug}/edit`),
  );
  const curatorAccess = await isCurator(supabase);
  const submission = await getApprovedOrganizationBySlug(supabase, params.slug);

  if (!submission) {
    throw new Response("Not found", { headers, status: 404 });
  }

  const ownerAccess = curatorAccess
    ? false
    : await supabase
        .from("organizations")
        .select("owner_user_id")
        .eq("id", submission.id)
        .maybeSingle()
        .then(({ data: ownership }) => ownership?.owner_user_id === user.id);

  if (!curatorAccess && !ownerAccess) {
    throw new Response("Forbidden", { headers, status: 403 });
  }
  const [logo, photos] = curatorAccess
    ? await Promise.all([
        getSubmissionLogo(supabase, submission.logo, true),
        getSubmissionPhotos(supabase, submission.id, true),
      ])
    : [null, []];
  const errorMessage = new URL(request.url).searchParams.get("error");

  return data(
    { curatorAccess, errorMessage, locale, logo, ownerAccess, photos, submission },
    { headers },
  );
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const editPath = localizePath(locale, `/organizations/${params.slug}/edit`);
  const { headers, supabase, user } = await requireUser(request, editPath);
  const curatorAccess = await isCurator(supabase);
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
    : "none_disclosed";
  const publicPositionTextPt = String(formData.get("publicPositionTextPt") ?? "").trim() || null;
  const publicPositionTextEn = String(formData.get("publicPositionTextEn") ?? "").trim() || null;

  try {
    const submission = await getApprovedOrganizationBySlug(supabase, params.slug);

    if (!submission) {
      throw new Response("Organization not found.", { headers, status: 404 });
    }

    const ownerAccess = curatorAccess
      ? false
      : await supabase
          .from("organizations")
          .select("owner_user_id")
          .eq("id", submission.id)
          .maybeSingle()
          .then(({ data: ownership }) => ownership?.owner_user_id === user.id);

    if (!curatorAccess && !ownerAccess) {
      throw new Response("Forbidden", { headers, status: 403 });
    }

    const updated = curatorAccess
      ? await updateCuratorOrganization(
          supabase,
          submission.id,
          values,
          slug,
          acronym,
          publicPositionStatus,
          publicPositionTextPt,
          publicPositionTextEn,
        )
      : await updateOwnedOrganization(supabase, submission.id, values);

    if (!updated) {
      throw new Response("Organization not found or no longer editable.", {
        headers,
        status: 404,
      });
    }

    const logoFile = curatorAccess ? getLogoFile(formData) : null;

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

    const photoErrors = curatorAccess
      ? await getSubmissionPhotos(supabase, updated.id).then((existingPhotos) =>
          reconcileSubmissionPhotos(
            supabase,
            user.id,
            updated.id,
            orderedPhotos.data,
            existingPhotos,
          ),
        )
      : [];

    if (photoErrors.length > 0) {
      const search = new URLSearchParams({ error: photoErrors[0] });

      return redirect(`${editPath}?${search}`, { headers });
    }

    const profileSlug = updated.slug ?? params.slug;

    return redirect(localizePath(locale, `/organizations/${profileSlug}`), { headers });
  } catch (err) {
    if (err instanceof Response) {
      throw err;
    }

    console.error("Unable to save organization changes.", err);
    const formError =
      curatorAccess && err instanceof Error
        ? err.message
        : translate(locale, "Could not save changes. Please try again.");

    return data(
      {
        errors: { form: formError },
        values,
      },
      { headers, status: 500 },
    );
  }
}

export default function OrganizationEditRoute({ actionData, loaderData }: Route.ComponentProps) {
  const cancelPath = `/organizations/${loaderData.submission.slug ?? ""}`;
  const submission = {
    ...loaderData.submission,
    ...(actionData?.values ?? {}),
  };

  return (
    <CuratorEditForm
      canEditModeration={loaderData.curatorAccess}
      canManageMedia={loaderData.curatorAccess}
      cancelPath={cancelPath}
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
