import { categories } from "~/lib/organizations/fixtures";
import {
  organizationLegalForms,
  organizationTypes,
  type CategoryKey,
  type OrganizationLegalForm,
  type OrganizationType,
} from "~/lib/organizations/types";

import { validateOrganizationType } from "./organization-type-validation";
import {
  locationVisibilities,
  type LocationVisibility,
  type SubmissionFormValues,
  type SubmissionStatus,
} from "./types";

export const MAX_SUBMISSION_PHOTOS = 2;
export const MAX_SUBMISSION_PHOTO_BYTES = 500 * 1024;
export const SUBMISSION_PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_ORGANIZATION_LOGO_BYTES = 100 * 1024;
export const ORGANIZATION_LOGO_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type SubmissionErrors = Partial<
  Record<keyof SubmissionFormValues | "evidence" | "location" | "form", string>
>;

type RawSubmissionForm = Record<
  keyof Omit<
    SubmissionFormValues,
    | "category"
    | "categories"
    | "latitude"
    | "locationVisibility"
    | "longitude"
    | "organizationLegalForm"
    | "organizationType"
    | "entranceCriteria"
    | "entranceCriteriaEn"
    | "entranceCriteriaPt"
    | "sourceUrl"
    | "supportingNote"
  >,
  string
> & {
  entranceCriteria: string;
  entranceCriteriaEn: string;
  entranceCriteriaPt: string;
  categories: string[];
  latitude: string;
  locationVisibility: string;
  longitude: string;
  organizationLegalForm: string;
  organizationType: string;
  sourceUrl: string;
  supportingNote: string;
};

function nullableText(value: string) {
  const normalized = value.trim();

  return normalized ? normalized : null;
}

function nullableNumber(value: string) {
  const normalized = value.trim();

  if (!normalized) {
    return null;
  }
  const number = Number(normalized);

  return Number.isFinite(number) ? number : Number.NaN;
}

function nullableOrganizationLegalForm(value: string) {
  return organizationLegalForms.includes(value as OrganizationLegalForm)
    ? (value as OrganizationLegalForm)
    : null;
}

function nullableOrganizationType(value: string) {
  return organizationTypes.includes(value as OrganizationType) ? (value as OrganizationType) : null;
}

