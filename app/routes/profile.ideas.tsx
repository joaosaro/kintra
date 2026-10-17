import { data } from "react-router";

import { MyCommunityIdeasPage } from "~/features/community-ideas/components/my-community-ideas-page";
import { requireUser } from "~/lib/auth/require-user.server";
import { listMyCommunityIdeas } from "~/lib/community-ideas/community-ideas.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { noindexMeta } from "~/lib/seo";

import type { Route } from "./+types/profile.ideas";

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [{ title: translate(locale, "My ideas - Kintrae") }, noindexMeta];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase, user } = await requireUser(
    request,
    localizePath(locale, "/profile/ideas"),
  );
  const ideas = await listMyCommunityIdeas(supabase, user.id);

  return data({ ...ideas, locale }, { headers });
}

export default function ProfileIdeas({ loaderData }: Route.ComponentProps) {
  return <MyCommunityIdeasPage joined={loaderData.joined} owned={loaderData.owned} />;
}
