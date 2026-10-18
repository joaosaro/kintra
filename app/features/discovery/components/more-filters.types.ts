import type { ReactNode } from "react";
import type {
  DiscoveryOrganizationLegalFormFilter,
  DiscoveryPublicPositionFilter,
  DiscoveryReligiousAffiliationFilter,
} from "~/lib/discovery/types";

export type MoreFiltersValues = {
  organizationLegalForm: DiscoveryOrganizationLegalFormFilter;
  publicPositionStatus: DiscoveryPublicPositionFilter;
  religiousAffiliationStatus: DiscoveryReligiousAffiliationFilter;
};

export type MoreFiltersActions = {
  onOrganizationLegalFormChange: (value: DiscoveryOrganizationLegalFormFilter) => void;
  onPublicPositionStatusChange: (value: DiscoveryPublicPositionFilter) => void;
  onReligiousAffiliationStatusChange: (value: DiscoveryReligiousAffiliationFilter) => void;
};

/**
 * A filter whose own chip didn't fit the search bar, shown as an extra tab in
 * More filters instead.
 */
export type MoreFiltersOverflowTab = {
  active: boolean;
  clear: () => void;
  content: ReactNode;
  id: string;
  label: string;
};
