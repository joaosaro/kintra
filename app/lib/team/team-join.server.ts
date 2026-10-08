import { redirect } from "react-router";
import { Resend } from "resend";

import { localizePath, translate } from "~/lib/i18n";
import { consumeAnonymousFormRateLimit } from "~/lib/security/anonymous-form-rate-limit.server";
import { countLinks, maximumMessageLinks, verifyFormToken } from "~/lib/security/form-guard.server";
import { getServerEnv } from "~/lib/server-env.server";
import { teamJoinInterests } from "~/lib/team/team-join";

import type { SupabaseClient } from "@supabase/supabase-js";
import type { SupportedLocale } from "~/lib/i18n";
import type { TeamJoinInterest, TeamJoinRequest, TeamJoinStatus } from "~/lib/team/team-join";

type RpcTeamJoinRequestRow = {
  id: string;
  user_id: string;
  display_name: string | null;
  email: string | null;
  interests: string[] | null;
  message: string | null;
  status: string;
  created_at: string;
  updated_at: string;
};

function isTeamJoinInterest(value: string): value is TeamJoinInterest {
  return teamJoinInterests.includes(value as TeamJoinInterest);
}

function isTeamJoinStatus(value: string): value is TeamJoinStatus {
  return value === "new" || value === "contacted" || value === "closed";
}

function normalizeInterests(values: FormDataEntryValue[]) {
  return [...new Set(values.map(String).filter(isTeamJoinInterest))];
}

function buildAboutJoinPath(locale: SupportedLocale, options: { error?: string; notice?: string }) {
  const search = new URLSearchParams({ tab: "join" });

  if (options.notice) {
    search.set("notice", options.notice);
  }

  if (options.error) {
    search.set("error", options.error);
  }

  return `${localizePath(locale, "/about")}?${search.toString()}`;
}

