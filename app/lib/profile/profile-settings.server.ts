import { getAccountIdentity } from "~/lib/auth/user";
import { isUploadedFile } from "~/lib/submissions/files";
import { processImageUpload } from "~/lib/submissions/image-processing.server";

import { loadContactPreferences, saveContactPreferences } from "./contact-preferences.server";
import {
  AVATAR_BUCKET,
  AVATAR_SIZE,
  getOwnedAvatarObjectPath,
  normalizeDisplayName,
  parseProfileSettingsIntent,
  validateAvatarFile,
} from "./profile-settings";

import type { ContactPreferences } from "./contact-preferences";
import type { ProfileSettingsError, ProfileSettingsIntent } from "./profile-settings";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import type { AccountIdentity } from "~/lib/auth/user";
import type { ProcessedImage } from "~/lib/submissions/image-processing.server";

export type ProfileSettings = {
  account: AccountIdentity;
  avatarUrl: string | null;
  contactPreferences: ContactPreferences | null;
  email: string;
  name: string;
};

export type ProfileSettingsActionResult =
  | { error: ProfileSettingsError; ok: false }
  | { ok: true; saved: ProfileSettingsIntent };

type ProfileUpdate = {
  avatar_url?: string | null;
  display_name?: string;
};

function getSupabaseUrl() {
  return import.meta.env.VITE_SUPABASE_URL ?? "";
}

/** Mirrors the fallback used by private.handle_new_user when a profile is created. */
function getAccountDisplayName(user: User, account: AccountIdentity) {
  return account.name ?? (user.email ?? "").split("@")[0];
}

async function getCurrentAvatarUrl(supabase: SupabaseClient, userId: string) {
  const { data, error } = await supabase
    .from("profiles")
    .select("avatar_url")
    .eq("id", userId)
    .maybeSingle();

  if (error || !data) {
    throw new Error("Unable to load profile.");
  }

  return typeof data.avatar_url === "string" ? data.avatar_url : null;
}

async function uploadAvatar(supabase: SupabaseClient, userId: string, image: ProcessedImage) {
  const objectPath = `${userId}/${crypto.randomUUID()}.${image.extension}`;
  const storage = supabase.storage.from(AVATAR_BUCKET);
  const { error } = await storage.upload(objectPath, image.bytes, {
    cacheControl: "31536000",
    contentType: image.mimeType,
    upsert: false,
  });

  if (error) {
    return null;
  }

  return { objectPath, publicUrl: storage.getPublicUrl(objectPath).data.publicUrl };
}

async function removeOwnedAvatar(
  supabase: SupabaseClient,
  userId: string,
  avatarUrl: string | null,
) {
  const objectPath = getOwnedAvatarObjectPath(avatarUrl, getSupabaseUrl(), userId);

  if (!objectPath) {
    return;
  }

  const { error } = await supabase.storage.from(AVATAR_BUCKET).remove([objectPath]);

  if (error) {
    console.error("Unable to remove replaced avatar.", error);
  }
}

export async function getProfileSettings(
  supabase: SupabaseClient,
  user: User,
): Promise<ProfileSettings> {
  const { data, error } = await supabase
    .from("profiles")
    .select("avatar_url, display_name")
    .eq("id", user.id)
    .maybeSingle();

  if (error || !data) {
    throw new Error("Unable to load profile.");
  }

  const account = getAccountIdentity(user);

  return {
    account,
    avatarUrl: String(data.avatar_url ?? "").trim() || null,
    contactPreferences: await loadContactPreferences(supabase, user.id),
    email: user.email ?? "",
    name: String(data.display_name ?? "").trim() || getAccountDisplayName(user, account),
  };
}

export async function runProfileSettingsAction(
  supabase: SupabaseClient,
  user: User,
  formData: FormData,
): Promise<ProfileSettingsActionResult> {
  const intent = parseProfileSettingsIntent(formData.get("intent")) ?? "save";

  if (intent === "contactPreferences") {
    try {
      await saveContactPreferences(supabase, user.id, formData);
    } catch (error) {
      console.error("Contact preferences save failed.", error);

      return { error: "saveFailed", ok: false };
    }

    return { ok: true, saved: intent };
  }

  let previousAvatarUrl: string | null;

  try {
    previousAvatarUrl = await getCurrentAvatarUrl(supabase, user.id);
  } catch {
    return { error: "saveFailed", ok: false };
  }

  let update: ProfileUpdate;
  let uploadedObjectPath: string | null = null;

  if (intent === "useAccount") {
    const account = getAccountIdentity(user);

    update = {
      avatar_url: account.avatarUrl,
      display_name: getAccountDisplayName(user, account),
    };
  } else {
    const name = normalizeDisplayName(formData.get("displayName"));

    if (name.error) {
      return { error: name.error, ok: false };
    }

    update = { display_name: name.value };

    const avatar = formData.get("avatar");

    if (avatar && isUploadedFile(avatar) && avatar.size > 0) {
      const avatarError = validateAvatarFile(avatar);

      if (avatarError) {
        return { error: avatarError, ok: false };
      }

      let image: ProcessedImage;

      try {
        image = await processImageUpload(avatar, { square: AVATAR_SIZE });
      } catch {
        return { error: "avatarUnreadable", ok: false };
      }

      const uploaded = await uploadAvatar(supabase, user.id, image);

      if (!uploaded) {
        return { error: "saveFailed", ok: false };
      }

      uploadedObjectPath = uploaded.objectPath;
      update.avatar_url = uploaded.publicUrl;
    } else if (formData.get("removeAvatar") === "1") {
      update.avatar_url = null;
    }
  }

  const { error } = await supabase.from("profiles").update(update).eq("id", user.id);

  if (error) {
    console.error("Profile settings update failed", { error, userId: user.id });

    if (uploadedObjectPath) {
      await supabase.storage.from(AVATAR_BUCKET).remove([uploadedObjectPath]);
    }

    return { error: "saveFailed", ok: false };
  }

  if ("avatar_url" in update && update.avatar_url !== previousAvatarUrl) {
    await removeOwnedAvatar(supabase, user.id, previousAvatarUrl);
  }

  return { ok: true, saved: intent };
}
