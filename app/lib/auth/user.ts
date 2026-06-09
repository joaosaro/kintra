import type { User } from "@supabase/supabase-js";
import type { SupportedLocale } from "~/lib/i18n";

export const appRoles = ["member", "curator", "admin"] as const;

export type AppRole = (typeof appRoles)[number];

export type AuthUser = {
  avatarUrl: string | null;
  email: string;
  id: string;
  name: string;
  locale: SupportedLocale;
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
  locale: SupportedLocale = "pt",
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
    locale,
    role,
  };
}
