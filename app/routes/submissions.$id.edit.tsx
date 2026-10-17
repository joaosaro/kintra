import { data } from "react-router";

import { SubmissionForm } from "~/features/submissions/components/submission-form";
import { requireUser } from "~/lib/auth/require-user.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { noindexMeta } from "~/lib/seo";
import { handleSubmissionAction } from "~/lib/submissions/action.server";
import { getSubmissionLogo, getSubmissionPhotos } from "~/lib/submissions/media.server";
import { getSubmission } from "~/lib/submissions/submissions.server";

import type { Route } from "./+types/submissions.$id.edit";
import type { SubmissionErrors } from "~/lib/submissions/validation";

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [{ title: translate(locale, "Edit submission - Kintrae") }, noindexMeta];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const path = localizePath(locale, `/submissions/${params.id}/edit`);
  const { headers, supabase, user } = await requireUser(request, path);
  const submission = await getSubmission(supabase, user.id, params.id);

  if (!submission) {
    throw new Response("Not found", { headers, status: 404 });
  }

  if (submission.status !== "pending_review") {
    throw new Response("This submission is read-only.", {
      headers,
      status: 403,
    });
  }

  const [logo, photos] = await Promise.all([
    getSubmissionLogo(supabase, submission.logo, true),
    getSubmissionPhotos(supabase, submission.id, true),
  ]);

  const searchParams = new URL(request.url).searchParams;
  const errorMessage = searchParams.get("error");
  const retryLogoUpload = searchParams.get("retryLogo") === "1";

  return data({ errorMessage, locale, logo, photos, retryLogoUpload, submission }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const path = localizePath(locale, `/submissions/${params.id}/edit`);
  const { headers, supabase, user } = await requireUser(request, path);

  try {
    return await handleSubmissionAction({
      formData: await request.formData(),
      headers,
      id: params.id,
      locale,
      supabase,
      user,
    });
  } catch (error) {
    if (error instanceof Response) {
      throw error;
    }

    return data(
      {
        errors: {
          form: translate(locale, "We could not update your submission. Please try again."),
        },
        values: undefined,
      },
      { headers, status: 500 },
    );
  }
}

export default function EditSubmission({ actionData, loaderData }: Route.ComponentProps) {
  const actionErrors = actionData?.errors as SubmissionErrors | undefined;

  return (
    <SubmissionForm
      errors={{
        ...(actionErrors ?? {}),
        form: actionErrors?.form ?? loaderData.errorMessage ?? undefined,
      }}
      logo={loaderData.logo}
      photos={loaderData.photos}
      retryLogoUpload={loaderData.retryLogoUpload}
      values={actionData?.values ?? loaderData.submission}
    />
  );
}
