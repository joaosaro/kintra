import { data } from "react-router";
import type { Route } from "./+types/submissions.new";
import { SubmissionForm } from "~/features/submissions/components/submission-form";
import { requireUser } from "~/lib/auth/require-user.server";
import { handleSubmissionAction } from "~/lib/submissions/action.server";

export function meta() {
  return [{ title: "Submit a community group or initiative - Kintra" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const { headers } = await requireUser(request, "/submissions/new");
  return data({}, { headers });
}

export async function action({ request }: Route.ActionArgs) {
  const { headers, supabase, user } = await requireUser(
    request,
    "/submissions/new",
  );
  try {
    return await handleSubmissionAction({
      formData: await request.formData(),
      headers,
      supabase,
      user,
    });
  } catch (error) {
    if (error instanceof Response) throw error;
    return data(
      {
        errors: { form: "We could not save your draft. Please try again." },
        values: undefined,
      },
      { headers, status: 500 },
    );
  }
}

export default function NewSubmission({ actionData }: Route.ComponentProps) {
  return (
    <SubmissionForm
      errors={actionData?.errors}
      values={actionData?.values}
    />
  );
}
