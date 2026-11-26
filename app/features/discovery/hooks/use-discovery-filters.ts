import { useEffect, useMemo, useReducer, useState } from "react";

import {
  getLocationScopeKey,
  readStoredLocationFilter,
  writeStoredLocationFilter,
} from "../components/discovery-filtering";

import type {
  DiscoveryFilters,
  DiscoveryOrganizationLegalFormFilter,
  DiscoveryPublicPositionFilter,
  DiscoveryReligiousAffiliationFilter,
} from "~/lib/discovery/types";
import type {
  CategoryKey,
  LocationFilter,
  OrganizationType,
  UmbrellaStructureFilter,
} from "~/lib/organizations/types";

type DiscoveryFilterAction =
  | { type: "setQuery"; value: string }
  | { type: "setCategory"; value: CategoryKey | "all" }
  | { type: "setOrganizationLegalForm"; value: DiscoveryOrganizationLegalFormFilter }
  | { type: "setOrganizationType"; value: OrganizationType | "all" }
  | { type: "setUmbrellaStructure"; value: UmbrellaStructureFilter }
  | { type: "setPublicPositionStatus"; value: DiscoveryPublicPositionFilter }
  | { type: "setReligiousAffiliationStatus"; value: DiscoveryReligiousAffiliationFilter }
  | { type: "setLocationFilter"; value: LocationFilter }
  | { type: "reset"; value: DiscoveryFilters }
  | { type: "restoreLocationFilter"; value: LocationFilter };

function discoveryFiltersReducer(
  filters: DiscoveryFilters,
  action: DiscoveryFilterAction,
): DiscoveryFilters {
  switch (action.type) {
    case "reset":
      return action.value;
    case "setQuery":
      return { ...filters, query: action.value };
    case "setCategory":
      return { ...filters, category: action.value };
    case "setOrganizationLegalForm":
      return { ...filters, organizationLegalForm: action.value };
    case "setOrganizationType":
      return { ...filters, organizationType: action.value };
    case "setUmbrellaStructure":
      return { ...filters, umbrellaStructure: action.value };
    case "setPublicPositionStatus":
      return { ...filters, publicPositionStatus: action.value };
    case "setReligiousAffiliationStatus":
      return { ...filters, religiousAffiliationStatus: action.value };
    case "restoreLocationFilter":
      return { ...filters, locationFilter: action.value };
    case "setLocationFilter": {
      const scopeChanged =
        getLocationScopeKey(action.value) !== getLocationScopeKey(filters.locationFilter);

      if (!scopeChanged) {
        return { ...filters, locationFilter: action.value };
      }

      return {
        ...filters,
        category: "all",
        locationFilter: action.value,
        organizationLegalForm: "all",
        organizationType: "all",
        publicPositionStatus: "all",
        query: "",
        religiousAffiliationStatus: "all",
        umbrellaStructure: "all",
      };
    }
    default:
      return filters;
  }
}

export function useDiscoveryFilters(
  initialFilters: DiscoveryFilters,
  { restoreStoredLocation = true }: { restoreStoredLocation?: boolean } = {},
) {
  const [filters, dispatch] = useReducer(discoveryFiltersReducer, initialFilters);
  const [locationFilterRestored, setLocationFilterRestored] = useState(false);

  useEffect(() => {
    // A linked place is shown without replacing the saved one.
    if (!restoreStoredLocation) {
      return;
    }

    const restoreTimer = window.setTimeout(() => {
      const storedLocationFilter = readStoredLocationFilter(window.localStorage);

      if (storedLocationFilter) {
        dispatch({ type: "restoreLocationFilter", value: storedLocationFilter });
      }

      setLocationFilterRestored(true);
    }, 0);

    return () => window.clearTimeout(restoreTimer);
  }, [restoreStoredLocation]);

  useEffect(() => {
    if (!locationFilterRestored) {
      return;
    }

    writeStoredLocationFilter(window.localStorage, filters.locationFilter);
  }, [filters.locationFilter, locationFilterRestored]);

  const actions = useMemo(
    () => ({
      setCategory: (value: CategoryKey | "all") => dispatch({ type: "setCategory", value }),
      setLocationFilter: (value: LocationFilter) => {
        // A place the visitor picks is saved, even after arriving by a link.
        setLocationFilterRestored(true);
        dispatch({ type: "setLocationFilter", value });
      },
      setOrganizationLegalForm: (value: DiscoveryOrganizationLegalFormFilter) =>
        dispatch({ type: "setOrganizationLegalForm", value }),
      setOrganizationType: (value: OrganizationType | "all") =>
        dispatch({ type: "setOrganizationType", value }),
      setPublicPositionStatus: (value: DiscoveryPublicPositionFilter) =>
        dispatch({ type: "setPublicPositionStatus", value }),
      setQuery: (value: string) => dispatch({ type: "setQuery", value }),
      setReligiousAffiliationStatus: (value: DiscoveryReligiousAffiliationFilter) =>
        dispatch({ type: "setReligiousAffiliationStatus", value }),
      reset: () => dispatch({ type: "reset", value: initialFilters }),
      setUmbrellaStructure: (value: UmbrellaStructureFilter) =>
        dispatch({ type: "setUmbrellaStructure", value }),
    }),
    [initialFilters],
  );

  return { actions, filters };
}

export type DiscoveryFilterActions = ReturnType<typeof useDiscoveryFilters>["actions"];