function isHttpUrl(value: string) {
  try {
    const url = new URL(value);

    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function normalizeSubmissionForm(raw: RawSubmissionForm): SubmissionFormValues {
  const validKeys = new Set<string>(categories.map((c) => c.key));
  const uniqueCategories = [...new Set(raw.categories)];
  const predefined = uniqueCategories.filter((k) => validKeys.has(k)) as CategoryKey[];
  const custom = uniqueCategories.filter((k) => !validKeys.has(k) && k.trim().length > 0);
  const category = predefined[0] ?? null;
  const additionalCategories = [...predefined.slice(1), ...custom];
  const locationVisibility = locationVisibilities.includes(
    raw.locationVisibility as LocationVisibility,
  )
    ? (raw.locationVisibility as LocationVisibility)
    : null;
  const descriptionPt = raw.descriptionPt.trim();
  const descriptionEn = raw.descriptionEn.trim();
  const entranceCriteriaPt = nullableText(raw.entranceCriteriaPt);
  const entranceCriteriaEn = nullableText(raw.entranceCriteriaEn);

  return {
    address: raw.address.trim(),
    category,
    categories: additionalCategories,
    city: raw.city.trim(),
    contactEmail: raw.contactEmail.trim(),
    description: descriptionPt || descriptionEn,
    descriptionEn,
    descriptionPt,
    entranceCriteria: entranceCriteriaPt || entranceCriteriaEn,
    entranceCriteriaEn,
    entranceCriteriaPt,
    latitude: nullableNumber(raw.latitude),
    locationVisibility,
    longitude: nullableNumber(raw.longitude),
    name: raw.name.trim(),
    neighborhood: raw.neighborhood.trim(),
    organizationLegalForm: nullableOrganizationLegalForm(raw.organizationLegalForm.trim()),
    organizationType: nullableOrganizationType(raw.organizationType.trim()),
    sourceUrl: nullableText(raw.sourceUrl),
    submitterRelationship: raw.submitterRelationship.trim(),
    supportingNote: nullableText(raw.supportingNote),
    websiteUrl: raw.websiteUrl.trim(),
  };
}

export function submissionFormFromFormData(formData: FormData) {
  const value = (name: string) => String(formData.get(name) ?? "");
  const legacyDescription = value("description");
  const legacyEntranceCriteria = value("entranceCriteria");
  const hasDescriptionPt = formData.has("descriptionPt");
  const hasDescriptionEn = formData.has("descriptionEn");
  const hasEntranceCriteriaPt = formData.has("entranceCriteriaPt");
  const hasEntranceCriteriaEn = formData.has("entranceCriteriaEn");
  const descriptionPt = hasDescriptionPt ? value("descriptionPt") : "";
  const descriptionEn = hasDescriptionEn
    ? value("descriptionEn")
    : !hasDescriptionPt
      ? legacyDescription
      : "";
  const entranceCriteriaPt = hasEntranceCriteriaPt ? value("entranceCriteriaPt") : "";
  const entranceCriteriaEn = hasEntranceCriteriaEn
    ? value("entranceCriteriaEn")
    : !hasEntranceCriteriaPt
      ? legacyEntranceCriteria
      : "";

  return normalizeSubmissionForm({
    address: value("address"),
    categories: formData.getAll("categories").map(String),
    city: value("city"),
    contactEmail: value("contactEmail"),
    description: descriptionPt || descriptionEn || legacyDescription,
    descriptionEn,
    descriptionPt,
    entranceCriteria: entranceCriteriaPt || entranceCriteriaEn || legacyEntranceCriteria,
    entranceCriteriaEn,
    entranceCriteriaPt,
    latitude: value("latitude"),
    locationVisibility: value("locationVisibility"),
    longitude: value("longitude"),
    name: value("name"),
    neighborhood: value("neighborhood"),
    organizationLegalForm: value("organizationLegalForm"),
    organizationType: value("organizationType"),
    sourceUrl: value("sourceUrl"),
    submitterRelationship: value("submitterRelationship"),
    supportingNote: value("supportingNote"),
    websiteUrl: value("websiteUrl"),
  });
}

export function validateSubmission(
  values: SubmissionFormValues,
  raw?: { organizationLegalForm?: string; organizationType?: string },
): SubmissionErrors {
  const errors: SubmissionErrors = {};
  const rawOrganizationType = raw?.organizationType?.trim() ?? "";

  if (!values.organizationLegalForm) {
    errors.organizationLegalForm = "Choose a legal form.";
  }

  const organizationTypeError =
    rawOrganizationType && !values.organizationType
      ? "Choose a valid entity type."
      : validateOrganizationType(values.organizationType);

  if (organizationTypeError) {
    errors.organizationType = organizationTypeError;
  }

  if (values.contactEmail && !isEmail(values.contactEmail)) {
    errors.contactEmail = "Enter a valid email address.";
  }

  if (values.websiteUrl && !isHttpUrl(values.websiteUrl)) {
    errors.websiteUrl = "Enter a website beginning with http:// or https://.";
  }

  if (values.sourceUrl && !isHttpUrl(values.sourceUrl)) {
    errors.sourceUrl = "Enter a source beginning with http:// or https://.";
  }

  if (
    values.latitude !== null &&
    (!Number.isFinite(values.latitude) || values.latitude < -90 || values.latitude > 90)
  ) {
    errors.latitude = "Latitude must be between -90 and 90.";
  }

  if (
    values.longitude !== null &&
    (!Number.isFinite(values.longitude) || values.longitude < -180 || values.longitude > 180)
  ) {
    errors.longitude = "Longitude must be between -180 and 180.";
  }

  const required: Array<[keyof SubmissionFormValues, string]> = [
    ["name", "Add an organization name."],
    ["description", "Add a description in Portuguese or English."],
    ["category", "Choose a category."],
    ["neighborhood", "Add a neighborhood."],
    ["locationVisibility", "Choose a location privacy level."],
    ["submitterRelationship", "Describe your relationship."],
  ];

  for (const [field, message] of required) {
    if (!values[field]) {
      errors[field] = message;
    }
  }

  if (!values.sourceUrl && !values.supportingNote) {
    errors.evidence = "Add a source URL or a supporting note.";
  }

  if (
    values.locationVisibility === "exact" &&
    (!values.address || values.latitude === null || values.longitude === null)
  ) {
    errors.location = "Exact locations require an address and coordinates.";
  }

  if (
    values.locationVisibility === "approximate" &&
    (values.latitude === null || values.longitude === null)
  ) {
    errors.location = "Approximate locations require coordinates.";
  }

  return errors;
}

type PhotoLike = { name: string; size: number; type: string };

export function validatePhotoFiles(files: PhotoLike[]) {
  const errors: string[] = [];

  if (files.length > MAX_SUBMISSION_PHOTOS) {
    errors.push("Choose no more than 2 photos.");
  }

  for (const file of files.slice(0, MAX_SUBMISSION_PHOTOS)) {
    if (!SUBMISSION_PHOTO_TYPES.includes(file.type as never)) {
      errors.push(`${file.name} must be a JPEG, PNG, or WebP image.`);
    }

    if (file.size > MAX_SUBMISSION_PHOTO_BYTES) {
      errors.push(`${file.name} must be 500 KB or smaller.`);
    }
  }

  return errors;
}

export function validateLogoFile(file: PhotoLike) {
  const errors: string[] = [];

  if (!ORGANIZATION_LOGO_TYPES.includes(file.type as never)) {
    errors.push(`${file.name} must be a JPEG, PNG, or WebP image.`);
  }

  if (file.size > MAX_ORGANIZATION_LOGO_BYTES) {
    errors.push(`${file.name} must be 100 KB or smaller.`);
  }

  return errors;
}

const statusLabels: Record<SubmissionStatus, string> = {
  approved: "Approved",
  archived: "Archived",
  pending_review: "Under review",
  rejected: "Rejected",
};

export function getSubmissionStatusLabel(status: SubmissionStatus) {
  return statusLabels[status];
}
