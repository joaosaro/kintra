import { data } from "react-router";

import { IdeaReviewQueue } from "~/features/community-ideas/components/idea-review-queue";
import { requireCurator } from "~/lib/auth/require-curator.server";
import {
  listPendingCommunityIdeas,
  reviewCommunityIdea,
} from "~/lib/community-ideas/community-ideas.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { noindexMeta } from "~/lib/seo";

import type { Route } from "./+types/review.ideas";

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [{ title: translate(locale, "Idea review - Kintrae") }, noindexMeta];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase } = await requireCurator(
    request,
    localizePath(locale, "/review/ideas"),
  );
  const ideas = await listPendingCommunityIdeas(supabase);

  return data({ ideas, locale }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase, user } = await requireCurator(
    request,
    localizePath(locale, "/review/ideas"),
  );
  const formData = await request.formData();
  const ideaId = String(formData.get("ideaId") ?? "");
  const ideas = await listPendingCommunityIdeas(supabase);
  const idea = ideas.find((candidate) => candidate.id === ideaId);

  if (!idea) {
    throw new Response("Not found", { headers, status: 404 });
  }

  return reviewCommunityIdea({ formData, headers, idea, locale, reviewer: user, supabase });
}

export default function ReviewIdeas({ loaderData }: Route.ComponentProps) {
  return <IdeaReviewQueue ideas={loaderData.ideas} />;
}
