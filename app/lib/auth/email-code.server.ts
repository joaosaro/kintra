import { isNewRegistration } from "~/lib/auth/registration";
import { notifyUserRegistration } from "~/lib/notifications/admin-notifications.server";

import type { AuthError, SupabaseClient } from "@supabase/supabase-js";
import type { EmailCodeFailureReason } from "~/lib/auth/email-code";
import type { SupportedLocale } from "~/lib/i18n";

type EmailCodeResult<T = object> =
  | ({ ok: true } & T)
  | { ok: false; reason: EmailCodeFailureReason };

function toFailureReason(
  error: AuthError,
  fallback: EmailCodeFailureReason,
): EmailCodeFailureReason {
  if (
    error.status === 429 ||
    error.code === "over_email_send_rate_limit" ||
    error.code === "over_request_rate_limit"
  ) {
    return "rate_limited";
  }

  if (error.code === "email_address_invalid") {
    return "invalid_email";
  }

  if (error.code === "otp_expired" || error.status === 403) {
    return "invalid_code";
  }

  return fallback;
}

/**
 * Sends a 6-digit sign-in code. Sign-in and registration are the same flow, so
 * the response never reveals whether the address already has an account.
 */
export async function requestEmailCode(
  supabase: SupabaseClient,
  email: string,
  locale: SupportedLocale,
): Promise<EmailCodeResult> {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    // `locale` only seeds the profile of a new account; existing users keep theirs.
    options: { data: { locale }, shouldCreateUser: true },
  });

  if (error) {
    console.error("Email sign-in code request failed", {
      code: error.code,
      name: error.name,
      status: error.status,
    });

    return { ok: false, reason: toFailureReason(error, "unavailable") };
  }

  return { ok: true };
}

/** Verifies the code, which stores the session in the request's auth cookies. */
export async function verifyEmailCode(
  supabase: SupabaseClient,
  email: string,
  code: string,
): Promise<EmailCodeResult<{ newUser: boolean }>> {
  const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: "email" });

  if (error || !data.user) {
    return { ok: false, reason: error ? toFailureReason(error, "unavailable") : "unavailable" };
  }

  const newUser = isNewRegistration(data.user);

  if (newUser) {
    await notifyUserRegistration(data.user);
  }

  return { newUser, ok: true };
}
