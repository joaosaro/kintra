import type en from "~/locales/en";

type TranslationKey = keyof typeof en;

export type CategoryKey =
  | "food"
  | "culture"
  | "environment"
  | "housing"
  | "education"
  | "boardgames"
  | "mobility"
  | "leisure"
  | "health"
  | "sports"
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
  "neutral",
  "unofficial_tendency",
  "official_alignment",
] as const;

export type PublicPositionStatus = (typeof publicPositionStatuses)[number];

export const religiousAffiliationStatuses = [
  "non_religious",
  "faith_based",
  "official_affiliation",
] as const;

export type ReligiousAffiliationStatus = (typeof religiousAffiliationStatuses)[number];

export const umbrellaStructureFilters = [
  "all",
  "independent",
  "part_of_umbrella",
  "umbrella_only",
] as const;

export type UmbrellaStructureFilter = (typeof umbrellaStructureFilters)[number];

export const organizationLegalForms = ["association", "cooperative", "informal"] as const;

export type OrganizationLegalForm = (typeof organizationLegalForms)[number];

export const organizationTypes = ["space", "initiative"] as const;

export type OrganizationType = (typeof organizationTypes)[number];
export type DirectoryEntryType = OrganizationType | "umbrella_organization";

export type OrganizationSummary = {
  id: string;
  slug: string;
  name: string;
  acronym: string;
  logoUrl: string | null;
  organizationLegalForm: OrganizationLegalForm | null;
  organizationType: DirectoryEntryType;
  primaryCategory: CategoryKey;
  categories: string[];
  neighborhood: string;
  city: string;
  description: string;
  updatedAt?: string;
  distanceLabel?: string;
  location: { latitude: number; longitude: number } | null;
  /** Set when the public sees an area; `location` is the pin, or the area's center without one. */
  locationArea?: LocationAreaSummary | null;
  isUmbrella: boolean;
  umbrella: OrganizationUmbrellaSummary | null;
  publicPositionStatus: PublicPositionStatus | null;
  religiousAffiliationStatus: ReligiousAffiliationStatus | null;
  /** Discovery browse priority; only set on summaries built from the index. */
  listingScore?: number;
  /** People connected to the entry; only set on summaries built from the index. */
  connectionCount?: number;
};

export type LocationAreaSummary = {
  /**
   * Whether `location` is the entry's own pin rather than the area's center.
   * Missing from summaries cached before it existed, which were never pinned.
   */
  pinned?: boolean;
  /** Key into the generated location areas and their shapes. */
  key: string;
  level: "neighborhood" | "city";
  /** Radius of the circle drawn when the area has no shape. */
  radiusMeters: number;
};

export type OrganizationUmbrellaSummary = {
  id: string;
  slug: string;
  name: string;
  acronym: string;
  aliases: string[];
  description: string;
  primaryCategory: CategoryKey;
  categories: string[];
  logoUrl: string | null;
  relationshipLabel: string | null;
  sortOrder: number;
};

export type OrganizationDetail = OrganizationSummary & {
  hasVerifiedOwner: boolean;
  heroImageUrl: string | null;
  heroImageUrls: string[];
  entranceCriteria: string | null;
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
  publicPositionStatus: PublicPositionStatus | null;
  publicPositionText: string | null;
  religiousAffiliationStatus: ReligiousAffiliationStatus | null;
  religiousAffiliationText: string | null;
  activities: Array<{
    id: string;
    dateLabel: string;
    timeLabel: string;
    title: string;
    description: string;
    imageTone?: "brunch" | "jars" | "clothes";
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
  childSpaces: OrganizationSummary[];
};

export type LocationFilter =
  | { type: "region"; region: string }
  | { type: "city"; city: string }
  | { type: "neighborhood"; city: string; neighborhood: string };

export type OrganizationFilters = {
  query?: string;
  category?: CategoryKey | "all";
  organizationLegalForm?: OrganizationLegalForm | "all";
  organizationType?: OrganizationType | "all";
};
