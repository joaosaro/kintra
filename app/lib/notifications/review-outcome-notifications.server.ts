import { loadAccountContact } from "~/lib/auth/account-contact.server";
import { sendEmail } from "~/lib/email/send-email.server";
import { getServerEnv } from "~/lib/server-env.server";

import {
  buildOutcomeEmail,
  claimApprovedEmail,
  ownerAssignedEmail,
  representativeAddedEmail,
} from "./review-outcome-emails";

import type { OutcomeEmail } from "./review-outcome-emails";

type NotificationKind =
  | "organization_claim_review"
  | "organization_owner_assignment"
  | "organization_representative_added"
  | "organization_submission_review";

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

    const { html, subject, text } = buildOutcomeEmail(
      email,
      recipient.locale,
      siteUrl,
      organizationName,
    );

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
    approved: claimApprovedEmail(reviewNote),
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
  await sendOutcomeEmail(
    "organization_owner_assignment",
    newOwnerId,
    organizationName,
    siteUrl,
    ownerAssignedEmail,
  );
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
  await sendOutcomeEmail(
    "organization_representative_added",
    userId,
    organizationName,
    siteUrl,
    representativeAddedEmail,
  );
}
