import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { Button, IconButton } from "~/components/ui/button";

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
  onSortChange: (sort: "nearby" | "recent") => void;
  sort: "nearby" | "recent";
};

export function DiscoveryFiltersBar({
  allOrganizations,
  filterActions,
  filters,
  isInitiativeMode,
  onSortChange,
  sort,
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
        <Icon name="search" />
        <input
          type="search"
          aria-label={t("Search organizations")}
          placeholder={
            isInitiativeMode
              ? t("Search by name, interest, activity, or place")
              : t("Search by name, interest, activity, or place")
          }
          value={query}
          onChange={(event) => {
            filterActions.setQuery(event.target.value);
          }}
        />
      </form>
      <div className={styles.filters}>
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
        <div className={styles.sortControls} aria-label={t("Sort results")} role="group">
          <IconButton
            aria-label={t("Popular nearby")}
            aria-pressed={sort === "nearby"}
            onClick={() => onSortChange("nearby")}
            size="sm"
            title={t("Popular nearby")}
            type="button"
            variant={sort === "nearby" ? "primary" : "secondary"}
          >
            <Icon name="map-pin" />
          </IconButton>
          <IconButton
            aria-label={t("Recently active")}
            aria-pressed={sort === "recent"}
            onClick={() => onSortChange("recent")}
            size="sm"
            title={t("Recently active")}
            type="button"
            variant={sort === "recent" ? "primary" : "secondary"}
          >
            <Icon name="clock" />
          </IconButton>
        </div>
      </div>
    </>
  );
}
