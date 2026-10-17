import { data } from "react-router";

import { CommunityIdeaDetail } from "~/features/community-ideas/components/community-idea-detail";
import { isCuratorByUserId } from "~/lib/auth/require-curator.server";
import { requireUser } from "~/lib/auth/require-user.server";
import {
  addCommunityIdeaReply,
  addCommunityIdeaUpdate,
  deleteCommunityIdea,
  getCommunityIdeaDetail,
  joinCommunityIdea,
  leaveCommunityIdea,
  setCommunityIdeaMemberVisibility,
} from "~/lib/community-ideas/community-ideas.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { seoMeta } from "~/lib/seo";
import { createSupabaseServerClient } from "~/lib/supabase.server";

import type { Route } from "./+types/ideas.$slug";

const publicIdeaStatuses = new Set(["open", "launched", "paused"]);

export function meta({ loaderData, location, matches }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";
  const idea = loaderData?.idea;
  const place = idea ? [idea.neighborhood, idea.city].filter(Boolean).join(", ") : "";

  return seoMeta(
    { location, matches },
    {
      locale,
      title: `${idea?.title ?? translate(locale, "Community Ideas")} - Kintrae`,
      description:
        idea?.summary ||
        (place ? translate(locale, "Community idea in {{place}} on Kintrae.", { place }) : null),
      type: "article",
      // Drafts and ideas under review are only visible to their organizers.
      noindex: !idea || !publicIdeaStatuses.has(idea.status),
    },
  );
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const slug = params.slug;
  const searchParams = new URL(request.url).searchParams;
  const { headers, supabase } = createSupabaseServerClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const [idea, privilegedAccess] = await Promise.all([
    getCommunityIdeaDetail(supabase, slug, user?.id),
    user ? isCuratorByUserId(supabase, user.id) : Promise.resolve(false),
  ]);

  if (!idea) {
    throw new Response("Not found", { headers, status: 404 });
  }

  return data(
    {
      idea,
      isAuthenticated: Boolean(user),
      locale,
      postingError:
        searchParams.get("error") === "age-confirmation-required"
          ? "Confirm you are at least 18 before posting publicly."
          : null,
      privilegedAccess,
      userId: user?.id ?? null,
    },
    { headers },
  );
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const slug = params.slug;
  const { headers, supabase, user } = await requireUser(
    request,
    localizePath(locale, `/ideas/${slug}`),
  );
  const idea = await getCommunityIdeaDetail(supabase, slug, user.id);

  if (!idea) {
    throw new Response("Not found", { headers, status: 404 });
  }

  const formData = await request.formData();
  const intent = String(formData.get("intent") ?? "");

  if (intent === "join") {
    return joinCommunityIdea({ formData, headers, idea, locale, supabase, user });
  }

  if (intent === "set-visibility" && idea.viewerMembership) {
    return setCommunityIdeaMemberVisibility({
      formData,
      headers,
      idea,
      locale,
      supabase,
      userId: user.id,
    });
  }

  if (intent === "leave") {
    return leaveCommunityIdea({ headers, idea, locale, supabase, userId: user.id });
  }

  if (intent === "delete" && idea.createdBy === user.id) {
    return deleteCommunityIdea({ headers, idea, locale, supabase, userId: user.id });
  }

  if (intent === "add-update" && idea.createdBy === user.id) {
    return addCommunityIdeaUpdate({
      formData,
      headers,
      idea,
      locale,
      supabase,
      user,
    });
  }

  if (intent === "add-reply" && (idea.viewerMembership || idea.createdBy === user.id)) {
    return addCommunityIdeaReply({
      formData,
      headers,
      idea,
      locale,
      supabase,
      user,
    });
  }

  throw new Response("Forbidden", { headers, status: 403 });
}

export default function IdeaDetail({ loaderData }: Route.ComponentProps) {
  return (
    <CommunityIdeaDetail
      idea={loaderData.idea}
      isAuthenticated={loaderData.isAuthenticated}
      postingError={loaderData.postingError}
      privilegedAccess={loaderData.privilegedAccess}
      userId={loaderData.userId}
    />
  );
}
