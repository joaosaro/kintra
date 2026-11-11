import type { SubmissionErrors } from "~/lib/submissions/validation";

// `minutes` is a rough estimate of how long each step takes to fill in.
// Step 0 is the eligibility criteria: read before starting, so it is numbered 0 and not counted.
export const submissionSteps = [
  { id: "criteria", label: "Criteria", minutes: 1 },
  { id: "type", label: "Type", minutes: 1 },
  { id: "about", label: "About", minutes: 3 },
  { id: "place", label: "Place", minutes: 1 },
  { id: "contact", label: "Contact", minutes: 1 },
  { id: "photos", label: "Photos", minutes: 1 },
] as const;

export type SubmissionStepId = (typeof submissionSteps)[number]["id"];

/** Number of steps with fields to fill in (everything after step 0). */
export const countedSteps = submissionSteps.length - 1;

export function stepIndex(id: SubmissionStepId): number {
  return submissionSteps.findIndex((step) => step.id === id);
}

// Every error key belongs to the step that shows its field, so a server error reopens that step.
// `form` errors are shown above the steps and don't move the user.
const errorStep: Record<keyof SubmissionErrors, SubmissionStepId | null> = {
  activities: "about",
  address: "place",
  categories: "about",
  category: "about",
  city: "place",
  claimRequested: "contact",
  contactEmail: "contact",
  description: "about",
  entranceCriteria: "about",
  evidence: "contact",
  form: null,
  howToJoin: "about",
  latitude: "place",
  location: "place",
  locationVisibility: "place",
  longitude: "place",
  mediaRights: "photos",
  name: "about",
  neighborhood: "place",
  organizationLegalForm: "about",
  organizationType: "type",
  sourceUrl: "contact",
  submitterRelationship: "contact",
  supportingNote: "contact",
  websiteUrl: "contact",
};

/** Estimated minutes to finish, counting the current step and the ones after it. */
export function minutesLeft(current: number): number {
  return submissionSteps.slice(current).reduce((total, step) => total + step.minutes, 0);
}

/** Index of the earliest step with a field error, or null when there is none. */
export function firstStepWithError(errors: SubmissionErrors): number | null {
  const indexes = (Object.keys(errors) as (keyof SubmissionErrors)[])
    .filter((key) => errors[key])
    .map((key) => errorStep[key])
    .filter((step): step is SubmissionStepId => step !== null)
    .map(stepIndex);

  return indexes.length > 0 ? Math.min(...indexes) : null;
}
