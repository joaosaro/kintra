export const errorReportMessageMinLength = 10;

export const errorReportMessageMaxLength = 2000;

const maximumPathLength = 300;
const maximumErrorNameLength = 80;
const maximumErrorMessageLength = 300;
const maximumUserAgentLength = 300;
const maximumOccurredAtLength = 40;

export type ErrorReportMetadata = {
  errorMessage: string;
  errorName: string;
  locale: string;
  occurredAt: string;
  path: string;
  status: number;
  userAgent: string;
};

function singleLine(value: unknown, maximumLength: number) {
  return String(value ?? "")
    .replace(/[\r\n\t]+/g, " ")
    .trim()
    .slice(0, maximumLength);
}

/**
 * Keeps only the pathname of a reported page. Query strings and fragments can
 * carry auth codes, emails, or search terms that must not be forwarded by email.
 */
export function toErrorReportPath(value: unknown) {
  const path = singleLine(value, 2048).split(/[?#]/)[0] ?? "";

  return path.startsWith("/") ? path.slice(0, maximumPathLength) : "/";
}

function toServerErrorStatus(value: unknown) {
  const status = Number(value);

  return Number.isInteger(status) && status >= 500 && status <= 599 ? status : 500;
}

/** Normalizes the hidden diagnostic fields posted alongside an error report. */
export function sanitizeErrorReportMetadata(raw: {
  errorMessage?: unknown;
  errorName?: unknown;
  locale?: unknown;
  occurredAt?: unknown;
  path?: unknown;
  status?: unknown;
  userAgent?: unknown;
}): ErrorReportMetadata {
  const locale = singleLine(raw.locale, 5);

  return {
    errorMessage: singleLine(raw.errorMessage, maximumErrorMessageLength),
    errorName: singleLine(raw.errorName, maximumErrorNameLength),
    locale: locale === "en" || locale === "pt" ? locale : "",
    occurredAt: singleLine(raw.occurredAt, maximumOccurredAtLength),
    path: toErrorReportPath(raw.path),
    status: toServerErrorStatus(raw.status),
    userAgent: singleLine(raw.userAgent, maximumUserAgentLength),
  };
}

export type ErrorReportFailure =
  | "expired"
  | "failed"
  | "invalid"
  | "links"
  | "rate-limited"
  | "unavailable";

export type ErrorReportResult = { ok: true } | { ok: false; reason: ErrorReportFailure };
