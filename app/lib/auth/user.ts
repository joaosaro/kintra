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

function getStringMetadata(metadata: User["user_metadata"], key: string) {
  const value = metadata[key];

  return typeof value === "string" && value.trim() ? value : null;
}

export type AccountIdentity = {
  avatarUrl: string | null;
  name: string | null;
};

export type ProfilePresentation = {
  avatarUrl: string | null;
  displayName: string | null;
};

/** Name and picture supplied by the sign-in provider (Google, Discord, …). */
export function getAccountIdentity(user: User): AccountIdentity {
  return {
    avatarUrl:
      getStringMetadata(user.user_metadata, "avatar_url") ??
      getStringMetadata(user.user_metadata, "picture"),
    name:
      getStringMetadata(user.user_metadata, "full_name") ??
      getStringMetadata(user.user_metadata, "name"),
  };
}

export function isAppRole(value: unknown): value is AppRole {
  return appRoles.some((role) => role === value);
}

export function toAuthUser(
  user: User,
  role: AppRole = "member",
  locale: SupportedLocale = "pt",
  profile: ProfilePresentation | null = null,
): AuthUser {
  const email = user.email ?? "";
  const account = getAccountIdentity(user);

  return {
    avatarUrl: profile ? profile.avatarUrl?.trim() || null : account.avatarUrl,
    email,
    id: user.id,
    name: profile?.displayName?.trim() || account.name || email,
    locale,
    role,
  };
}
