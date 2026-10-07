import type {
  CategoryKey,
  DirectoryEntryType,
  LocationFilter,
  OrganizationLegalForm,
  PublicPositionStatus,
  ReligiousAffiliationStatus,
  OrganizationSummary,
  OrganizationType,
  OrganizationUmbrellaSummary,
  UmbrellaStructureFilter,
} from "~/lib/organizations/types";

export type DiscoverySearchIntent = "broad_family" | "umbrella" | "local" | "generic";

export type DiscoveryOrganizationLegalFormFilter = OrganizationLegalForm | "not_specified" | "all";
export type DiscoveryPublicPositionFilter = PublicPositionStatus | "undisclosed" | "all";
export type DiscoveryReligiousAffiliationFilter =
  | ReligiousAffiliationStatus
  | "undisclosed"
  | "all";

export type DiscoveryFilters = {
  query: string;
  category: CategoryKey | "all";
  organizationLegalForm: DiscoveryOrganizationLegalFormFilter;
  organizationType: OrganizationType | "all";
  umbrellaStructure: UmbrellaStructureFilter;
  publicPositionStatus: DiscoveryPublicPositionFilter;
  religiousAffiliationStatus: DiscoveryReligiousAffiliationFilter;
  locationFilter: LocationFilter;
};

export type DiscoveryResultItem =
  | {
      type: "space";
      organization: OrganizationSummary;
      umbrellaContext: OrganizationUmbrellaSummary | null;
      rankReason: "local_match" | "umbrella_match" | "text_match" | "filter_match";
    }
  | {
      type: "umbrella_group";
      umbrella: OrganizationUmbrellaSummary;
      organizations: OrganizationSummary[];
      matchingCount: number;
      matchedAreas: string[];
      isExplicitUmbrellaMatch: boolean;
    };

export type DiscoveryMapFocus =
  | { type: "none" }
  | { type: "space"; slug: string }
  | { type: "umbrella_group"; umbrellaId: string; childSlugs: string[] };

export type DiscoveryPayload = {
  filters: DiscoveryFilters;
  intent: DiscoverySearchIntent;
  organizations: OrganizationSummary[];
  results: DiscoveryResultItem[];
  focus: DiscoveryMapFocus;
};

/**
 * Compact, public projection of one approved directory entry: only what
 * filtering, result composition, and the map need. Card details (description,
 * logo) are fetched separately for the visible page.
 */
export type DiscoveryIndexEntry = {
  id: string;
  slug: string;
  name: string;
  acronym: string;
  organizationType: DirectoryEntryType;
  primaryCategory: CategoryKey;
  categories: string[];
  city: string;
  neighborhood: string;
  location: { latitude: number; longitude: number } | null;
  isUmbrella: boolean;
  aliases: string[];
  umbrellaId: string | null;
  umbrellaRelationshipLabel: string | null;
  umbrellaSortOrder: number;
  organizationLegalForm: OrganizationLegalForm | null;
  publicPositionStatus: PublicPositionStatus | null;
  religiousAffiliationStatus: ReligiousAffiliationStatus | null;
};

export type DiscoveryIndex = {
  version: number;
  entries: DiscoveryIndexEntry[];
};

export type DiscoverySearchHit = {
  id: string;
  rank: number;
  viaUmbrella: boolean;
};
