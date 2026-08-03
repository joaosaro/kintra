import type { OrganizationDetail } from "~/lib/organizations/types";

export const organizationLegalFormLabels = {
  association: "Association",
  cooperative: "Cooperative",
  informal: "Informal",
} as const;

export const organizationTypeLabels = {
  initiative: "Initiative",
  space: "Space",
  umbrella_organization: "Umbrella organization",
} as const;

export const publicPositionStatusLabels = {
  neutral: "Neutral across major political alignments",
  unofficial_tendency: "Unofficial tendency",
  official_alignment: "Official alignment",
} as const;

export const religiousAffiliationStatusLabels = {
  non_religious: "No religious affiliation",
  faith_based: "Faith-based",
  official_affiliation: "Official religious affiliation",
} as const;

export const profileSections = [
  { id: "about", label: "About" },
  { id: "activities", label: "Activities" },
  { id: "support", label: "How to join" },
  { id: "map", label: "Map" },
] as const;

export type ProfileSectionId = (typeof profileSections)[number]["id"];
export type InlineEditIntent =
  | "edit:about"
  | "edit:activities"
  | "edit:location"
  | "edit:contact"
  | "edit:public-position"
  | "edit:religious-affiliation"
  | "edit:support";

export const profileTextareaMaxLength = 1000;

export function activityText(organization: OrganizationDetail) {
  if (organization.activities.length === 1 && organization.activities[0].id === "activities-text") {
    return organization.activities[0].description;
  }

  return organization.activities
    .map((activity) =>
      [
        [activity.dateLabel, activity.timeLabel].filter(Boolean).join(" / "),
        activity.title,
        activity.description,
      ]
        .filter(Boolean)
        .join("\n"),
    )
    .join("\n\n");
}

export function supportText(organization: OrganizationDetail) {
  if (
    organization.supportOptions.length === 1 &&
    organization.supportOptions[0].id === "support-text"
  ) {
    return organization.supportOptions[0].description;
  }

  return [
    organization.quote,
    ...organization.supportOptions.map((option) =>
      [option.title, option.description].filter(Boolean).join("\n"),
    ),
  ]
    .filter(Boolean)
    .join("\n\n");
}
