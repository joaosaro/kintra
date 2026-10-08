import type { OrganizationDetail } from "./types";

const activitiesTextId = "activities-text";

/** The free-text "Featured activities" is stored as a single activity entry. */
export function activitiesTextFromActivities(activities: unknown) {
  if (!Array.isArray(activities) || activities.length !== 1) {
    return null;
  }

  const [activity] = activities as Array<{ description?: unknown; id?: unknown }>;

  if (activity?.id !== activitiesTextId || typeof activity.description !== "string") {
    return null;
  }

  return activity.description.trim() || null;
}

export function activitiesFromText(text: string | null): OrganizationDetail["activities"] {
  return text
    ? [{ id: activitiesTextId, dateLabel: "", timeLabel: "", title: "", description: text }]
    : [];
}
