import { data } from "react-router";

import { SubmissionsList } from "~/features/submissions/components/submissions-list";
import { requireUser } from "~/lib/auth/require-user.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { noindexMeta } from "~/lib/seo";
import { listSubmissions } from "~/lib/submissions/submissions.server";

import type { Route } from "./+types/submissions";

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [{ title: translate(locale, "My submissions - Kintrae") }, noindexMeta];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase, user } = await requireUser(
    request,
    localizePath(locale, "/submissions"),
  );

  const submissions = await listSubmissions(supabase, user.id);

  return data({ locale, submissions }, { headers });
}

export default function Submissions({ loaderData }: Route.ComponentProps) {
  return <SubmissionsList submissions={loaderData.submissions} />;
}
