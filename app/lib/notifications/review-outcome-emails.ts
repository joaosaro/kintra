import { localizePath, translate } from "~/lib/i18n";

import type en from "~/locales/en";

export type OutcomeEmail = {
  action: { label: keyof typeof en; path: string };
  note?: string | null;
  paragraphs: (keyof typeof en)[];
  /** For emails that make someone a representative, whose reminders start on. */
  remindersNotice?: boolean;
  subject: keyof typeof en;
};

const manageOrganizations = {
  label: "Manage your organizations",
  path: "/profile/organizations",
} as const;

export function claimApprovedEmail(reviewNote: string | null): OutcomeEmail {
  return {
    action: manageOrganizations,
    note: reviewNote,
    paragraphs: ["Your claim for {{name}} was approved. You can now edit its profile on Kintrae."],
    remindersNotice: true,
    subject: "You now manage {{name}} on Kintrae",
  };
}

export const ownerAssignedEmail: OutcomeEmail = {
  action: manageOrganizations,
  paragraphs: [
    "A Kintrae curator made you the representative of {{name}}. You can now edit its profile on Kintrae.",
  ],
  remindersNotice: true,
  subject: "You now manage {{name}} on Kintrae",
};

export const representativeAddedEmail: OutcomeEmail = {
  action: manageOrganizations,
  paragraphs: [
    "You were added as a representative of {{name}}. You can now edit its profile and add other representatives.",
    "Signed-in Kintrae users can see your name and picture as its representative. If you do not want this, open My organizations and choose Stop managing.",
  ],
  remindersNotice: true,
  subject: "You now manage {{name}} on Kintrae",
};

function escapeText(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function buildOutcomeEmail(
  email: OutcomeEmail,
  locale: "en" | "pt",
  siteUrl: string,
  organizationName: string,
) {
  const t = (key: keyof typeof en) => translate(locale, key, { name: organizationName });
  const link = (label: keyof typeof en, path: string) => ({
    label: t(label),
    url: `${siteUrl}${localizePath(locale, path)}`,
  });
  const action = link(email.action.label, email.action.path);
  const settings = email.remindersNotice ? link("Edit profile", "/profile/settings") : null;
  const notice = email.remindersNotice
    ? t(
        "Profile completion reminders are on by default. You can turn them off in your profile settings.",
      )
    : null;
  const note = email.note ? `${t("Curator note")}: ${email.note}` : null;
  const paragraphs = [...email.paragraphs.map(t), ...(note ? [note] : [])];
  const anchor = (target: { label: string; url: string }) =>
    `<p><a href="${escapeText(target.url)}">${escapeText(target.label)}</a></p>`;

  const text = [
    ...paragraphs,
    `${action.label}: ${action.url}`,
    ...(notice && settings ? [notice, `${settings.label}: ${settings.url}`] : []),
  ]
    .join("\n\n")
    .trim();
  const html = [
    ...paragraphs.map((paragraph) => `<p>${escapeText(paragraph)}</p>`),
    anchor(action),
    ...(notice && settings ? [`<p>${escapeText(notice)}</p>`, anchor(settings)] : []),
  ].join("");

  return { html, subject: t(email.subject), text };
}
