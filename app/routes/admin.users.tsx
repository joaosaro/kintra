import { data } from "react-router";

import { AdminUsersPage } from "~/features/admin/components/admin-users-page";
import { getAdminUsersFeedback, handleAdminUsersAction } from "~/lib/admin/admin-users.server";
import {
  listAdminDirectoryUsers,
  listAdminRoleAudit,
  parseAdminDirectoryRoleFilter,
} from "~/lib/admin/admin.server";
import { requireAdmin } from "~/lib/auth/require-admin.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";
import { noindexMeta } from "~/lib/seo";

import type { Route } from "./+types/admin.users";

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [
    { title: translate(locale, "User administration - Kintrae") },
    {
      name: "description",
      content: translate(locale, "Manage registered users and role assignments."),
    },
    noindexMeta,
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const path = localizePath(locale, "/admin/users");
  const { headers, supabase, user } = await requireAdmin(request, path);
  const searchParams = new URL(request.url).searchParams;
  const query = searchParams.get("q")?.trim() ?? "";
  const role = parseAdminDirectoryRoleFilter(searchParams.get("role"));

  try {
    const [directoryUsers, auditEntries] = await Promise.all([
      listAdminDirectoryUsers(supabase, { query, role }),
      listAdminRoleAudit(supabase),
    ]);

    return data(
      {
        auditEntries,
        directoryUsers,
        feedback: getAdminUsersFeedback(locale, searchParams),
        filters: { query, role },
        currentUserId: user.id,
        locale,
      },
      { headers },
    );
  } catch (error) {
    const isSetupError = error instanceof Error && error.message.includes("not available");

    return data(
      {
        auditEntries: [],
        directoryUsers: [],
        feedback:
          getAdminUsersFeedback(locale, searchParams) ??
          (isSetupError
            ? {
                message: translate(
                  locale,
                  "Admin role management is unavailable until the admin role management migration is applied.",
                ),
                tone: "error" as const,
              }
            : null),
        filters: { query, role },
        currentUserId: user.id,
        locale,
      },
      { headers, status: isSetupError ? 200 : 500 },
    );
  }
}

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const path = localizePath(locale, "/admin/users");
  const { headers, supabase, user } = await requireAdmin(request, path);
  const formData = await request.formData();

  return handleAdminUsersAction({ formData, headers, locale, supabase, user });
}

export default function AdminUsers({ loaderData }: Route.ComponentProps) {
  return (
    <AdminUsersPage
      auditEntries={loaderData.auditEntries}
      directoryUsers={loaderData.directoryUsers}
      currentUserId={loaderData.currentUserId}
      feedback={loaderData.feedback}
      filters={loaderData.filters}
      locale={loaderData.locale}
    />
  );
}
