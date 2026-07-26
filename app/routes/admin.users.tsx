import { data, redirect } from "react-router";

import { AdminUsersPage } from "~/features/admin/components/admin-users-page";
import {
  deleteAdminDirectoryUser,
  listAdminDirectoryUsers,
  listAdminRoleAudit,
  parseAdminDirectoryRoleFilter,
  setAdminUserRole,
} from "~/lib/admin/admin.server";
import { requireAdmin } from "~/lib/auth/require-admin.server";
import { localizePath, normalizeLocale, translate } from "~/lib/i18n";

import type { Route } from "./+types/admin.users";

function buildAdminUsersPath(
  locale: "en" | "pt",
  options: {
    error?: string;
    notice?: string;
    query?: string;
    role?: string;
  },
) {
  const search = new URLSearchParams();

  if (options.query) {
    search.set("q", options.query);
  }

  if (options.role && options.role !== "all") {
    search.set("role", options.role);
  }

  if (options.notice) {
    search.set("notice", options.notice);
  }

  if (options.error) {
    search.set("error", options.error);
  }

  const serialized = search.toString();
  const path = localizePath(locale, "/admin/users");

  return serialized ? `${path}?${serialized}` : path;
}

function feedbackMessage(
  locale: "en" | "pt",
  searchParams: URLSearchParams,
): { message: string; tone: "error" | "success" } | null {
  const notice = searchParams.get("notice");
  const error = searchParams.get("error");

  if (notice === "role-updated") {
    return {
      message: translate(locale, "Role updated successfully."),
      tone: "success",
    };
  }

  if (notice === "user-deleted") {
    return {
      message: translate(locale, "User deleted successfully."),
      tone: "success",
    };
  }

  if (error === "invalid-role") {
    return {
      message: translate(locale, "Only member and curator roles can be assigned here."),
      tone: "error",
    };
  }

  if (error === "missing-user") {
    return {
      message: translate(locale, "Choose a valid user before changing a role."),
      tone: "error",
    };
  }

  if (error === "admin-target") {
    return {
      message: translate(locale, "Admin accounts cannot be edited"),
      tone: "error",
    };
  }

  if (error === "self-delete") {
    return {
      message: translate(locale, "You cannot delete your own account here."),
      tone: "error",
    };
  }

  if (error === "stale-role") {
    return {
      message: translate(locale, "That role was already set. Reloaded the latest data."),
      tone: "error",
    };
  }

  if (import.meta.env.DEV && error?.startsWith("update-failed:")) {
    return {
      message: error.slice("update-failed:".length),
      tone: "error",
    };
  }

  if (error === "update-failed") {
    return {
      message: translate(locale, "Could not update the role. Please try again."),
      tone: "error",
    };
  }

  if (error === "delete-unavailable") {
    return {
      message: translate(
        locale,
        "User deletion is unavailable until the service role key is configured.",
      ),
      tone: "error",
    };
  }

  if (error === "delete-failed") {
    return {
      message: translate(locale, "Could not delete the user. Please try again."),
      tone: "error",
    };
  }

  if (error === "admin-setup") {
    return {
      message: translate(
        locale,
        "Admin role management is unavailable until the admin role management migration is applied.",
      ),
      tone: "error",
    };
  }

  return null;
}

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [
    { title: translate(locale, "User administration - Kintrae") },
    {
      name: "description",
      content: translate(locale, "Manage registered users and role assignments."),
    },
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
        feedback: feedbackMessage(locale, searchParams),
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
          feedbackMessage(locale, searchParams) ??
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
  const intent = String(formData.get("intent") ?? "change-role");
  const query = String(formData.get("q") ?? "").trim();
  const role = parseAdminDirectoryRoleFilter(String(formData.get("role") ?? "all"));
  const targetUserId = String(formData.get("targetUserId") ?? "").trim();
  const nextRole = String(formData.get("nextRole") ?? "").trim();

  if (!targetUserId) {
    return redirect(buildAdminUsersPath(locale, { error: "missing-user", query, role }), {
      headers,
    });
  }

  if (intent === "delete-user") {
    if (targetUserId === user.id) {
      return redirect(buildAdminUsersPath(locale, { error: "self-delete", query, role }), {
        headers,
      });
    }

    try {
      await deleteAdminDirectoryUser(targetUserId);
    } catch (error) {
      console.error("Admin user delete failed", error);
      const message =
        error instanceof Error
          ? error.message
          : typeof error === "object" && error && "message" in error
            ? String(error.message)
            : "";
      const errorCode = message.includes("SUPABASE_SERVICE_ROLE_KEY")
        ? "delete-unavailable"
        : import.meta.env.DEV && message
          ? `update-failed:${message}`
          : "delete-failed";

      return redirect(buildAdminUsersPath(locale, { error: errorCode, query, role }), { headers });
    }

    return redirect(buildAdminUsersPath(locale, { notice: "user-deleted", query, role }), {
      headers,
    });
  }

  if (nextRole !== "member" && nextRole !== "curator") {
    return redirect(buildAdminUsersPath(locale, { error: "invalid-role", query, role }), {
      headers,
    });
  }

  try {
    await setAdminUserRole(supabase, targetUserId, nextRole);
  } catch (error) {
    console.error("Admin role update failed", error);
    const message =
      error instanceof Error
        ? error.message
        : typeof error === "object" && error && "message" in error
          ? String(error.message)
          : "";
    const errorCode = message.includes("Admin accounts cannot be edited")
      ? "admin-target"
      : message.includes("Role is already set")
        ? "stale-role"
        : message.includes("not available")
          ? "admin-setup"
          : import.meta.env.DEV && message
            ? `update-failed:${message}`
            : "update-failed";

    return redirect(buildAdminUsersPath(locale, { error: errorCode, query, role }), { headers });
  }

  return redirect(buildAdminUsersPath(locale, { notice: "role-updated", query, role }), {
    headers,
  });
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
