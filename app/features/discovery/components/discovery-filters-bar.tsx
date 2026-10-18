import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";

import { CategoryFilterChip } from "./category-filter-chip";
import * as styles from "./discovery-filters-bar.css";
import { LocationFilterChip } from "./location-filter-chip";
import { MoreFiltersChip } from "./more-filters-chip";
import { StructureFilterChip } from "./structure-filter-chip";

import type { DiscoveryFilterActions } from "../hooks/use-discovery-filters";
import type { DiscoveryFilters } from "~/lib/discovery/types";
import type { OrganizationSummary } from "~/lib/organizations/types";

type DiscoveryFiltersBarProps = {
  allOrganizations: OrganizationSummary[];
  filterActions: DiscoveryFilterActions;
  filters: DiscoveryFilters;
  isInitiativeMode: boolean;
};

export function DiscoveryFiltersBar({
  allOrganizations,
  filterActions,
  filters,
}: DiscoveryFiltersBarProps) {
  const { t } = useTranslation();
  const {
    category,
    locationFilter,
    organizationLegalForm,
    organizationType,
    publicPositionStatus,
    query,
    religiousAffiliationStatus,
    umbrellaStructure,
  } = filters;

  return (
    <>
      <form className={styles.search} role="search" aria-label={t("Discover organizations")}>
        <Icon name="search" />
        <input
          type="search"
          aria-label={t("Search organizations")}
          placeholder={t("Search by name, interest, activity, or place")}
          value={query}
          onChange={(event) => {
            filterActions.setQuery(event.target.value);
          }}
        />
      </form>
      <div className={styles.filters}>
        <div className={styles.modeSwitch} aria-label={t("Discovery mode")} role="group">
          {(["all", "space", "initiative"] as const).map((mode) => (
            <button
              aria-pressed={organizationType === mode}
              className={styles.modeOption}
              key={mode}
              onClick={() => filterActions.setOrganizationType(mode)}
              type="button"
            >
              {mode === "space"
                ? t("Has a space")
                : mode === "initiative"
                  ? t("No fixed space")
                  : t("All")}
            </button>
          ))}
        </div>
        <span className={styles.divider} aria-hidden="true" />
        <LocationFilterChip
          locationFilter={locationFilter}
          allOrganizations={allOrganizations}
          onLocationChange={(value) => {
            filterActions.setLocationFilter(value);
          }}
        />
        <CategoryFilterChip
          category={category}
          onCategoryChange={(value) => {
            filterActions.setCategory(value);
          }}
        />
        <StructureFilterChip
          umbrellaStructure={umbrellaStructure}
          onUmbrellaStructureChange={filterActions.setUmbrellaStructure}
        />
        <MoreFiltersChip
          organizationLegalForm={organizationLegalForm}
          onOrganizationLegalFormChange={filterActions.setOrganizationLegalForm}
          publicPositionStatus={publicPositionStatus}
          religiousAffiliationStatus={religiousAffiliationStatus}
          onPublicPositionStatusChange={filterActions.setPublicPositionStatus}
          onReligiousAffiliationStatusChange={filterActions.setReligiousAffiliationStatus}
        />
      </div>
    </>
  );
}
