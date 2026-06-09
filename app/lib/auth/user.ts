import type { User } from "@supabase/supabase-js";

export const appRoles = ["member", "curator", "admin"] as const;

export type AppRole = (typeof appRoles)[number];

export type AuthUser = {
  avatarUrl: string | null;
  email: string;
  id: string;
  name: string;
  role: AppRole;
};

function getStringMetadata(
  metadata: User["user_metadata"],
  key: string,
) {
  const value = metadata[key];
  return typeof value === "string" && value.trim() ? value : null;
}

export function isAppRole(value: unknown): value is AppRole {
  return appRoles.some((role) => role === value);
}

export function toAuthUser(
  user: User,
  role: AppRole = "member",
): AuthUser {
  const email = user.email ?? "";

  return {
    avatarUrl:
      getStringMetadata(user.user_metadata, "avatar_url") ??
      getStringMetadata(user.user_metadata, "picture"),
    email,
    id: user.id,
    name:
      getStringMetadata(user.user_metadata, "full_name") ??
      getStringMetadata(user.user_metadata, "name") ??
      email,
    role,
  };
}
