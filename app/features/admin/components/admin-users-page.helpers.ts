import type { AdminDirectoryRoleFilter } from "~/lib/admin/types";
import type { SupportedLocale } from "~/lib/i18n";
import type en from "~/locales/en";

export function roleTranslationKey(role: AdminDirectoryRoleFilter): keyof typeof en {
  if (role === "all") {
    return "All roles";
  }

  if (role === "admin") {
    return "Admin";
  }

  if (role === "curator") {
    return "Curator";
  }

  return "Member";
}

export function formatDate(locale: SupportedLocale, value: string | null, includeTime = false) {
  if (!value) {
    return "-";
  }

  return new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    ...(includeTime ? { timeStyle: "short" as const } : {}),
  }).format(new Date(value));
}
