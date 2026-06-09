import { redirect } from "react-router";
import type { Route } from "./+types/submissions.$id.delete";
import { requireUser } from "~/lib/auth/require-user.server";
import {
  deleteDraft,
  getSubmission,
} from "~/lib/submissions/submissions.server";

export async function action({ params, request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    throw new Response("Method not allowed", {
      headers: { Allow: "POST" },
      status: 405,
    });
  }
  const path = `/submissions/${params.id}`;
  const { headers, supabase, user } = await requireUser(request, path);
  const submission = await getSubmission(supabase, user.id, params.id);
  if (!submission) throw new Response("Not found", { headers, status: 404 });
  if (submission.status !== "draft") {
    throw new Response("This submission cannot be deleted.", {
      headers,
      status: 403,
    });
  }
  await deleteDraft(supabase, user.id, params.id);
  return redirect("/submissions?deleted=1", { headers });
}

export function loader() {
  throw new Response("Method not allowed", {
    headers: { Allow: "POST" },
    status: 405,
  });
}
