import { useTranslation } from "react-i18next";
import { data, Link, redirect, type ShouldRevalidateFunctionArgs } from "react-router";

import { Wordmark } from "~/components/brand";
import { EmailCodeForm } from "~/features/auth/components/email-code-form";
import { SubmitCommunityLoginPanel } from "~/features/auth/components/submit-community-login-panel";
import { LegalLinks } from "~/features/legal/components/legal-links";
import { isCompleteCode, isValidEmail, normalizeEmail } from "~/lib/auth/email-code";
import { requestEmailCode, verifyEmailCode } from "~/lib/auth/email-code.server";
import { parseLoginContext } from "~/lib/auth/login-context";
import { getSafeReturnPath } from "~/lib/auth/redirects";
import { normalizeLocale, translate } from "~/lib/i18n";
import { useLocalizedPath } from "~/lib/i18n-react";
import { isSameOriginRequest } from "~/lib/security/form-guard.server";
import { noindexMeta } from "~/lib/seo";
import { createSupabaseServerClient } from "~/lib/supabase.server";

import * as styles from "./login.css";

import type { Route } from "./+types/login";
import type { EmailCodeActionData } from "~/lib/auth/email-code";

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
      content: translate(locale, "Sign in to Kintrae with Google, Discord, or an email code."),
    },
    noindexMeta,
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
      context: parseLoginContext(requestUrl.searchParams.get("context")),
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

export async function action({ params, request }: Route.ActionArgs) {
  const locale = normalizeLocale(params.language) ?? "pt";
  const formData = await request.formData();
  const intent = formData.get("intent") === "verify_code" ? "verify_code" : "request_code";
  const email = normalizeEmail(String(formData.get("email") ?? ""));

  if (!isSameOriginRequest(request)) {
    return data<EmailCodeActionData>({ intent, ok: false, reason: "unavailable" }, { status: 403 });
  }

  if (!isValidEmail(email)) {
    return data<EmailCodeActionData>(
      { intent, ok: false, reason: "invalid_email" },
      { status: 400 },
    );
  }

  const { headers, supabase } = createSupabaseServerClient(request);

  if (intent === "request_code") {
    const result = await requestEmailCode(supabase, email, locale);

    return data<EmailCodeActionData>(
      result.ok ? { email, intent, ok: true } : { intent, ok: false, reason: result.reason },
      { headers, status: result.ok ? 200 : result.reason === "rate_limited" ? 429 : 400 },
    );
  }

  const code = String(formData.get("code") ?? "");

  if (!isCompleteCode(code)) {
    return data<EmailCodeActionData>(
      { intent, ok: false, reason: "invalid_code" },
      { headers, status: 400 },
    );
  }

  const result = await verifyEmailCode(supabase, email, code);

  return data<EmailCodeActionData>(
    result.ok
      ? {
          intent,
          newUser: result.newUser,
          next: getSafeReturnPath(String(formData.get("next") ?? "")),
          ok: true,
        }
      : { intent, ok: false, reason: result.reason },
    { headers, status: result.ok ? 200 : result.reason === "rate_limited" ? 429 : 400 },
  );
}

// The email form reloads the page itself after a successful code, so the
// loader's signed-in redirect must not race it.
export function shouldRevalidate({
  defaultShouldRevalidate,
  formData,
}: ShouldRevalidateFunctionArgs) {
  return formData?.has("intent") ? false : defaultShouldRevalidate;
}

export default function Login({ loaderData }: Route.ComponentProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const search = new URLSearchParams({ next: loaderData.next });

  if (loaderData.context) {
    search.set("context", loaderData.context);
  }
  const isSubmittingCommunity = loaderData.context === "submit-community";

  return (
    <main className={styles.page}>
      <section className={styles.card} aria-labelledby="login-title">
        <Link className={styles.logo} to={localizedPath("/")} aria-label={t("Kintrae home")}>
          <Wordmark size={34} />
        </Link>
        <div className={styles.content}>
          <p className={styles.eyebrow}>
            {isSubmittingCommunity ? t("Add a community") : t("Your local network")}
          </p>
          <h1 className={styles.title} id="login-title">
            {isSubmittingCommunity ? t("Sign in to add a community") : t("Sign in to Kintrae")}
          </h1>
          {isSubmittingCommunity ? (
            <SubmitCommunityLoginPanel />
          ) : (
            <p className={styles.description}>
              {t(
                "Sign in with Google, Discord, or a code sent to your email to save organizations and take part in local communities.",
              )}
            </p>
          )}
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
            {t("Google or Discord share your name, email, and profile photo with Kintrae.")}
          </p>
          <p className={styles.divider}>
            <span>{t("or use your email")}</span>
          </p>
          <EmailCodeForm next={loaderData.next} />
          <p className={styles.privacy}>
            {t(
              "We'll email you a 6-digit code. No password needed. Kintrae receives only your email address.",
            )}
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
