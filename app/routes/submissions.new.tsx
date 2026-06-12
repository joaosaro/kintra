import { data } from "react-router";

import { SubmissionForm } from "~/features/submissions/components/submission-form";
import { requireUser } from "~/lib/auth/require-user.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { handleSubmissionAction } from "~/lib/submissions/action.server";

import type { Route } from "./+types/submissions.new";

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";
  return [
    {
      title: translate(
        locale,
        "Submit a community group or initiative - Kintra",
      ),
    },
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers } = await requireUser(
    request,
    localizePath(locale, "/submissions/new"),
  );

  return data({ locale }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase, user } = await requireUser(
    request,
    localizePath(locale, "/submissions/new"),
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

    return data(
      {
        errors: {
          form: translate(
            locale,
            "We could not save your draft. Please try again.",
          ),
        },
        values: undefined,
      },
      { headers, status: 500 },
    );
  }
}

export default function NewSubmission({ actionData }: Route.ComponentProps) {
  return (
    <SubmissionForm errors={actionData?.errors} values={actionData?.values} />
  );
}
