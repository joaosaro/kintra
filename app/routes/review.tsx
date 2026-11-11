import { data, redirect } from "react-router";

import { ReviewQueue } from "~/features/review/components/review-queue";
import { requireCurator } from "~/lib/auth/require-curator.server";
import { localizePath, normalizeLocale } from "~/lib/i18n";
import { noindexMeta } from "~/lib/seo";
import { getSiteUrl } from "~/lib/site-url.server";
import {
  handleReviewQueueIntent,
  listPendingSubmissionsWithPhotos,
} from "~/lib/submissions/review.server";

import type { Route } from "./+types/review";

export function meta() {
  return [{ title: "Review queue - Kintrae" }, noindexMeta];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(request, localizePath(locale, "/review"));
  const { photosBySubmission, submissions } = await listPendingSubmissionsWithPhotos(supabase);

  const disabled = new URL(request.url).searchParams.has("disabled");

  return data({ disabled, submissions, photosBySubmission }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(request, localizePath(locale, "/review"));
  await handleReviewQueueIntent(supabase, await request.formData(), getSiteUrl(request));

  return redirect(localizePath(locale, "/review"), { headers });
}

export default function Review({ loaderData }: Route.ComponentProps) {
  return (
    <ReviewQueue
      disabled={loaderData.disabled}
      submissions={loaderData.submissions}
      photosBySubmission={loaderData.photosBySubmission}
    />
  );
}
