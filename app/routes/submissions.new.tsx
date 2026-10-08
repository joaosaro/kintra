import { data } from "react-router";

import { SubmissionForm } from "~/features/submissions/components/submission-form";
import { normalizeLocale, translate } from "~/lib/i18n";
import { handleSubmissionAction } from "~/lib/submissions/action.server";
import { createSupabaseServerClient } from "~/lib/supabase.server";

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
      title: translate(locale, "Submit a community or initiative - Kintrae"),
    },
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = createSupabaseServerClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const submitted = new URL(request.url).searchParams.has("submitted");

  return data({ isAuthenticated: Boolean(user), locale, submitted }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = createSupabaseServerClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();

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
      errors={actionData?.errors as SubmissionErrors | undefined}
      isAuthenticated={loaderData.isAuthenticated}
      submitted={loaderData.submitted}
      values={actionData?.values}
    />
  );
}
