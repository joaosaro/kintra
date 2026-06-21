import type {
  CategoryKey,
  OrganizationLegalForm,
  OrganizationType,
  PublicPositionStatus,
} from "~/lib/organizations/types";

export const submissionStatuses = ["pending_review", "approved", "rejected", "archived"] as const;

export type SubmissionStatus = (typeof submissionStatuses)[number];

export const locationVisibilities = ["exact", "approximate", "neighborhood_only"] as const;

export type LocationVisibility = (typeof locationVisibilities)[number];

export type SubmissionFormValues = {
  address: string;
  category: CategoryKey | null;
  categories: string[];
  city: string;
  contactEmail: string;
  description: string;
  descriptionEn: string;
  descriptionPt: string;
  entranceCriteria: string | null;
  entranceCriteriaEn: string | null;
  entranceCriteriaPt: string | null;
  latitude: number | null;
  locationVisibility: LocationVisibility | null;
  longitude: number | null;
  name: string;
  nameEn: string;
  namePt: string;
  neighborhood: string;
  organizationLegalForm: OrganizationLegalForm | null;
  organizationType: OrganizationType | null;
  sourceUrl: string | null;
  submitterRelationship: string;
  supportingNote: string | null;
  websiteUrl: string;
};

export type SubmissionRecord = SubmissionFormValues & {
  acronym: string | null;
  createdAt: string;
  id: string;
  logo: SubmissionLogo | null;
  ownerUserId: string | null;
  publicPositionStatus: PublicPositionStatus;
  publicPositionText: string | null;
  publicPositionTextEn: string | null;
  publicPositionTextPt: string | null;
  slug: string | null;
  status: SubmissionStatus;
  submittedAt: string | null;
  submitterId: string;
  updatedAt: string;
};

export type SubmissionPhoto = {
  byteSize: number;
  id: string;
  mimeType: string;
  objectPath: string;
  originalName: string;
  signedUrl?: string;
  sortOrder: number;
};

export type SubmissionLogo = {
  byteSize: number;
  mimeType: string;
  objectPath: string;
  originalName: string;
  signedUrl?: string;
};
