import { data } from "react-router";

import { SubmissionForm } from "~/features/submissions/components/submission-form";
import { requireUser } from "~/lib/auth/require-user.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { noindexMeta } from "~/lib/seo";
import { handleSubmissionAction } from "~/lib/submissions/action.server";

import type { Route } from "./+types/submissions.new";
import type { SubmissionErrors } from "~/lib/submissions/validation";

function describeError(error: unknown): string {
  if (error instanceof Error) {
    return `[dev] ${error.message}${error.cause ? ` (${describeError(error.cause)})` : ""}`;
  }

  return `[dev] ${JSON.stringify(error)}`;
}

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [
    {
      title: translate(locale, "Submit a community - Kintrae"),
    },
    noindexMeta,
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers } = await requireUser(request, localizePath(locale, "/submissions/new"), {
    context: "submit-community",
  });
  const submitted = new URL(request.url).searchParams.has("submitted");

  return data({ locale, submitted }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase, user } = await requireUser(
    request,
    localizePath(locale, "/submissions/new"),
    { context: "submit-community" },
  );

  try {
    return await handleSubmissionAction({
      formData: await request.formData(),
      headers,
      locale,
      supabase,
      user,
    });
  } catch (error) {
    if (error instanceof Response) {
      throw error;
    }

    console.error("Unable to submit contribution.", error);

    return data(
      {
        errors: {
          form: [
            translate(locale, "We could not submit your contribution. Please try again."),
            import.meta.env.DEV ? describeError(error) : "",
          ]
            .filter(Boolean)
            .join(" "),
        },
        values: undefined,
      },
      { headers, status: 500 },
    );
  }
}

export default function NewSubmission({ actionData, loaderData }: Route.ComponentProps) {
  return (
    <SubmissionForm
      stepped
      errors={actionData?.errors as SubmissionErrors | undefined}
      submitted={loaderData.submitted}
      values={actionData?.values}
    />
  );
}
