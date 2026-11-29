import { loadAccountContact } from "~/lib/auth/account-contact.server";
import { sendEmail } from "~/lib/email/send-email.server";
import { localizePath, translate } from "~/lib/i18n";
import { getServerEnv } from "~/lib/server-env.server";

import type en from "~/locales/en";

type NotificationKind =
  | "organization_claim_review"
  | "organization_owner_assignment"
  | "organization_representative_added"
  | "organization_submission_review";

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
    const recipient = await loadAccountContact(userId);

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

    const { error } = await sendEmail(apiKey, {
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
        ? (["We opened a profile claim for you. A curator will review it soon."] as const)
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
        "Your claim for {{name}} was approved. You can now edit its profile on Kintrae.",
      ],
      subject: "You now manage {{name}} on Kintrae",
    },
    needs_information: {
      action,
      note: reviewNote,
      paragraphs: [
        "Kintrae needs more information before approving your claim for {{name}}. Reply to this email with the details.",
      ],
      subject: "More information needed for your claim: {{name}}",
    },
    rejected: {
      action,
      note: reviewNote,
      paragraphs: ["Your claim for {{name}} was not approved."],
      subject: "Update on your claim: {{name}}",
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

export async function notifyOwnershipAssigned({
  newOwnerId,
  organizationName,
  siteUrl,
}: {
  newOwnerId: string;
  organizationName: string;
  siteUrl: string;
}) {
  await sendOutcomeEmail("organization_owner_assignment", newOwnerId, organizationName, siteUrl, {
    action: { label: "Manage your organizations", path: "/profile/organizations" },
    paragraphs: [
      "A Kintrae curator made you the representative of {{name}}. You can now edit its profile on Kintrae.",
    ],
    subject: "You now manage {{name}} on Kintrae",
  });
}

export async function notifyRepresentativeAdded({
  organizationName,
  siteUrl,
  userId,
}: {
  organizationName: string;
  siteUrl: string;
  userId: string;
}) {
  await sendOutcomeEmail("organization_representative_added", userId, organizationName, siteUrl, {
    action: { label: "Manage your organizations", path: "/profile/organizations" },
    paragraphs: [
      "You were added as a representative of {{name}}. You can now edit its profile and add other representatives.",
      "Signed-in Kintrae users can see your name and picture as its representative. If you do not want this, open My organizations and choose Stop managing.",
    ],
    subject: "You now manage {{name}} on Kintrae",
  });
}
