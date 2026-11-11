import i18next, { createInstance, type TOptions } from "i18next";
import { initReactI18next } from "react-i18next";
import { createCookie } from "react-router";

import en from "~/locales/en";
import pt from "~/locales/pt";

export const supportedLocales = ["pt", "en"] as const;

export type SupportedLocale = (typeof supportedLocales)[number];

export const defaultLocale: SupportedLocale = "pt";

export const localeLabels: Record<SupportedLocale, string> = {
  en: "English",
  pt: "Português",
};

export const localeCookie = createCookie("kintrae_locale", {
  httpOnly: true,
  maxAge: 60 * 60 * 24 * 365,
  path: "/",
  sameSite: "lax",
  secure: import.meta.env.PROD,
});

const resources = {
  en: { translation: en },
  pt: { translation: pt },
} as const;

export function normalizeLocale(value: unknown): SupportedLocale | null {
  // Cookie parsing can yield non-strings for malformed values (e.g. a raw "pt").
  if (typeof value !== "string" || !value) {
    return null;
  }
  const [base] = value.trim().toLowerCase().split(/[-_]/);

  return supportedLocales.includes(base as SupportedLocale) ? (base as SupportedLocale) : null;
}

export function localeFromPathname(pathname: string) {
  return normalizeLocale(pathname.split("/")[1]);
}

export function localizePath(locale: SupportedLocale, path: string) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const currentLocale = localeFromPathname(normalizedPath);

  if (currentLocale) {
    return normalizedPath.replace(/^\/[^/]+/, `/${locale}`);
  }

  return normalizedPath === "/" ? `/${locale}` : `/${locale}${normalizedPath}`;
}

export function unlocalizePath(path: string) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  return localeFromPathname(normalizedPath)
    ? normalizedPath.replace(/^\/[^/]+/, "") || "/"
    : normalizedPath;
}

function localeFromAcceptLanguage(value: string | null) {
  if (!value) {
    return null;
  }

  for (const entry of value.split(",")) {
    const locale = normalizeLocale(entry.split(";")[0]);

    if (locale) {
      return locale;
    }
  }

  return null;
}

type ResolveRequestLocaleOptions = {
  preferProfileLocale?: boolean;
  profileLocale?: string | null;
};

export async function resolveRequestLocale(
  request: Request,
  { preferProfileLocale = false, profileLocale }: ResolveRequestLocaleOptions = {},
) {
  const cookieLocale = normalizeLocale(await localeCookie.parse(request.headers.get("Cookie")));
  const normalizedProfileLocale = normalizeLocale(profileLocale);

  return (
    localeFromPathname(new URL(request.url).pathname) ??
    (preferProfileLocale
      ? (normalizedProfileLocale ?? cookieLocale)
      : (cookieLocale ?? normalizedProfileLocale)) ??
    localeFromAcceptLanguage(request.headers.get("Accept-Language")) ??
    defaultLocale
  );
}

export function createI18n(locale: SupportedLocale) {
  const instance = createInstance();
  void instance.use(initReactI18next).init({
    fallbackLng: "en",
    initAsync: false,
    interpolation: { escapeValue: false },
    lng: locale,
    resources,
    returnEmptyString: false,
    supportedLngs: [...supportedLocales],
  });

  return instance;
}

void i18next.use(initReactI18next).init({
  fallbackLng: "en",
  initAsync: false,
  interpolation: { escapeValue: false },
  lng: "en",
  resources,
  returnEmptyString: false,
  supportedLngs: [...supportedLocales],
});

export function translate(locale: SupportedLocale, key: keyof typeof en, options?: TOptions) {
  return i18next.getFixedT(locale)(key, options);
}

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: (typeof resources)["en"];
  }
}
