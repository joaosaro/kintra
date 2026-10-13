import { Resend } from "resend";

import { getServerEnv } from "~/lib/server-env.server";

import type { User } from "@supabase/supabase-js";
import type { OrganizationType } from "~/lib/organizations/types";

type NotificationKind =
  | "community_idea"
  | "data_rights_request"
  | "organization_claim"
  | "organization_submission"
  | "user_registration";

type NotificationPayload = {
  html: string;
  replyTo?: string;
  subject: string;
  text: string;
};

type OrganizationSubmissionNotification = {
  city: string;
  contactEmail: string;
  id: string;
  name: string;
  organizationType: OrganizationType;
  websiteUrl: string;
};

type CommunityIdeaNotification = {
  category: string;
  city: string;
  creatorEmail?: string | null;
  creatorName: string;
  ideaType: OrganizationType;
  neighborhood: string;
  slug: string;
  summary: string;
  title: string;
};

function escapeText(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function getUserDisplayName(user: User) {
  const fullName = user.user_metadata.full_name;
  const name = user.user_metadata.name;

  if (typeof fullName === "string" && fullName.trim()) {
    return fullName.trim();
  }

  if (typeof name === "string" && name.trim()) {
    return name.trim();
  }

  return user.email ?? user.id;
}

function getNotificationConfig() {
  const apiKey = getServerEnv("RESEND_API_KEY");
  const to = getServerEnv("ADMIN_NOTIFICATION_EMAIL");
  const from =
    getServerEnv("ADMIN_NOTIFICATION_FROM_EMAIL") ??
    getServerEnv("TEAM_JOIN_FROM_EMAIL") ??
    "Kintrae <onboarding@resend.dev>";

  if (!apiKey || !to) {
    return null;
  }

  return { apiKey, from, to };
}

async function sendAdminNotification(kind: NotificationKind, payload: NotificationPayload) {
  const config = getNotificationConfig();

  if (!config) {
    return;
  }

  try {
    const resend = new Resend(config.apiKey);
    const { error } = await resend.emails.send({
      from: config.from,
      html: payload.html,
      replyTo: payload.replyTo,
      subject: payload.subject,
      text: payload.text,
      to: config.to,
    });

    if (error) {
      console.error("Resend admin notification failed", {
        kind,
        message: error.message,
        name: error.name,
      });
    }
  } catch (error) {
    console.error("Resend admin notification failed", { error, kind });
  }
}

export async function notifyUserRegistration(user: User) {
  const name = getUserDisplayName(user);
  const email = user.email ?? "No email";
  const subject = `New Kintrae user registered: ${name}`;
  const text = [
    "New Kintrae user registration",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `User ID: ${user.id}`,
  ].join("\n");
  const html = `
    <h2>New Kintrae user registration</h2>
    <p><strong>Name:</strong> ${escapeText(name)}</p>
    <p><strong>Email:</strong> ${escapeText(email)}</p>
    <p><strong>User ID:</strong> ${escapeText(user.id)}</p>
  `;

  await sendAdminNotification("user_registration", {
    html,
    replyTo: user.email,
    subject,
    text,
  });
}

export async function notifyOrganizationSubmission(submission: OrganizationSubmissionNotification) {
  const subject = `New Kintrae organization submission: ${submission.name}`;
  const text = [
    "New Kintrae organization submission",
    "",
    `Name: ${submission.name}`,
    `Type: ${submission.organizationType}`,
    `City: ${submission.city}`,
    `Contact email: ${submission.contactEmail || "Not provided"}`,
    `Website: ${submission.websiteUrl || "Not provided"}`,
    `Submission ID: ${submission.id}`,
  ].join("\n");
  const html = `
    <h2>New Kintrae organization submission</h2>
    <p><strong>Name:</strong> ${escapeText(submission.name)}</p>
    <p><strong>Type:</strong> ${escapeText(submission.organizationType)}</p>
    <p><strong>City:</strong> ${escapeText(submission.city)}</p>
    <p><strong>Contact email:</strong> ${escapeText(submission.contactEmail || "Not provided")}</p>
    <p><strong>Website:</strong> ${escapeText(submission.websiteUrl || "Not provided")}</p>
    <p><strong>Submission ID:</strong> ${escapeText(submission.id)}</p>
  `;

  await sendAdminNotification("organization_submission", {
    html,
    replyTo: submission.contactEmail || undefined,
    subject,
    text,
  });
}

export async function notifyCommunityIdeaCreated(idea: CommunityIdeaNotification) {
  const location = [idea.neighborhood, idea.city].filter(Boolean).join(", ");
  const subject = `New Kintrae community idea: ${idea.title}`;
  const text = [
    "New Kintrae community idea",
    "",
    `Title: ${idea.title}`,
    `Type: ${idea.ideaType}`,
    `Category: ${idea.category}`,
    `Location: ${location}`,
    `Creator: ${idea.creatorName}`,
    `Creator email: ${idea.creatorEmail || "Not available"}`,
    `Profile: /ideas/${idea.slug}`,
    "",
    idea.summary,
  ].join("\n");
  const html = `
    <h2>New Kintrae community idea</h2>
    <p><strong>Title:</strong> ${escapeText(idea.title)}</p>
    <p><strong>Type:</strong> ${escapeText(idea.ideaType)}</p>
    <p><strong>Category:</strong> ${escapeText(idea.category)}</p>
    <p><strong>Location:</strong> ${escapeText(location)}</p>
    <p><strong>Creator:</strong> ${escapeText(idea.creatorName)}</p>
    <p><strong>Creator email:</strong> ${escapeText(idea.creatorEmail || "Not available")}</p>
    <p><strong>Profile:</strong> /ideas/${escapeText(idea.slug)}</p>
    <p>${escapeText(idea.summary)}</p>
  `;

  await sendAdminNotification("community_idea", {
    html,
    replyTo: idea.creatorEmail ?? undefined,
    subject,
    text,
  });
}

export async function notifyDataRightsRequest(dataRightsRequest: {
  description: string;
  id: string;
  requesterEmail: string;
  requesterName: string | null;
  requestType: string;
}) {
  const requesterName = dataRightsRequest.requesterName || "Not provided";
  const subject = `New Kintrae data-rights request: ${dataRightsRequest.requestType}`;
  const text = [
    "New Kintrae data-rights request",
    "",
    `Type: ${dataRightsRequest.requestType}`,
    `Name: ${requesterName}`,
    `Email: ${dataRightsRequest.requesterEmail}`,
    `Reference: ${dataRightsRequest.id}`,
    "Review: /review/data-rights",
    "",
    dataRightsRequest.description,
  ].join("\n");
  const html = `
    <h2>New Kintrae data-rights request</h2>
    <p><strong>Type:</strong> ${escapeText(dataRightsRequest.requestType)}</p>
    <p><strong>Name:</strong> ${escapeText(requesterName)}</p>
    <p><strong>Email:</strong> ${escapeText(dataRightsRequest.requesterEmail)}</p>
    <p><strong>Reference:</strong> ${escapeText(dataRightsRequest.id)}</p>
    <p><strong>Review:</strong> /review/data-rights</p>
    <p>${escapeText(dataRightsRequest.description)}</p>
  `;

  await sendAdminNotification("data_rights_request", {
    html,
    replyTo: dataRightsRequest.requesterEmail,
    subject,
    text,
  });
}

export async function notifyOrganizationClaim({
  claimantEmail,
  claimantName,
  organizationEmail,
  organizationName,
  organizationSlug,
  relationship,
  roleTitle,
}: {
  claimantEmail?: string | null;
  claimantName: string;
  organizationEmail: string;
  organizationName: string;
  organizationSlug: string;
  relationship: string;
  roleTitle: string | null;
}) {
  const subject = `New Kintrae ownership request: ${organizationName}`;
  const text = [
    "New Kintrae ownership request",
    "",
    `Organization: ${organizationName}`,
    `Profile: /organizations/${organizationSlug}`,
    `Organization email: ${organizationEmail}`,
    `Claimant: ${claimantName}`,
    `Claimant email: ${claimantEmail || "Not available"}`,
    `Relationship: ${relationship}`,
    `Role/title: ${roleTitle || "Not provided"}`,
  ].join("\n");
  const html = `
    <h2>New Kintrae ownership request</h2>
    <p><strong>Organization:</strong> ${escapeText(organizationName)}</p>
    <p><strong>Profile:</strong> /organizations/${escapeText(organizationSlug)}</p>
    <p><strong>Organization email:</strong> ${escapeText(organizationEmail)}</p>
    <p><strong>Claimant:</strong> ${escapeText(claimantName)}</p>
    <p><strong>Claimant email:</strong> ${escapeText(claimantEmail || "Not available")}</p>
    <p><strong>Relationship:</strong> ${escapeText(relationship)}</p>
    <p><strong>Role/title:</strong> ${escapeText(roleTitle || "Not provided")}</p>
  `;

  await sendAdminNotification("organization_claim", {
    html,
    replyTo: claimantEmail ?? undefined,
    subject,
    text,
  });
}
