import { isAppRole } from "~/lib/auth/user";
import { createSupabaseAdminClient } from "~/lib/supabase.server";

import type { AdminDirectoryRoleFilter, AdminDirectoryUser, AdminRoleAuditEntry } from "./types";
import type { SupabaseClient } from "@supabase/supabase-js";

type RpcUserRow = {
  user_id: string;
  display_name: string | null;
  email: string | null;
  role: string;
  created_at: string;
  last_role_changed_at: string | null;
};

type RpcAuditRow = {
  id: string;
  target_user_id: string;
  target_display_name: string | null;
  target_email: string | null;
  previous_role: string;
  new_role: string;
  changed_by_user_id: string;
  changed_by_display_name: string | null;
  changed_by_email: string | null;
  created_at: string;
};

function isMissingAdminRoleManagement(error: unknown) {
  if (
    typeof error !== "object" ||
    error === null ||
    !("message" in error) ||
    typeof error.message !== "string"
  ) {
    return false;
  }

  return (
    error.message.includes("admin_list_users") ||
    error.message.includes("admin_list_role_change_audit") ||
    error.message.includes("admin_set_user_role") ||
    error.message.includes("role_change_audit")
  );
}

export function parseAdminDirectoryRoleFilter(value: string | null): AdminDirectoryRoleFilter {
  return value === "all" || isAppRole(value) ? value : "all";
}

export async function listAdminDirectoryUsers(
  supabase: SupabaseClient,
  options: { query: string; role: AdminDirectoryRoleFilter; limit?: number },
) {
  const { data, error } = await supabase.rpc("admin_list_users", {
    result_limit: options.limit ?? 50,
    role_filter: options.role === "all" ? null : options.role,
    search_query: options.query || null,
  });

  if (error) {
    if (isMissingAdminRoleManagement(error)) {
      throw new Error("Admin role management is not available.");
    }

    throw new Error("Unable to load users.");
  }

  return ((data ?? []) as RpcUserRow[]).map(
    (row): AdminDirectoryUser => ({
      createdAt: row.created_at,
      displayName: row.display_name?.trim() || row.email || "Unknown user",
      email: row.email ?? "",
      lastRoleChangedAt: row.last_role_changed_at,
      role: isAppRole(row.role) ? row.role : "member",
      userId: row.user_id,
    }),
  );
}

export async function listAdminRoleAudit(supabase: SupabaseClient, limit = 12) {
  const { data, error } = await supabase.rpc("admin_list_role_change_audit", {
    result_limit: limit,
  });

  if (error) {
    if (isMissingAdminRoleManagement(error)) {
      throw new Error("Admin role management is not available.");
    }

    throw new Error("Unable to load role changes.");
  }

  return ((data ?? []) as RpcAuditRow[]).flatMap((row): AdminRoleAuditEntry[] => {
    if (!isAppRole(row.previous_role) || !isAppRole(row.new_role)) {
      return [];
    }

    return [
      {
        changedByDisplayName: row.changed_by_display_name?.trim() || row.changed_by_email || "",
        changedByEmail: row.changed_by_email ?? "",
        changedByUserId: row.changed_by_user_id,
        createdAt: row.created_at,
        id: row.id,
        newRole: row.new_role,
        previousRole: row.previous_role,
        targetDisplayName: row.target_display_name?.trim() || row.target_email || "",
        targetEmail: row.target_email ?? "",
        targetUserId: row.target_user_id,
      },
    ];
  });
}

export async function setAdminUserRole(
  supabase: SupabaseClient,
  targetUserId: string,
  nextRole: "member" | "curator",
) {
  const { data: existingRole, error: existingRoleError } = await supabase
    .from("user_roles")
    .select("user_id, role")
    .eq("user_id", targetUserId)
    .maybeSingle();

  if (existingRoleError) {
    throw existingRoleError;
  }

  if (!existingRole) {
    throw new Error("User role not found");
  }

  if (!isAppRole(existingRole.role)) {
    throw new Error("Unable to update role.");
  }

  if (existingRole.role === "admin") {
    throw new Error("Admin accounts cannot be edited");
  }

  if (existingRole.role === nextRole) {
    throw new Error("Role is already set");
  }

  const { data, error } = await supabase
    .from("user_roles")
    .update({ role: nextRole })
    .eq("user_id", targetUserId)
    .eq("role", existingRole.role)
    .select("user_id, role, updated_at")
    .single();

  if (error) {
    throw error;
  }

  if (!data || !isAppRole(data.role)) {
    throw new Error("Unable to update role.");
  }

  return {
    changedAt: data.updated_at,
    role: data.role,
    userId: data.user_id,
  };
}

export async function deleteAdminDirectoryUser(targetUserId: string) {
  const admin = createSupabaseAdminClient();

  const { data: targetRole, error: targetRoleError } = await admin
    .from("user_roles")
    .select("role")
    .eq("user_id", targetUserId)
    .maybeSingle();

  if (targetRoleError) {
    throw targetRoleError;
  }

  if (!targetRole || !isAppRole(targetRole.role)) {
    throw new Error("User role not found");
  }

  const { error: auditDeleteError } = await admin
    .from("role_change_audit")
    .delete()
    .or(`target_user_id.eq.${targetUserId},changed_by_user_id.eq.${targetUserId}`);

  if (auditDeleteError) {
    throw auditDeleteError;
  }

  const { error } = await admin.auth.admin.deleteUser(targetUserId);

  if (error) {
    throw error;
  }
}
