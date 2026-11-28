import type { LocationVisibility } from "~/lib/organizations/location-privacy";
import type {
  CategoryKey,
  OrganizationLegalForm,
  OrganizationType,
  PublicPositionStatus,
  ReligiousAffiliationStatus,
} from "~/lib/organizations/types";

export const submissionStatuses = ["pending_review", "approved", "rejected", "archived"] as const;

export type SubmissionStatus = (typeof submissionStatuses)[number];

export {
  locationVisibilities,
  type LocationVisibility,
} from "~/lib/organizations/location-privacy";

export type SubmissionFormValues = {
  /** Absent when the form has no activities field, so saving leaves them unchanged. */
  activities?: string | null;
  address: string;
  category: CategoryKey | null;
  categories: string[];
  city: string;
  claimRequested: boolean;
  contactEmail: string;
  description: string;
  entranceCriteria: string | null;
  howToJoin: string | null;
  latitude: number | null;
  locationVisibility: LocationVisibility | null;
  longitude: number | null;
  name: string;
  neighborhood: string;
  organizationLegalForm: OrganizationLegalForm | null;
  organizationType: OrganizationType | null;
  sourceUrl: string | null;
  submitterRelationship: string;
  supportingNote: string | null;
  websiteUrl: string;
};

export type SubmissionRecord = Omit<SubmissionFormValues, "organizationType"> & {
  acronym: string | null;
  createdAt: string;
  id: string;
  logo: SubmissionLogo | null;
  organizationType: OrganizationType;
  hasRepresentative: boolean;
  publicPositionStatus: PublicPositionStatus | null;
  publicPositionText: string | null;
  religiousAffiliationStatus: ReligiousAffiliationStatus | null;
  religiousAffiliationText: string | null;
  slug: string | null;
  status: SubmissionStatus;
  submittedAt: string | null;
  submitterId: string | null;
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
