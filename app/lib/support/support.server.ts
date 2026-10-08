import { redirect } from "react-router";
import { Resend } from "resend";

import { localizePath, translate } from "~/lib/i18n";
import { consumeAnonymousFormRateLimit } from "~/lib/security/anonymous-form-rate-limit.server";
import { countLinks, maximumMessageLinks, verifyFormToken } from "~/lib/security/form-guard.server";
import { getServerEnv } from "~/lib/server-env.server";
import { isSupportCategory } from "~/lib/support/support";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { AuthUser } from "~/lib/auth/user";
import type { SupportedLocale } from "~/lib/i18n";
import type { SupportCategory } from "~/lib/support/support";

const categoryEmailLabels: Record<SupportCategory, string> = {
  account: "Account",
  bug: "Bug",
  listing_issue: "Listing issue",
  other: "Other",
  suggestion: "Suggestion",
};

function buildAboutSupportPath(
  locale: SupportedLocale,
  options: { error?: string; notice?: string },
) {
  const search = new URLSearchParams({ tab: "support" });

  if (options.notice) {
    search.set("notice", options.notice);
  }

  if (options.error) {
    search.set("error", options.error);
  }

  return `${localizePath(locale, "/about")}?${search.toString()}`;
}

export function getSupportFeedback(locale: SupportedLocale, searchParams: URLSearchParams) {
  const notice = searchParams.get("notice");
  const error = searchParams.get("error");

  if (notice === "support-sent") {
    return {
      message: translate(locale, "Your message was sent. Thank you for reaching out."),
      tone: "success" as const,
    };
  }

  if (error === "support-invalid") {
    return {
      message: translate(
        locale,
        "Choose a category and write a message of at least 10 characters.",
      ),
      tone: "error" as const,
    };
  }

  if (error === "support-rate-limited") {
    return {
      message: translate(
        locale,
        "Too many messages were sent recently. Wait an hour and try again.",
      ),
      tone: "error" as const,
    };
  }

  if (error === "support-expired") {
    return {
      message: translate(locale, "This form expired. Please write your message again."),
      tone: "error" as const,
    };
  }

  if (error === "support-links") {
    return {
      message: translate(locale, "Messages can include at most 3 links."),
      tone: "error" as const,
    };
  }

  if (error === "support-unavailable") {
    return {
      message: translate(locale, "Email contact is not configured yet."),
      tone: "error" as const,
    };
  }

  if (error === "support-failed") {
    return {
      message: translate(locale, "Could not send your message. Please try again."),
      tone: "error" as const,
    };
  }

  return null;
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

function stripLineBreaks(value: string) {
  return value.replace(/[\r\n]+/g, " ");
}

export async function sendSupportEmail({
  formData,
  headers,
  locale,
  request,
  sender,
  supabase,
}: {
  formData: FormData;
  headers: Headers;
  locale: SupportedLocale;
  request: Request;
  sender: Pick<AuthUser, "email" | "id" | "name">;
  supabase: SupabaseClient;
}) {
  const honeypot = String(formData.get("company") ?? "").trim();
  const tokenStatus = verifyFormToken(formData);

  // Bots get the normal success notice so they cannot tell they were filtered.
  if (honeypot || tokenStatus === "invalid" || tokenStatus === "too-fast") {
    return redirect(buildAboutSupportPath(locale, { notice: "support-sent" }), { headers });
  }

  if (tokenStatus === "expired") {
    return redirect(buildAboutSupportPath(locale, { error: "support-expired" }), { headers });
  }

  const name = sender.name.trim().slice(0, 120);
  const email = sender.email.trim().slice(0, 254);
  const category = String(formData.get("supportCategory") ?? "");
  const message = String(formData.get("supportMessage") ?? "")
    .trim()
    .slice(0, 2000);

  if (!name || !isValidEmail(email) || !isSupportCategory(category) || message.length < 10) {
    return redirect(buildAboutSupportPath(locale, { error: "support-invalid" }), { headers });
  }

  if (countLinks(message) > maximumMessageLinks) {
    return redirect(buildAboutSupportPath(locale, { error: "support-links" }), { headers });
  }

  const apiKey = getServerEnv("RESEND_API_KEY");
  const to = getServerEnv("SUPPORT_NOTIFY_EMAIL") ?? getServerEnv("TEAM_JOIN_NOTIFY_EMAIL");
  const from = getServerEnv("TEAM_JOIN_FROM_EMAIL") ?? "Kintrae <onboarding@resend.dev>";

  if (!apiKey || !to) {
    return redirect(buildAboutSupportPath(locale, { error: "support-unavailable" }), { headers });
  }

  const senderAllowed = await consumeAnonymousFormRateLimit({
    formKey: "support",
    request,
    subject: `user:${sender.id}`,
    supabase,
  });
  const volumeAllowed =
    senderAllowed &&
    (await consumeAnonymousFormRateLimit({
      formKey: "support_global",
      request,
      subject: "global",
      supabase,
    }));

  if (!volumeAllowed) {
    return redirect(buildAboutSupportPath(locale, { error: "support-rate-limited" }), {
      headers,
    });
  }

  const categoryLabel = categoryEmailLabels[category];
  const safeName = stripLineBreaks(name);
  const text = [
    "New Kintrae support request",
    "",
    `Category: ${categoryLabel}`,
    `Name: ${name}`,
    `Email: ${email}`,
    `Language: ${locale}`,
    "",
    message,
  ].join("\n");
  const html = `
    <h2>New Kintrae support request</h2>
    <p><strong>Category:</strong> ${escapeText(categoryLabel)}</p>
    <p><strong>Name:</strong> ${escapeText(name)}</p>
    <p><strong>Email:</strong> ${escapeText(email)}</p>
    <p><strong>Language:</strong> ${escapeText(locale)}</p>
    <p>${escapeText(message).replaceAll("\n", "<br>")}</p>
  `;

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      html,
      replyTo: email,
      subject: `Kintrae support [${categoryLabel}] from ${safeName}`,
      text,
      to,
    });

    if (error) {
      console.error("Resend support email failed", {
        message: error.message,
        name: error.name,
      });

      return redirect(buildAboutSupportPath(locale, { error: "support-failed" }), { headers });
    }
  } catch (error) {
    console.error("Resend support email failed", error);

    return redirect(buildAboutSupportPath(locale, { error: "support-failed" }), { headers });
  }

  return redirect(buildAboutSupportPath(locale, { notice: "support-sent" }), { headers });
}
