import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";

import { CategoryFilterChip } from "./category-filter-chip";
import * as styles from "./discovery-filters-bar.css";
import { LocationFilterChip } from "./location-filter-chip";
import { MoreFiltersChip } from "./more-filters-chip";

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
          <Button
            fullWidth
            key={mode}
            onClick={() => filterActions.setOrganizationType(mode)}
            size="sm"
            type="button"
            variant={organizationType === mode ? "primary" : "quiet"}
          >
            {mode === "space" ? t("Spaces") : mode === "initiative" ? t("Initiatives") : t("All")}
          </Button>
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
