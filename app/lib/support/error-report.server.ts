import { Resend } from "resend";

import { consumeAnonymousFormRateLimit } from "~/lib/security/anonymous-form-rate-limit.server";
import {
  countLinks,
  isSameOriginRequest,
  maximumMessageLinks,
  verifyFormToken,
} from "~/lib/security/form-guard.server";
import { getServerEnv } from "~/lib/server-env.server";
import { createSupabaseServerClient } from "~/lib/supabase.server";
import {
  errorReportMessageMaxLength,
  errorReportMessageMinLength,
  sanitizeErrorReportMetadata,
} from "~/lib/support/error-report";

import type { ErrorReportFailure, ErrorReportResult } from "~/lib/support/error-report";

function respond(result: ErrorReportResult, status = 200) {
  return Response.json(result, { headers: { "Cache-Control": "no-store" }, status });
}

function fail(reason: ErrorReportFailure, status = 400) {
  return respond({ ok: false, reason }, status);
}

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function escapeText(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Applies the per-address and global caps. Reports matter most during outages,
 * so a rate-limit store failure (often Supabase itself being down) is logged
 * and the report is still sent; the form token and honeypot still apply.
 */
async function isWithinRateLimit(request: Request) {
  try {
    const { supabase } = createSupabaseServerClient(request);
    const senderAllowed = await consumeAnonymousFormRateLimit({
      formKey: "error_report",
      request,
      supabase,
    });

    return (
      senderAllowed &&
      (await consumeAnonymousFormRateLimit({
        formKey: "error_report_global",
        request,
        subject: "global",
        supabase,
      }))
    );
  } catch (error) {
    console.error("Error report rate limit unavailable; sending anyway", error);

    return true;
  }
}

export async function sendErrorReport({
  formData,
  request,
}: {
  formData: FormData;
  request: Request;
}) {
  if (!isSameOriginRequest(request)) {
    return fail("invalid", 403);
  }

  const honeypot = String(formData.get("company") ?? "").trim();
  const tokenStatus = verifyFormToken(formData);

  // Bots get the normal success response so they cannot tell they were filtered.
  if (honeypot || tokenStatus === "invalid" || tokenStatus === "too-fast") {
    return respond({ ok: true });
  }

  if (tokenStatus === "expired") {
    return fail("expired");
  }

  const message = String(formData.get("message") ?? "")
    .trim()
    .slice(0, errorReportMessageMaxLength);
  const email = String(formData.get("email") ?? "")
    .trim()
    .slice(0, 254);

  if (message.length < errorReportMessageMinLength || (email && !isValidEmail(email))) {
    return fail("invalid");
  }

  if (countLinks(message) > maximumMessageLinks) {
    return fail("links");
  }

  const apiKey = getServerEnv("RESEND_API_KEY");
  const to = getServerEnv("SUPPORT_NOTIFY_EMAIL") ?? getServerEnv("TEAM_JOIN_NOTIFY_EMAIL");
  const from = getServerEnv("TEAM_JOIN_FROM_EMAIL") ?? "Kintrae <onboarding@resend.dev>";

  if (!apiKey || !to) {
    return fail("unavailable", 503);
  }

  if (!(await isWithinRateLimit(request))) {
    return fail("rate-limited", 429);
  }

  const metadata = sanitizeErrorReportMetadata({
    errorMessage: formData.get("errorMessage"),
    errorName: formData.get("errorName"),
    locale: formData.get("locale"),
    occurredAt: formData.get("occurredAt"),
    path: formData.get("path"),
    status: formData.get("status"),
    userAgent: request.headers.get("User-Agent"),
  });
  const details: Array<[string, string]> = [
    ["Page", metadata.path],
    ["Status", String(metadata.status)],
    ["Error", [metadata.errorName, metadata.errorMessage].filter(Boolean).join(": ") || "—"],
    ["Occurred at", metadata.occurredAt || "—"],
    ["Received at", new Date().toISOString()],
    ["Language", metadata.locale || "—"],
    ["Reply to", email || "Not provided"],
    ["User agent", metadata.userAgent || "—"],
  ];
  const text = [
    "New Kintrae error report",
    "",
    ...details.map(([label, value]) => `${label}: ${value}`),
    "",
    message,
  ].join("\n");
  const html = `
    <h2>New Kintrae error report</h2>
    ${details
      .map(([label, value]) => `<p><strong>${label}:</strong> ${escapeText(value)}</p>`)
      .join("\n    ")}
    <p>${escapeText(message).replaceAll("\n", "<br>")}</p>
  `;

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      html,
      replyTo: email || undefined,
      subject: `Kintrae error report [${metadata.status}] ${metadata.path}`,
      text,
      to,
    });

    if (error) {
      console.error("Resend error report email failed", {
        message: error.message,
        name: error.name,
      });

      return fail("failed", 502);
    }
  } catch (error) {
    console.error("Resend error report email failed", error);

    return fail("failed", 502);
  }

  return respond({ ok: true });
}
