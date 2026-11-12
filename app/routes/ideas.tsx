import { data } from "react-router";

import { CommunityIdeasPage } from "~/features/community-ideas/components/community-ideas-page";
import { categoryKeySet, loadPublicCategories } from "~/lib/categories/categories.server";
import {
  listCommunityIdeas,
  parseCommunityIdeaFilters,
} from "~/lib/community-ideas/community-ideas.server";
import { normalizeLocale, translate } from "~/lib/i18n";
import { seoMeta } from "~/lib/seo";
import { createSupabaseServerClient } from "~/lib/supabase.server";

import type { Route } from "./+types/ideas";

export function meta({ loaderData, location, matches }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return seoMeta(
    { location, matches },
    {
      locale,
      title: translate(locale, "Community Ideas - Kintrae"),
      description: translate(
        locale,
        "Start or join community ideas in the Lisbon Metropolitan Area.",
      ),
    },
  );
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = createSupabaseServerClient(request);
  const filters = parseCommunityIdeaFilters(
    request,
    categoryKeySet(await loadPublicCategories().catch(() => [])),
  );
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
