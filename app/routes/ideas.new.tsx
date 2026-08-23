import { data } from "react-router";

import { CommunityIdeaForm } from "~/features/community-ideas/components/community-idea-form";
import { requireUser } from "~/lib/auth/require-user.server";
import { createCommunityIdea } from "~/lib/community-ideas/community-ideas.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";

import type { Route } from "./+types/ideas.new";

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [{ title: translate(locale, "Start a community idea - Kintrae") }];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers } = await requireUser(request, localizePath(locale, "/ideas/new"));

  return data({ locale }, { headers });
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const { headers, supabase, user } = await requireUser(
    request,
    localizePath(locale, "/ideas/new"),
  );
  const result = await createCommunityIdea({
    formData: await request.formData(),
    headers,
    locale,
    supabase,
    user,
  });

  return data(result, { headers, status: 400 });
}

export default function NewIdea({ actionData }: Route.ComponentProps) {
  return <CommunityIdeaForm errors={actionData?.errors} mode="create" values={actionData?.values} />;
}
