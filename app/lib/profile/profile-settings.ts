export const AVATAR_BUCKET = "avatars";

export const AVATAR_SIZE = 512;

export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

export const AVATAR_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export const MAX_DISPLAY_NAME_LENGTH = 80;

export const profileSettingsIntents = ["save", "useAccount", "contactPreferences"] as const;

export type ProfileSettingsIntent = (typeof profileSettingsIntents)[number];

export type ProfileSettingsError =
  | "avatarTooLarge"
  | "avatarType"
  | "avatarUnreadable"
  | "nameRequired"
  | "nameTooLong"
  | "saveFailed";

type FileLike = {
  size: number;
  type: string;
};

export function parseProfileSettingsIntent(value: unknown): ProfileSettingsIntent | null {
  return profileSettingsIntents.find((intent) => intent === value) ?? null;
}

export function normalizeDisplayName(
  value: unknown,
): { error: ProfileSettingsError; value: null } | { error: null; value: string } {
  const name = typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "";

  if (!name) {
    return { error: "nameRequired", value: null };
  }

  if (name.length > MAX_DISPLAY_NAME_LENGTH) {
    return { error: "nameTooLong", value: null };
  }

  return { error: null, value: name };
}

export function validateAvatarFile(file: FileLike): ProfileSettingsError | null {
  if (!AVATAR_TYPES.includes(file.type as never)) {
    return "avatarType";
  }

  if (file.size > MAX_AVATAR_BYTES) {
    return "avatarTooLarge";
  }

  return null;
}

/**
 * Returns the storage object path when `avatarUrl` points at a file in the
 * avatars bucket owned by `userId`, so replaced uploads can be cleaned up.
 * OAuth-provided URLs and other users' files return null.
 */
export function getOwnedAvatarObjectPath(
  avatarUrl: string | null | undefined,
  supabaseUrl: string,
  userId: string,
) {
  if (!avatarUrl) {
    return null;
  }

  const prefix = `${supabaseUrl.replace(/\/+$/, "")}/storage/v1/object/public/${AVATAR_BUCKET}/`;

  if (!avatarUrl.startsWith(prefix)) {
    return null;
  }

  const objectPath = decodeURIComponent(avatarUrl.slice(prefix.length).split(/[?#]/)[0]);
  const [folder, fileName, ...rest] = objectPath.split("/");

  return folder === userId && fileName && rest.length === 0 ? objectPath : null;
}
