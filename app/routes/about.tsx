import { AboutPage } from "~/features/about/components/about-page";
import { requireUser } from "~/lib/auth/require-user.server";
import { toAuthUser } from "~/lib/auth/user";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { getSupportFeedback, sendSupportEmail } from "~/lib/support/support.server";
import { listPublicTeamMemberConnections } from "~/lib/team/current-team.server";
import {
  createTeamJoinRequest,
  getTeamJoinFeedback,
  sendTeamJoinContactEmail,
} from "~/lib/team/team-join.server";

import type { Route } from "./+types/about";

type AboutTab = "what-is-it" | "join" | "faqs" | "manifesto" | "support";

const currentTeamMemberId = "fa857b2c-6e83-4388-96c7-b50f524ec169";

function parseAboutTab(value: string | null): AboutTab {
  return value === "join" || value === "faqs" || value === "manifesto" || value === "support"
    ? value
    : "what-is-it";
}

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [
    { title: translate(locale, "About - Kintrae") },
    {
      name: "description",
      content: translate(locale, "About Kintrae's purpose and values."),
    },
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const searchParams = new URL(request.url).searchParams;
  const tab = searchParams.get("tab");

  return {
    feedback:
      tab === "support"
        ? getSupportFeedback(locale, searchParams)
        : getTeamJoinFeedback(locale, searchParams),
    locale,
    tab: parseAboutTab(tab),
    teamConnections: await listPublicTeamMemberConnections(currentTeamMemberId),
  };
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const formData = await request.formData();

  if (formData.get("intent") === "email-contact") {
    return sendTeamJoinContactEmail({ formData, locale });
  }

  if (formData.get("intent") === "support-contact") {
    const supportReturnPath = `${localizePath(locale, "/about")}?tab=support`;
    const { headers, user } = await requireUser(request, supportReturnPath);

    return sendSupportEmail({ formData, headers, locale, sender: toAuthUser(user) });
  }

  const returnPath = `${localizePath(locale, "/about")}?tab=join`;
  const { headers, supabase, user } = await requireUser(request, returnPath);

  return createTeamJoinRequest({
    formData,
    headers,
    locale,
    supabase,
    userId: user.id,
  });
}

export default function About({ loaderData }: Route.ComponentProps) {
  return (
    <AboutPage
      feedback={loaderData.feedback}
      tab={loaderData.tab}
      teamConnections={loaderData.teamConnections}
    />
  );
}
