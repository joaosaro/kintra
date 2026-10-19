import { Resend } from "resend";

import {
  defaultLocale,
  localizePath,
  normalizeLocale,
  translate,
  type SupportedLocale,
} from "~/lib/i18n";
import { getServerEnv } from "~/lib/server-env.server";
import { createSupabaseAdminClient } from "~/lib/supabase.server";

import type en from "~/locales/en";

type NotificationKind = "organization_claim_review" | "organization_submission_review";

type Recipient = {
  email: string;
  locale: SupportedLocale;
};

type OutcomeEmail = {
  action: { label: keyof typeof en; path: string };
  note?: string | null;
  paragraphs: (keyof typeof en)[];
  subject: keyof typeof en;
};

function escapeText(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Reviews run with the curator's client, which cannot read another user's
// email address or locale, so this narrow read uses the service role.
async function loadRecipient(userId: string): Promise<Recipient | null> {
  const admin = createSupabaseAdminClient();
  const [userResult, profileResult] = await Promise.all([
    admin.auth.admin.getUserById(userId),
    admin.from("profiles").select("locale").eq("id", userId).maybeSingle(),
  ]);
  const email = userResult.data.user?.email;

  if (userResult.error || !email) {
    return null;
  }

  return {
    email,
    locale: normalizeLocale(profileResult.data?.locale) ?? defaultLocale,
  };
}

async function sendOutcomeEmail(
  kind: NotificationKind,
  userId: string,
  organizationName: string,
  siteUrl: string,
  email: OutcomeEmail,
) {
  const apiKey = getServerEnv("RESEND_API_KEY");
  const from =
    getServerEnv("ADMIN_NOTIFICATION_FROM_EMAIL") ??
    getServerEnv("TEAM_JOIN_FROM_EMAIL") ??
    "Kintrae <onboarding@resend.dev>";

  if (!apiKey) {
    return;
  }

  try {
    const recipient = await loadRecipient(userId);

    if (!recipient) {
      return;
    }

    const t = (key: keyof typeof en) =>
      translate(recipient.locale, key, { name: organizationName });
    const subject = t(email.subject);
    const paragraphs = email.paragraphs.map(t);
    const actionUrl = `${siteUrl}${localizePath(recipient.locale, email.action.path)}`;
    const note = email.note ? `${t("Curator note")}: ${email.note}` : null;
    const text = [...paragraphs, ...(note ? [note] : []), `${t(email.action.label)}: ${actionUrl}`]
      .join("\n\n")
      .trim();
    const html = [
      ...paragraphs.map((paragraph) => `<p>${escapeText(paragraph)}</p>`),
      note ? `<p>${escapeText(note)}</p>` : "",
      `<p><a href="${escapeText(actionUrl)}">${escapeText(t(email.action.label))}</a></p>`,
    ].join("");

    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from,
      html,
      replyTo: getServerEnv("ADMIN_NOTIFICATION_EMAIL"),
      subject,
      text,
      to: recipient.email,
    });

    if (error) {
      console.error("Review outcome email failed", { kind, message: error.message });
    }
  } catch (error) {
    console.error("Review outcome email failed", { error, kind });
  }
}

export async function notifySubmissionReviewed({
  claimRequested,
  decision,
  organizationName,
  siteUrl,
  slug,
  submitterId,
}: {
  claimRequested: boolean;
  decision: "approved" | "rejected";
  organizationName: string;
  siteUrl: string;
  slug: string | null;
  submitterId: string;
}) {
  if (decision === "rejected") {
    await sendOutcomeEmail(
      "organization_submission_review",
      submitterId,
      organizationName,
      siteUrl,
      {
        action: { label: "See your submissions", path: "/submissions" },
        paragraphs: ["Your submission {{name}} was not approved for the Kintrae directory."],
        subject: "Update on your Kintrae submission: {{name}}",
      },
    );

    return;
  }

  await sendOutcomeEmail("organization_submission_review", submitterId, organizationName, siteUrl, {
    action: slug
      ? { label: "View the community", path: `/organizations/${slug}` }
      : { label: "See your submissions", path: "/submissions" },
    paragraphs: [
      "Your submission {{name}} was approved and is now listed on Kintrae.",
      ...(claimRequested
        ? (["We opened an ownership claim for you. A curator will review it soon."] as const)
        : []),
    ],
    subject: "{{name}} is now on Kintrae",
  });
}

export async function notifyClaimReviewed({
  claimantId,
  decision,
  organizationName,
  reviewNote,
  siteUrl,
}: {
  claimantId: string;
  decision: "approved" | "needs_information" | "rejected";
  organizationName: string;
  reviewNote: string | null;
  siteUrl: string;
}) {
  const action = { label: "Manage your organizations", path: "/profile/organizations" } as const;
  const emails: Record<typeof decision, OutcomeEmail> = {
    approved: {
      action,
      note: reviewNote,
      paragraphs: [
        "Your ownership claim for {{name}} was approved. You can now edit its profile on Kintrae.",
      ],
      subject: "You now manage {{name}} on Kintrae",
    },
    needs_information: {
      action,
      note: reviewNote,
      paragraphs: [
        "Kintrae needs more information before approving your ownership claim for {{name}}. Reply to this email with the details.",
      ],
      subject: "More information needed for your claim: {{name}}",
    },
    rejected: {
      action,
      note: reviewNote,
      paragraphs: ["Your ownership claim for {{name}} was not approved."],
      subject: "Update on your ownership claim: {{name}}",
    },
  };

  await sendOutcomeEmail(
    "organization_claim_review",
    claimantId,
    organizationName,
    siteUrl,
    emails[decision],
  );
}
