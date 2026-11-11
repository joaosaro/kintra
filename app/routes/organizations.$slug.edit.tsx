import { data, redirect } from "react-router";

import { OrganizationEditForm } from "~/features/review/components/organization-edit-form";
import { requireUser } from "~/lib/auth/require-user.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { getArchivableOrganization } from "~/lib/organizations/archive.server";
import { noindexMeta } from "~/lib/seo";
import {
  loadOrganizationEditState,
  saveOrganizationEditState,
} from "~/lib/submissions/edit.server";

import type { Route } from "./+types/organizations.$slug.edit";

export function meta({ loaderData }: Route.MetaArgs) {
  const name = loaderData?.submission?.name;

  return [{ title: name ? `Edit: ${name} - Kintrae` : "Edit organization - Kintrae" }, noindexMeta];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase, user } = await requireUser(
    request,
    localizePath(locale, `/organizations/${params.slug}/edit`),
  );
  const result = await loadOrganizationEditState({
    requestUrl: request.url,
    slug: params.slug,
    supabase,
    userId: user.id,
  });

  if (result.kind === "not_found") {
    throw new Response("Not found", { headers, status: 404 });
  }

  if (result.kind === "forbidden") {
    throw new Response("Forbidden", { headers, status: 403 });
  }

  // Only spaces and initiatives can be disabled; umbrella organizations share this edit page.
  const canDisable =
    result.curatorAccess && (await getArchivableOrganization(supabase, params.slug)) !== null;

  return data(
    {
      canDisable,
      curatorAccess: result.curatorAccess,
      errorMessage: result.errorMessage,
      locale,
      logo: result.logo,
      photos: result.photos,
      submission: result.submission,
    },
    { headers },
  );
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const editPath = localizePath(locale, `/organizations/${params.slug}/edit`);
  const { headers, supabase, user } = await requireUser(request, editPath);
  const formData = await request.formData();

  try {
    const result = await saveOrganizationEditState({
      formData,
      slug: params.slug,
      supabase,
      user,
    });

    if (result.kind === "not_found") {
      throw new Response("Organization not found or no longer editable.", {
        headers,
        status: 404,
      });
    }

    if (result.kind === "forbidden") {
      throw new Response("Forbidden", { headers, status: 403 });
    }

    if (result.kind === "validation_error") {
      return data({ errors: result.errors, values: result.values }, { headers, status: 400 });
    }

    if (result.kind === "redirect_back") {
      const search = new URLSearchParams({ error: result.error });

      return redirect(`${editPath}?${search}`, { headers });
    }

    return redirect(localizePath(locale, `/organizations/${result.redirectSlug}`), { headers });
  } catch (err) {
    if (err instanceof Response) {
      throw err;
    }

    console.error("Unable to save organization changes.", err);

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
  const submission = {
    ...loaderData.submission,
    ...(actionData?.values ?? {}),
  };

  return (
    <OrganizationEditForm
      canEditDisclosures
      canEditEntityType={false}
      canEditModeration={loaderData.curatorAccess}
      disablePath={
        loaderData.canDisable && loaderData.submission.slug
          ? `/organizations/${loaderData.submission.slug}/disable`
          : undefined
      }
      canManageMedia
      cancelPath={cancelPath}
      errors={{
        ...(actionData?.errors ?? {}),
        form: actionData?.errors?.form ?? loaderData.errorMessage ?? undefined,
      }}
      logo={loaderData.logo}
      photos={loaderData.photos}
      showSubmissionContext={false}
      submission={submission}
    />
  );
}
