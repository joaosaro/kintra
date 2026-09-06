import { data } from "react-router";

import { CommunityIdeasPage } from "~/features/community-ideas/components/community-ideas-page";
import {
  listCommunityIdeas,
  parseCommunityIdeaFilters,
} from "~/lib/community-ideas/community-ideas.server";
import { normalizeLocale, translate } from "~/lib/i18n";
import { createSupabaseServerClient } from "~/lib/supabase.server";

import type { Route } from "./+types/ideas";

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [
    { title: translate(locale, "Community Ideas - Kintrae") },
    {
      name: "description",
      content: translate(locale, "Start or join community ideas in the Lisbon Metropolitan Area."),
    },
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = createSupabaseServerClient(request);
  const filters = parseCommunityIdeaFilters(request);
  const ideas = await listCommunityIdeas(supabase, {
    category: "all",
    ideaType: "all",
    query: "",
    status: "all",
  });

  return data({ filters, ideas, locale }, { headers });
}

export default function Ideas({ loaderData }: Route.ComponentProps) {
  return <CommunityIdeasPage filters={loaderData.filters} ideas={loaderData.ideas} />;
}
