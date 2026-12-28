import { cityExists, neighborhoodExists } from "~/lib/locations/location-taxonomy";
import { organizationTypes } from "~/lib/organizations/types";

import {
  communityIdeaOrganizerVisibilities,
  communityIdeaMemberVisibilities,
  communityIdeaParticipationTypes,
  communityIdeaStatuses,
} from "./types";

import type {
  CommunityIdeaFormValues,
  CommunityIdeaJoinValues,
  CommunityIdeaMemberVisibility,
  CommunityIdeaOrganizerVisibility,
  CommunityIdeaParticipationType,
  CommunityIdeaStatus,
} from "./types";
import type { LocationCityOption } from "~/lib/locations/location-taxonomy";
import type { CategoryKey, OrganizationType } from "~/lib/organizations/types";

export type CommunityIdeaFormErrors = Partial<
  Record<keyof CommunityIdeaFormValues | "ageConfirmation" | "form", string>
>;

export type CommunityIdeaJoinErrors = Partial<
  Record<keyof CommunityIdeaJoinValues | "ageConfirmation" | "form", string>
>;

export function hasCommunityIdeaAgeConfirmation(formData: FormData) {
  return formData.get("ageConfirmation") === "yes";
}

export function isCommunityIdeaStatus(value: string): value is CommunityIdeaStatus {
  return communityIdeaStatuses.includes(value as CommunityIdeaStatus);
}

export function isCommunityIdeaParticipationType(
  value: string,
): value is CommunityIdeaParticipationType {
  return communityIdeaParticipationTypes.includes(value as CommunityIdeaParticipationType);
}

export function isCommunityIdeaMemberVisibility(
  value: string,
): value is CommunityIdeaMemberVisibility {
  return communityIdeaMemberVisibilities.includes(value as CommunityIdeaMemberVisibility);
}

export function isCommunityIdeaOrganizerVisibility(
  value: string,
): value is CommunityIdeaOrganizerVisibility {
  return communityIdeaOrganizerVisibilities.includes(value as CommunityIdeaOrganizerVisibility);
}

export function isCommunityIdeaType(value: string): value is OrganizationType {
  return organizationTypes.includes(value as OrganizationType);
}

export function parseCommunityIdeaForm(
  formData: FormData,
  locationOptions: LocationCityOption[],
  categoryKeys: ReadonlySet<CategoryKey>,
): {
  errors: CommunityIdeaFormErrors;
  values: CommunityIdeaFormValues;
} {
  const title = String(formData.get("title") ?? "")
    .trim()
    .slice(0, 120);
  const summary = String(formData.get("summary") ?? "")
    .trim()
    .slice(0, 240);
  const description = String(formData.get("description") ?? "")
    .trim()
    .slice(0, 4000);
  const ideaTypeValue = String(formData.get("ideaType") ?? "initiative");
  const categoryValue = String(formData.get("category") ?? "");
  const city = String(formData.get("city") ?? "")
    .trim()
    .slice(0, 120);
  const neighborhood = String(formData.get("neighborhood") ?? "")
    .trim()
    .slice(0, 120);
  const visibilityValue = String(formData.get("organizerVisibility") ?? "members");
  const participationNeeds = [...new Set(formData.getAll("participationNeeds").map(String))].filter(
    isCommunityIdeaParticipationType,
  );
  const category = categoryKeys.has(categoryValue) ? categoryValue : "other";
  const ideaType = isCommunityIdeaType(ideaTypeValue) ? ideaTypeValue : "initiative";
  const organizerVisibility = isCommunityIdeaOrganizerVisibility(visibilityValue)
    ? visibilityValue
    : "members";
  const errors: CommunityIdeaFormErrors = {};

  if (!title) {
    errors.title = "Add a title.";
  }

  if (summary.length < 20) {
    errors.summary = "Add a short summary with at least 20 characters.";
  }

  if (description.length < 40) {
    errors.description = "Describe the idea with at least 40 characters.";
  }

  if (!city || !cityExists(city, locationOptions)) {
    errors.city = "Choose a city or municipality.";
  }

  if (neighborhood && !neighborhoodExists(city, neighborhood, locationOptions)) {
    errors.neighborhood = "Choose a neighborhood from the selected city.";
  }

  if (participationNeeds.length === 0) {
    errors.participationNeeds = "Choose at least one kind of help.";
  }

  if (!hasCommunityIdeaAgeConfirmation(formData)) {
    errors.ageConfirmation = "Confirm you are at least 18 before posting publicly.";
  }

  return {
    errors,
    values: {
      category,
      city,
      description,
      ideaType,
      neighborhood,
      organizerVisibility,
      participationNeeds,
      summary,
      title,
    },
  };
}

export function parseCommunityIdeaJoinForm(formData: FormData): {
  errors: CommunityIdeaJoinErrors;
  values: CommunityIdeaJoinValues;
} {
  const participationValue = String(formData.get("participationType") ?? "attend");
  const introNote = String(formData.get("introNote") ?? "")
    .trim()
    .slice(0, 600);
  const participationType = isCommunityIdeaParticipationType(participationValue)
    ? participationValue
    : "attend";
  const errors: CommunityIdeaJoinErrors = {};

  if (!hasCommunityIdeaAgeConfirmation(formData)) {
    errors.ageConfirmation = "Confirm you are at least 18 before posting publicly.";
  }

  return {
    errors,
    values: {
      introNote,
      participationType,
      visibility: formData.get("showToMembers") === "yes" ? "members" : "private",
    },
  };
}

/** Whether anyone can open the idea; drafts, reviews, and rejections stay private. */
export function isCommunityIdeaPublic(status: CommunityIdeaStatus) {
  return status === "open" || status === "paused" || status === "launched";
}

export function getCommunityIdeaStatusLabel(status: CommunityIdeaStatus) {
  const labels: Record<CommunityIdeaStatus, string> = {
    closed: "Closed",
    draft: "Draft",
    launched: "Launched",
    open: "Open",
    paused: "Paused",
    pending_review: "Pending review",
    rejected: "Rejected",
  };

  return labels[status];
}

export function getCommunityIdeaParticipationLabel(type: CommunityIdeaParticipationType) {
  const labels: Record<CommunityIdeaParticipationType, string> = {
    attend: "Attend",
    offer_skills: "Offer skills",
    offer_space: "Offer space",
    organize: "Organize",
    volunteer: "Volunteer",
  };

  return labels[type];
}

export function getCommunityIdeaTypeLabel(type: OrganizationType) {
  const labels: Record<OrganizationType, string> = {
    initiative: "No fixed space",
    space: "Has a space",
  };

  return labels[type];
}
