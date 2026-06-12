import { data, redirect } from "react-router";

import { ReviewQueue } from "~/features/review/components/review-queue";
import { requireCurator } from "~/lib/auth/require-curator.server";
import { localizePath, normalizeLocale } from "~/lib/i18n";
import {
  approveSubmission,
  getSubmissionPhotos,
  listPendingSubmissions,
  rejectSubmission,
} from "~/lib/submissions/submissions.server";

import type { Route } from "./+types/review";

export function meta() {
  return [{ title: "Review queue - Kintra" }];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, "/review"),
  );
  const submissions = await listPendingSubmissions(supabase);
  const photoArrays = await Promise.all(
    submissions.map((s) => getSubmissionPhotos(supabase, s.id, true)),
  );
  const photosBySubmission = Object.fromEntries(
    submissions.map((s, i) => [s.id, photoArrays[i]]),
  );
  return data({ submissions, photosBySubmission }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, "/review"),
  );
  const formData = await request.formData();
  const id = String(formData.get("id") ?? "");
  const intent = formData.get("intent");

  try {
    if (intent === "approve") await approveSubmission(supabase, id);
    else if (intent === "reject") await rejectSubmission(supabase, id);
  } catch {
    // submission may have already been reviewed — just reload
  }

  return redirect(localizePath(locale, "/review"), { headers });
}

export default function Review({ loaderData }: Route.ComponentProps) {
  return (
    <ReviewQueue
      submissions={loaderData.submissions}
      photosBySubmission={loaderData.photosBySubmission}
    />
  );
}
