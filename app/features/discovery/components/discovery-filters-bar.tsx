import { useTranslation } from "react-i18next";

import { CategoryFilterChip } from "./category-filter-chip";
import { LocationFilterChip } from "./location-filter-chip";
import { MoreFiltersChip } from "./more-filters-chip";
import * as styles from "./results-panel.css";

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
  isInitiativeMode,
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
      <div className={styles.modeSwitch} aria-label={t("Discovery mode")}>
        {(["space", "initiative", "all"] as const).map((mode) => (
          <button
            className={`${styles.modeButton} ${
              organizationType === mode ? styles.modeButtonActive : ""
            }`}
            key={mode}
            onClick={() => filterActions.setOrganizationType(mode)}
            type="button"
          >
            {mode === "space" ? t("Spaces") : mode === "initiative" ? t("Initiatives") : t("All")}
          </button>
        ))}
      </div>
      <form className={styles.search} role="search" aria-label={t("Discover organizations")}>
        <input
          type="search"
          aria-label={t("Search organizations")}
          placeholder={
            isInitiativeMode
              ? t("Search by topic, community, activity, or area")
              : t("Search by name, neighborhood, or topic")
          }
          value={query}
          onChange={(event) => filterActions.setQuery(event.target.value)}
        />
      </form>
      <div className={styles.filters}>
        <LocationFilterChip
          locationFilter={locationFilter}
          allOrganizations={allOrganizations}
          onLocationChange={filterActions.setLocationFilter}
        />
        <CategoryFilterChip category={category} onCategoryChange={filterActions.setCategory} />
        <MoreFiltersChip
          organizationLegalForm={organizationLegalForm}
          onOrganizationLegalFormChange={filterActions.setOrganizationLegalForm}
          umbrellaStructure={umbrellaStructure}
          publicPositionStatus={publicPositionStatus}
          religiousAffiliationStatus={religiousAffiliationStatus}
          onUmbrellaStructureChange={filterActions.setUmbrellaStructure}
          onPublicPositionStatusChange={filterActions.setPublicPositionStatus}
          onReligiousAffiliationStatusChange={filterActions.setReligiousAffiliationStatus}
        />
      </div>
    </>
  );
}
