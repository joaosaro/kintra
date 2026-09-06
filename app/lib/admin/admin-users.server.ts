import { redirect } from "react-router";

import { isAppRole } from "~/lib/auth/user";
import { localizePath, translate } from "~/lib/i18n";

import {
  deleteAdminDirectoryUser,
  parseAdminDirectoryRoleFilter,
  setAdminUserRole,
} from "./admin.server";

import type { SupabaseClient } from "@supabase/supabase-js";

type AdminUsersPathOptions = {
  error?: string;
  notice?: string;
  query?: string;
  role?: string;
};

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  if (typeof error === "object" && error && "message" in error) {
    return String(error.message);
  }

  return "";
}

export function buildAdminUsersPath(locale: "en" | "pt", options: AdminUsersPathOptions) {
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

export function getAdminUsersFeedback(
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
      message: translate(locale, "Choose a valid role before updating the user."),
      tone: "error",
    };
  }

  if (error === "missing-user") {
    return {
      message: translate(locale, "Choose a valid user before changing a role."),
      tone: "error",
    };
  }

  if (error === "self-delete") {
    return {
      message: translate(locale, "You cannot delete your own account here."),
      tone: "error",
    };
  }

  if (error === "self-role") {
    return {
      message: translate(locale, "You cannot change your own role here."),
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
        "User deletion is unavailable until the Supabase service role or secret key is configured.",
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

export async function handleAdminUsersAction({
  formData,
  headers,
  locale,
  supabase,
  user,
}: {
  formData: FormData;
  headers: Headers;
  locale: "en" | "pt";
  supabase: SupabaseClient;
  user: { id: string };
}) {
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
      const message = getErrorMessage(error);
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

  if (!isAppRole(nextRole)) {
    return redirect(buildAdminUsersPath(locale, { error: "invalid-role", query, role }), {
      headers,
    });
  }

  if (targetUserId === user.id) {
    return redirect(buildAdminUsersPath(locale, { error: "self-role", query, role }), {
      headers,
    });
  }

  try {
    await setAdminUserRole(supabase, targetUserId, nextRole);
  } catch (error) {
    console.error("Admin role update failed", error);
    const message = getErrorMessage(error);
    const errorCode = message.includes("Cannot change your own role")
      ? "self-role"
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
