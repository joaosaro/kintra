export const EMAIL_CODE_LENGTH = 6;

// Matches the "Minimum interval between emails" set in Supabase Auth SMTP settings.
export const RESEND_COOLDOWN_SECONDS = 60;

const maximumEmailLength = 254;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type EmailCodeFailureReason =
  | "invalid_code"
  | "invalid_email"
  | "rate_limited"
  | "unavailable";

export function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

export function isValidEmail(email: string) {
  return email.length <= maximumEmailLength && emailPattern.test(email);
}

/** Keeps only digits so pasted codes like "123 456" or "123-456" still work. */
export function normalizeCode(value: string) {
  return value.replace(/\D/g, "").slice(0, EMAIL_CODE_LENGTH);
}

export function isCompleteCode(code: string) {
  return code.length === EMAIL_CODE_LENGTH && /^\d+$/.test(code);
}

export type EmailCodeIntent = "request_code" | "verify_code";

export type EmailCodeActionData =
  | { intent: "request_code"; ok: true; email: string }
  | { intent: "verify_code"; ok: true; newUser: boolean; next: string }
  | { intent: EmailCodeIntent; ok: false; reason: EmailCodeFailureReason };
