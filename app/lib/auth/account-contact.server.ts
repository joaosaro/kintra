import { defaultLocale, normalizeLocale, type SupportedLocale } from "~/lib/i18n";
import { createSupabaseAdminClient } from "~/lib/supabase.server";

export type AccountContact = {
  displayName: string | null;
  email: string;
  locale: SupportedLocale;
};

// Curators act with their own client, which cannot read another user's account,
// so reviews and owner changes use this narrow service-role read of one user's
// email, display name and locale. Returns null and logs when it cannot be read.
export async function loadAccountContact(userId: string): Promise<AccountContact | null> {
  try {
    const admin = createSupabaseAdminClient();
    const [userResult, profileResult] = await Promise.all([
      admin.auth.admin.getUserById(userId),
      admin.from("profiles").select("display_name, locale").eq("id", userId).maybeSingle(),
    ]);
    const email = userResult.data.user?.email;

    if (userResult.error || !email) {
      console.warn("Unable to load account contact.", { error: userResult.error, userId });

      return null;
    }

    const displayName = profileResult.data?.display_name;

    return {
      displayName:
        typeof displayName === "string" && displayName.trim() ? displayName.trim() : null,
      email,
      locale: normalizeLocale(profileResult.data?.locale) ?? defaultLocale,
    };
  } catch (error) {
    console.warn("Unable to load account contact.", { error, userId });

    return null;
  }
}
