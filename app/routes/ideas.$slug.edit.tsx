import { data } from "react-router";

import { CommunityIdeaForm } from "~/features/community-ideas/components/community-idea-form";
import { isCuratorByUserId } from "~/lib/auth/require-curator.server";
import { requireUser } from "~/lib/auth/require-user.server";
import {
  getCommunityIdeaDetail,
  updateCommunityIdea,
} from "~/lib/community-ideas/community-ideas.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { listLocationCityOptions } from "~/lib/locations/location-taxonomy.server";
import { noindexMeta } from "~/lib/seo";

import type { Route } from "./+types/ideas.$slug.edit";

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [{ title: translate(locale, "Edit community idea - Kintrae") }, noindexMeta];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const slug = params.slug;
  const { headers, supabase, user } = await requireUser(
    request,
    localizePath(locale, `/ideas/${slug}/edit`),
  );
  const [idea, privilegedAccess, locationOptions] = await Promise.all([
    getCommunityIdeaDetail(supabase, slug, user.id),
    isCuratorByUserId(supabase, user.id),
    listLocationCityOptions(supabase),
  ]);

  if (!idea) {
    throw new Response("Not found", { headers, status: 404 });
  }

  const ownerCanEdit =
    idea.createdBy === user.id && !["closed", "launched", "rejected"].includes(idea.status);

  if (!ownerCanEdit && !privilegedAccess) {
    throw new Response("Forbidden", { headers, status: 403 });
  }

  return data(
    {
      locale,
      locationOptions,
      values: {
        category: idea.category,
        city: idea.city,
        description: idea.description,
        ideaType: idea.ideaType,
        neighborhood: idea.neighborhood,
        organizerVisibility: idea.organizerVisibility,
        participationNeeds: idea.participationNeeds,
        summary: idea.summary,
        title: idea.title,
      },
    },
    { headers },
  );
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const slug = params.slug;
  const { headers, supabase, user } = await requireUser(
    request,
    localizePath(locale, `/ideas/${slug}/edit`),
  );
  const [idea, privilegedAccess] = await Promise.all([
    getCommunityIdeaDetail(supabase, slug, user.id),
    isCuratorByUserId(supabase, user.id),
  ]);

  if (!idea) {
    throw new Response("Not found", { headers, status: 404 });
  }

  const ownerCanEdit =
    idea.createdBy === user.id && !["closed", "launched", "rejected"].includes(idea.status);

  if (!ownerCanEdit && !privilegedAccess) {
    throw new Response("Forbidden", { headers, status: 403 });
  }

  const result = await updateCommunityIdea({
    formData: await request.formData(),
    headers,
    idea,
    locale,
    supabase,
  });

  return data(result, { headers, status: 400 });
}

export default function EditIdea({ actionData, loaderData }: Route.ComponentProps) {
  return (
    <CommunityIdeaForm
      errors={actionData?.errors}
      locationOptions={loaderData.locationOptions}
      mode="edit"
      values={actionData?.values ?? loaderData.values}
    />
  );
}
