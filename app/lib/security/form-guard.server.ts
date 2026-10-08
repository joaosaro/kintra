import { Buffer } from "node:buffer";
import { createHmac, timingSafeEqual } from "node:crypto";

import { getServerEnv } from "~/lib/server-env.server";

export type FormTokenStatus = "valid" | "invalid" | "too-fast" | "expired";

export const maximumMessageLinks = 3;

const minimumFillTimeMs = 3_000;
const maximumTokenAgeMs = 24 * 60 * 60 * 1_000;
const linkPattern = /\bhttps?:\/\/|\bwww\./gi;

function getFormGuardSecret() {
  const secret = getServerEnv("ANONYMOUS_FORM_RATE_LIMIT_SECRET");

  if (!secret) {
    throw new Error("Missing ANONYMOUS_FORM_RATE_LIMIT_SECRET.");
  }

  return secret;
}

function signIssuedAt(secret: string, issuedAt: string) {
  return createHmac("sha256", secret).update(`form-token:${issuedAt}`).digest("hex");
}

export function createFormToken(secret: string, issuedAtMs: number) {
  const issuedAt = String(issuedAtMs);

  return `${issuedAt}.${signIssuedAt(secret, issuedAt)}`;
}

/**
 * Checks a token rendered into the form by the page loader. Bots that post
 * without loading the page have no valid token; bots that submit instantly
 * are "too-fast". Expired tokens usually mean a tab left open for a day.
 */
export function checkFormToken(secret: string, token: string, nowMs: number): FormTokenStatus {
  const [issuedAt, signature, ...rest] = token.split(".");

  if (!issuedAt || !signature || rest.length > 0 || !/^\d{1,15}$/.test(issuedAt)) {
    return "invalid";
  }

  const expected = Buffer.from(signIssuedAt(secret, issuedAt), "hex");
  const received = Buffer.from(signature, "hex");

  if (received.length !== expected.length || !timingSafeEqual(received, expected)) {
    return "invalid";
  }

  const age = nowMs - Number(issuedAt);

  if (age < minimumFillTimeMs) {
    return "too-fast";
  }

  if (age > maximumTokenAgeMs) {
    return "expired";
  }

  return "valid";
}

export function issueFormToken() {
  return createFormToken(getFormGuardSecret(), Date.now());
}

export function verifyFormToken(formData: FormData) {
  return checkFormToken(getFormGuardSecret(), String(formData.get("formToken") ?? ""), Date.now());
}

export function countLinks(text: string) {
  return text.match(linkPattern)?.length ?? 0;
}

/**
 * Rejects cross-site and header-less posts (scripts, raw HTTP clients).
 * Browsers send Sec-Fetch-Site on form posts; older ones fall back to Origin.
 */
export function isSameOriginRequest(request: Request) {
  const fetchSite = request.headers.get("Sec-Fetch-Site");

  if (fetchSite) {
    return fetchSite === "same-origin" || fetchSite === "none";
  }

  const origin = request.headers.get("Origin");

  if (!origin || origin === "null") {
    return false;
  }

  const host =
    request.headers.get("X-Forwarded-Host")?.split(",")[0]?.trim() ||
    request.headers.get("Host") ||
    new URL(request.url).host;

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
