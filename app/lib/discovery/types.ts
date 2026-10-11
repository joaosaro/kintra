import type {
  CategoryKey,
  DirectoryEntryType,
  LocationAreaSummary,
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

/** Server-rendered first page, shown until the client has loaded the index. */
export type DiscoveryInitialView = {
  /** Result rows for the requested page(s); cards are merged on render. */
  results: DiscoveryResultItem[];
  /** Cards for `results` (see `getResultCardId`). */
  cards: OrganizationSummary[];
  hasMore: boolean;
  /** Entries matching the filters, before umbrella grouping. */
  organizationsCount: number;
  /** All approved entries in the directory. */
  directorySize: number;
};

export type DiscoveryPayload = {
  /** `directory_meta.version`; pins the index, search, and cards requests. */
  version: number;
  filters: DiscoveryFilters;
  /** Cumulative "Show more" page requested by `?page=`. */
  page: number;
  initialView: DiscoveryInitialView;
  focus: DiscoveryMapFocus;
  /** Full summaries when already available (stories); otherwise the client loads the index. */
  organizations?: OrganizationSummary[];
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
  locationArea?: LocationAreaSummary | null;
  isUmbrella: boolean;
  aliases: string[];
  umbrellaId: string | null;
  umbrellaRelationshipLabel: string | null;
  umbrellaSortOrder: number;
  organizationLegalForm: OrganizationLegalForm | null;
  publicPositionStatus: PublicPositionStatus | null;
  religiousAffiliationStatus: ReligiousAffiliationStatus | null;
  /** Browse priority from the public view (owner, how to join, recency, completeness). */
  listingScore: number;
  /** People connected to the entry (affiliations plus the owner); an aggregate only. */
  connectionCount: number;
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
