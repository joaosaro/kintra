import { data } from "react-router";

import { SubmissionDetail } from "~/features/submissions/components/submission-detail";
import { requireUser } from "~/lib/auth/require-user.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { noindexMeta } from "~/lib/seo";
import { getSubmissionPhotos } from "~/lib/submissions/media.server";
import { getSubmission } from "~/lib/submissions/submissions.server";

import type { Route } from "./+types/submissions.$id";

export function meta({ data: loaderData }: Route.MetaArgs) {
  return [
    {
      title: loaderData?.submission.name
        ? `${loaderData.submission.name} submission - Kintrae`
        : "Submission - Kintrae",
    },
    noindexMeta,
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const path = localizePath(locale, `/submissions/${params.id}`);
  const { headers, supabase, user } = await requireUser(request, path);
  const submission = await getSubmission(supabase, user.id, params.id);

  if (!submission) {
    throw new Response("Not found", { headers, status: 404 });
  }

  const photos = await getSubmissionPhotos(supabase, submission.id, true);
  const search = new URL(request.url).searchParams;
  const message = search.has("submitted")
    ? translate(locale, "Your submission is now under review.")
    : search.has("updated")
      ? translate(locale, "Your submission has been updated.")
      : null;

  return data({ message, photos, submission }, { headers });
}

export default function Submission({ loaderData }: Route.ComponentProps) {
  return (
    <SubmissionDetail
      message={loaderData.message}
      photos={loaderData.photos}
      submission={loaderData.submission}
    />
  );
}
