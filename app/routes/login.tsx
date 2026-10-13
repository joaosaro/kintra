import { useTranslation } from "react-i18next";
import { data, Link, redirect } from "react-router";

import { Wordmark } from "~/components/brand";
import { LegalLinks } from "~/features/legal/components/legal-links";
import { getSafeReturnPath } from "~/lib/auth/redirects";
import { normalizeLocale, translate } from "~/lib/i18n";
import { useLocalizedPath } from "~/lib/i18n-react";
import { createSupabaseServerClient } from "~/lib/supabase.server";

import * as styles from "./login.css";

import type { Route } from "./+types/login";

const errorMessages = {
  missing_oauth_code: "We did not receive the information needed to sign you in. Please try again.",
  oauth_callback_failed: "We could not complete your sign-in. Please try again.",
  oauth_cancelled: "Sign-in was cancelled. Choose an account to continue.",
  oauth_start_failed: "Sign-in is not available right now. Please try again later.",
} as const;

export function meta({ loaderData }: Route.MetaArgs) {
  const locale = normalizeLocale(loaderData?.locale) ?? "pt";

  return [
    { title: translate(locale, "Sign in - Kintrae") },
    {
      name: "description",
      content: translate(locale, "Sign in to Kintrae with your Google or Discord account."),
    },
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const requestUrl = new URL(request.url);
  const next = getSafeReturnPath(requestUrl.searchParams.get("next"));
  const { headers, supabase } = createSupabaseServerClient(request);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    return redirect(next, { headers });
  }

  const errorCode = requestUrl.searchParams.get("error") ?? "";

  return data(
    {
      errorMessage:
        errorCode in errorMessages
          ? translate(locale, errorMessages[errorCode as keyof typeof errorMessages])
          : null,
      locale,
      next,
    },
    { headers },
  );
}

export default function Login({ loaderData }: Route.ComponentProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const search = new URLSearchParams({ next: loaderData.next });

  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="login-title">
        <Link className={styles.logo} to={localizedPath("/")} aria-label={t("Kintrae home")}>
          <Wordmark size={34} />
        </Link>
        <div className={styles.content}>
          <p className={styles.eyebrow}>{t("Your local network")}</p>
          <h1 className={styles.title} id="login-title">
            {t("Sign in to Kintrae")}
          </h1>
          <p className={styles.description}>
            {t(
              "Use your Google or Discord account to save organizations and take part in local communities.",
            )}
          </p>
          {loaderData.errorMessage ? (
            <p className={styles.error} role="alert">
              {loaderData.errorMessage}
            </p>
          ) : null}
          <a className={styles.google} href={`/auth/google?${search.toString()}`}>
            <span className={styles.googleMark} aria-hidden="true">
              G
            </span>
            {t("Continue with Google")}
          </a>
          <a className={styles.discord} href={`/auth/discord?${search.toString()}`}>
            <span className={styles.discordMark} aria-hidden="true">
              D
            </span>
            {t("Continue with Discord")}
          </a>
          <p className={styles.privacy}>
            {t("Kintrae receives your name, email, and profile photo from the account you choose.")}
          </p>
          <LegalLinks pages={["privacy", "legal-notice"]} />
          <Link className={styles.back} to={localizedPath("/")}>
            {t("Back to map")}
          </Link>
        </div>
      </section>
    </main>
  );
}
