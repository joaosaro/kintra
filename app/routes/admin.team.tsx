import { data, redirect } from "react-router";

import { AdminTeamPage } from "~/features/admin/components/admin-team-page";
import { requireAdmin } from "~/lib/auth/require-admin.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { noindexMeta } from "~/lib/seo";
import { listTeamJoinRequests, updateTeamJoinRequestStatus } from "~/lib/team/team-join.server";

import type { Route } from "./+types/admin.team";
import type { SupportedLocale } from "~/lib/i18n";
import type { TeamJoinStatus } from "~/lib/team/team-join";

function buildAdminTeamPath(locale: SupportedLocale, options: { error?: string; notice?: string }) {
  const search = new URLSearchParams();

  if (options.notice) {
    search.set("notice", options.notice);
  }

  if (options.error) {
    search.set("error", options.error);
  }

  const path = localizePath(locale, "/admin/team");
  const serialized = search.toString();

  return serialized ? `${path}?${serialized}` : path;
}

function getAdminTeamFeedback(locale: SupportedLocale, searchParams: URLSearchParams) {
  const notice = searchParams.get("notice");
  const error = searchParams.get("error");

  if (notice === "status-updated") {
    return {
      message: translate(locale, "Team request updated."),
      tone: "success" as const,
    };
  }

  if (error === "missing-request") {
    return {
      message: translate(locale, "Choose a valid team request."),
      tone: "error" as const,
    };
  }

  if (error === "invalid-status") {
    return {
      message: translate(locale, "Choose a valid request status."),
      tone: "error" as const,
    };
  }

  if (error === "update-failed") {
    return {
      message: translate(locale, "Could not update the team request. Please try again."),
      tone: "error" as const,
    };
  }

  return null;
}

function parseTeamJoinStatus(value: string | null): TeamJoinStatus | null {
  return value === "new" || value === "contacted" || value === "closed" ? value : null;
}

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [
    { title: translate(locale, "Team requests - Kintrae") },
    {
      name: "description",
      content: translate(locale, "Review people who asked to collaborate on Kintrae."),
    },
    noindexMeta,
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const path = localizePath(locale, "/admin/team");
  const { headers, supabase } = await requireAdmin(request, path);
  const searchParams = new URL(request.url).searchParams;

  try {
    const joinRequests = await listTeamJoinRequests(supabase);

    return data(
      {
        feedback: getAdminTeamFeedback(locale, searchParams),
        joinRequests,
        locale,
      },
      { headers },
    );
  } catch {
    return data(
      {
        feedback: {
          message: translate(locale, "Could not load team requests. Please try again."),
          tone: "error" as const,
        },
        joinRequests: [],
        locale,
      },
      { headers, status: 500 },
    );
  }
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const path = localizePath(locale, "/admin/team");
  const { headers, supabase } = await requireAdmin(request, path);
  const formData = await request.formData();
  const requestId = String(formData.get("requestId") ?? "").trim();
  const status = parseTeamJoinStatus(String(formData.get("status") ?? ""));

  if (!requestId) {
    return redirect(buildAdminTeamPath(locale, { error: "missing-request" }), { headers });
  }

  if (!status) {
    return redirect(buildAdminTeamPath(locale, { error: "invalid-status" }), { headers });
  }

  try {
    await updateTeamJoinRequestStatus(supabase, requestId, status);
  } catch (error) {
    console.error("Team join request update failed", error);

    return redirect(buildAdminTeamPath(locale, { error: "update-failed" }), { headers });
  }

  return redirect(buildAdminTeamPath(locale, { notice: "status-updated" }), { headers });
}

export default function AdminTeam({ loaderData }: Route.ComponentProps) {
  return (
    <AdminTeamPage
      feedback={loaderData.feedback}
      joinRequests={loaderData.joinRequests}
      locale={loaderData.locale}
    />
  );
}
