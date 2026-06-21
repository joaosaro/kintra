import { redirect } from "react-router";

import { requireUser } from "~/lib/auth/require-user.server";
import { localizePath, normalizeLocale } from "~/lib/i18n";
import { deleteSubmission, getSubmission } from "~/lib/submissions/submissions.server";

import type { Route } from "./+types/submissions.$id.delete";

export async function action({ params, request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    throw new Response("Method not allowed", {
      headers: { Allow: "POST" },
      status: 405,
    });
  }
  const locale = normalizeLocale(params.language) ?? "pt";
  const path = localizePath(locale, `/submissions/${params.id}`);
  const { headers, supabase, user } = await requireUser(request, path);
  const submission = await getSubmission(supabase, user.id, params.id);

  if (!submission) {
    throw new Response("Not found", { headers, status: 404 });
  }

  if (submission.status !== "pending_review") {
    throw new Response("This submission cannot be deleted.", {
      headers,
      status: 403,
    });
  }

  await deleteSubmission(supabase, user.id, params.id);

  return redirect(`${localizePath(locale, "/submissions")}?deleted=1`, {
    headers,
  });
}

export function loader() {
  throw new Response("Method not allowed", {
    headers: { Allow: "POST" },
    status: 405,
  });
}
