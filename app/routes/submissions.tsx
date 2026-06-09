import { data } from "react-router";
import type { Route } from "./+types/submissions";
import { SubmissionsList } from "~/features/submissions/components/submissions-list";
import { requireUser } from "~/lib/auth/require-user.server";
import { listSubmissions } from "~/lib/submissions/submissions.server";

export function meta() {
  return [{ title: "My submissions - Kintra" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  const { headers, supabase, user } = await requireUser(
    request,
    "/submissions",
  );
  const submissions = await listSubmissions(supabase, user.id);
  return data({ submissions }, { headers });
}

export default function Submissions({ loaderData }: Route.ComponentProps) {
  return <SubmissionsList submissions={loaderData.submissions} />;
}