export function getTeamJoinFeedback(locale: SupportedLocale, searchParams: URLSearchParams) {
  const notice = searchParams.get("notice");
  const error = searchParams.get("error");

  if (notice === "join-requested") {
    return {
      message: translate(locale, "Your interest was sent. An admin will contact you."),
      tone: "success" as const,
    };
  }

  if (notice === "email-sent") {
    return {
      message: translate(locale, "Your message was sent. Thank you for reaching out."),
      tone: "success" as const,
    };
  }

  if (error === "already-joined") {
    return {
      message: translate(locale, "You have already sent your interest. An admin will contact you."),
      tone: "success" as const,
    };
  }

  if (error === "join-failed") {
    return {
      message: translate(locale, "Could not send your interest. Please try again."),
      tone: "error" as const,
    };
  }

  if (error === "email-invalid") {
    return {
      message: translate(locale, "Add your name, a valid email, and a message."),
      tone: "error" as const,
    };
  }

  if (error === "email-rate-limited") {
    return {
      message: translate(
        locale,
        "Too many messages were sent recently. Wait an hour and try again.",
      ),
      tone: "error" as const,
    };
  }

  if (error === "email-expired") {
    return {
      message: translate(locale, "This form expired. Please write your message again."),
      tone: "error" as const,
    };
  }

  if (error === "email-links") {
    return {
      message: translate(locale, "Messages can include at most 3 links."),
      tone: "error" as const,
    };
  }

  if (error === "email-unavailable") {
    return {
      message: translate(locale, "Email contact is not configured yet."),
      tone: "error" as const,
    };
  }

  if (error === "email-failed") {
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

export async function sendTeamJoinContactEmail({
  formData,
  locale,
  request,
  supabase,
}: {
  formData: FormData;
  locale: SupportedLocale;
  request: Request;
  supabase: SupabaseClient;
}) {
  const honeypot = String(formData.get("company") ?? "").trim();
  const tokenStatus = verifyFormToken(formData);

  // Bots get the normal success notice so they cannot tell they were filtered.
  if (honeypot || tokenStatus === "invalid" || tokenStatus === "too-fast") {
    return redirect(buildAboutJoinPath(locale, { notice: "email-sent" }));
  }

  if (tokenStatus === "expired") {
    return redirect(buildAboutJoinPath(locale, { error: "email-expired" }));
  }

  const name = String(formData.get("name") ?? "")
    .trim()
    .slice(0, 120);
  const email = String(formData.get("email") ?? "")
    .trim()
    .slice(0, 254);
  const message = String(formData.get("emailMessage") ?? "")
    .trim()
    .slice(0, 2000);
  const interests = normalizeInterests(formData.getAll("emailInterests"));

  if (!name || countLinks(name) > 0 || !isValidEmail(email) || message.length < 10) {
    return redirect(buildAboutJoinPath(locale, { error: "email-invalid" }));
  }

  if (countLinks(message) > maximumMessageLinks) {
    return redirect(buildAboutJoinPath(locale, { error: "email-links" }));
  }

  const apiKey = getServerEnv("RESEND_API_KEY");
  const to = getServerEnv("TEAM_JOIN_NOTIFY_EMAIL");
  const from = getServerEnv("TEAM_JOIN_FROM_EMAIL") ?? "Kintrae <onboarding@resend.dev>";

  if (!apiKey || !to) {
    return redirect(buildAboutJoinPath(locale, { error: "email-unavailable" }));
  }

  const senderAllowed = await consumeAnonymousFormRateLimit({
    formKey: "team_contact",
    request,
    supabase,
  });
  const volumeAllowed =
    senderAllowed &&
    (await consumeAnonymousFormRateLimit({
      formKey: "team_contact_global",
      request,
      subject: "global",
      supabase,
    }));

  if (!volumeAllowed) {
    return redirect(buildAboutJoinPath(locale, { error: "email-rate-limited" }));
  }

  const interestText = interests.length > 0 ? interests.join(", ") : "Open to discussion";
  const text = [
    "New Kintrae team contact",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Interests: ${interestText}`,
    "",
    message,
  ].join("\n");
  const html = `
    <h2>New Kintrae team contact</h2>
    <p><strong>Name:</strong> ${escapeText(name)}</p>
    <p><strong>Email:</strong> ${escapeText(email)}</p>
    <p><strong>Interests:</strong> ${escapeText(interestText)}</p>
    <p>${escapeText(message).replaceAll("\n", "<br>")}</p>
  `;

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      html,
      replyTo: email,
      subject: `Kintrae collaboration contact from ${stripLineBreaks(name)}`,
      text,
      to,
    });

    if (error) {
      console.error("Resend team contact failed", {
        message: error.message,
        name: error.name,
      });

      return redirect(buildAboutJoinPath(locale, { error: "email-failed" }));
    }
  } catch (error) {
    console.error("Resend team contact failed", error);

    return redirect(buildAboutJoinPath(locale, { error: "email-failed" }));
  }

  return redirect(buildAboutJoinPath(locale, { notice: "email-sent" }));
}

export async function createTeamJoinRequest({
  formData,
  headers,
  locale,
  supabase,
  userId,
}: {
  formData: FormData;
  headers: Headers;
  locale: SupportedLocale;
  supabase: SupabaseClient;
  userId: string;
}) {
  const interests = normalizeInterests(formData.getAll("interests"));
  const message = String(formData.get("message") ?? "")
    .trim()
    .slice(0, 1000);

  const { error } = await supabase.from("team_join_requests").insert({
    interests,
    message: message || null,
    user_id: userId,
  });

  if (error) {
    const code = error.code === "23505" ? "already-joined" : "join-failed";

    return redirect(buildAboutJoinPath(locale, { error: code }), { headers });
  }

  return redirect(buildAboutJoinPath(locale, { notice: "join-requested" }), { headers });
}

export async function listTeamJoinRequests(supabase: SupabaseClient) {
  const { data, error } = await supabase.rpc("admin_list_team_join_requests", {
    result_limit: 100,
  });

  if (error) {
    throw new Error("Unable to load team join requests.");
  }

  return ((data ?? []) as RpcTeamJoinRequestRow[]).map(
    (row): TeamJoinRequest => ({
      createdAt: row.created_at,
      displayName: row.display_name?.trim() || row.email || "Unknown user",
      email: row.email ?? "",
      id: row.id,
      interests: (row.interests ?? []).filter(isTeamJoinInterest),
      message: row.message?.trim() ?? "",
      status: isTeamJoinStatus(row.status) ? row.status : "new",
      updatedAt: row.updated_at,
      userId: row.user_id,
    }),
  );
}

export async function countNewTeamJoinRequests(supabase: SupabaseClient) {
  const { count, error } = await supabase
    .from("team_join_requests")
    .select("id", { count: "exact", head: true })
    .eq("status", "new");

  if (error) {
    console.warn("Team join request count is unavailable.", error);

    return null;
  }

  return count ?? 0;
}

export async function updateTeamJoinRequestStatus(
  supabase: SupabaseClient,
  requestId: string,
  nextStatus: TeamJoinStatus,
) {
  const { error } = await supabase
    .from("team_join_requests")
    .update({ status: nextStatus })
    .eq("id", requestId);

  if (error) {
    throw new Error("Unable to update team join request.");
  }
}
