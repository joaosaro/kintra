import type { SupportedLocale } from "~/lib/i18n";
import type en from "~/locales/en";

type TranslationKey = keyof typeof en;

export type CategoryKey =
  | "food"
  | "culture"
  | "environment"
  | "housing"
  | "education"
  | "mobility"
  | "health"
  | "other";

export type TagKey =
  | "volunteering"
  | "family-friendly"
  | "children"
  | "elderly"
  | "accessible"
  | "lgbtqia-plus"
  | "migrant-friendly"
  | "english-speaking"
  | "portuguese-speaking"
  | "women-led"
  | "open-to-new-members"
  | "recurring-events"
  | "mutual-aid"
  | "workshops"
  | "advocacy"
  | "political"
  | "faith-based"
  | "cooperative"
  | "informal-collective"
  | "registered-association"
  | "nature"
  | "cultural"
  | "sports"
  | "mobility";

export type Category = {
  key: CategoryKey;
  label: TranslationKey;
  tone: string;
  text: string;
};

export const publicPositionStatuses = [
  "none_disclosed",
  "unofficial_tendency",
  "official_alignment",
] as const;

export type PublicPositionStatus = (typeof publicPositionStatuses)[number];

export const organizationLegalForms = ["association", "cooperative", "informal"] as const;

export type OrganizationLegalForm = (typeof organizationLegalForms)[number];

export const organizationTypes = ["space", "initiative"] as const;

export type OrganizationType = (typeof organizationTypes)[number];

export type OrganizationSummary = {
  slug: string;
  name: string;
  nameFallbackLocale: SupportedLocale | null;
  logoUrl: string | null;
  organizationLegalForm: OrganizationLegalForm | null;
  organizationType: OrganizationType | null;
  primaryCategory: CategoryKey;
  categories: string[];
  neighborhood: string;
  city: string;
  shortDescription: string;
  shortDescriptionFallbackLocale: SupportedLocale | null;
  distanceLabel?: string;
  location: { latitude: number; longitude: number } | null;
};

export type OrganizationDetail = OrganizationSummary & {
  id: string;
  ownerUserId: string | null;
  acronym: string;
  nameEn: string;
  namePt: string;
  heroImageUrl: string | null;
  heroImageUrls: string[];
  description: string;
  descriptionEn: string;
  descriptionPt: string;
  descriptionFallbackLocale: SupportedLocale | null;
  entranceCriteria: string | null;
  entranceCriteriaEn: string | null;
  entranceCriteriaPt: string | null;
  entranceCriteriaFallbackLocale: SupportedLocale | null;
  organizationLegalForm: OrganizationLegalForm | null;
  activityLabel?: string;
  hoursLabel?: string;
  address: string;
  postalCode: string;
  websiteUrl: string;
  email: string;
  phone: string;
  tags: string[];
  quote: string;
  publicPositionStatus: PublicPositionStatus;
  publicPositionText: string | null;
  publicPositionTextEn: string | null;
  publicPositionTextPt: string | null;
  publicPositionTextFallbackLocale: SupportedLocale | null;
  activities: Array<{
    id: string;
    dateLabel: string;
    timeLabel: string;
    title: string;
    description: string;
    imageTone: "brunch" | "jars" | "clothes";
  }>;
  supportOptions: Array<{
    id: string;
    title: string;
    description: string;
    category: CategoryKey;
  }>;
  recommendations: Array<{
    slug: string;
    name: string;
    category: CategoryKey;
    categoryLabel: string;
    neighborhood: string;
    distanceLabel?: string;
  }>;
};

export type LocationFilter =
  | { type: "city"; city: string }
  | { type: "neighborhood"; city: string; neighborhood: string };

export type OrganizationFilters = {
  query?: string;
  category?: CategoryKey | "all";
  organizationLegalForm?: OrganizationLegalForm | "all";
  organizationType?: OrganizationType | "all";
};
