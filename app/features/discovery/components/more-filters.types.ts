import type {
  DiscoveryOrganizationLegalFormFilter,
  DiscoveryPublicPositionFilter,
  DiscoveryReligiousAffiliationFilter,
} from "~/lib/discovery/types";
import type { UmbrellaStructureFilter } from "~/lib/organizations/types";

export type MoreFiltersValues = {
  organizationLegalForm: DiscoveryOrganizationLegalFormFilter;
  publicPositionStatus: DiscoveryPublicPositionFilter;
  religiousAffiliationStatus: DiscoveryReligiousAffiliationFilter;
  umbrellaStructure: UmbrellaStructureFilter;
};

export type MoreFiltersActions = {
  onOrganizationLegalFormChange: (value: DiscoveryOrganizationLegalFormFilter) => void;
  onPublicPositionStatusChange: (value: DiscoveryPublicPositionFilter) => void;
  onReligiousAffiliationStatusChange: (value: DiscoveryReligiousAffiliationFilter) => void;
  onUmbrellaStructureChange: (value: UmbrellaStructureFilter) => void;
};
