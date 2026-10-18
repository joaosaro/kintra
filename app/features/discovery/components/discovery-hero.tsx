import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { IconButton } from "~/components/ui/button";

import { CategoryFilterChip } from "./category-filter-chip";
import { DiscoveryHeadline } from "./discovery-headline";
import * as styles from "./discovery-hero.css";
import { LocationFilterChip } from "./location-filter-chip";
import { MoreFiltersChip } from "./more-filters-chip";
import { OrganizationTypeFilterChip } from "./organization-type-filter-chip";

import type { DiscoveryFilterActions } from "../hooks/use-discovery-filters";
import type { DiscoveryFilters } from "~/lib/discovery/types";
import type { OrganizationSummary } from "~/lib/organizations/types";

type DiscoveryHeroProps = {
  filters: DiscoveryFilters;
  filterActions: DiscoveryFilterActions;
  allOrganizations: OrganizationSummary[];
  onOpenGuide?: () => void;
};

/**
 * Landing hero for the home route — orients the visitor ("what is this?"), then
 * owns the whole control surface in a single bar: live search and location up
 * front, type/category/more as quiet secondary options. The list below is just
 * results.
 */
export function DiscoveryHero({
  filters,
  filterActions,
  allOrganizations,
  onOpenGuide,
}: DiscoveryHeroProps) {
  const { t } = useTranslation();

  return (
    <section className={styles.hero}>
      <div className={styles.titleRow}>
        <DiscoveryHeadline />
        {onOpenGuide ? (
          <IconButton
            aria-label={t("How it works")}
            onClick={onOpenGuide}
            size="sm"
            title={t("How it works")}
            variant="quiet"
          >
            <Icon name="spark" />
          </IconButton>
        ) : null}
      </div>

      <form
        className={styles.searchBar}
        role="search"
        aria-label={t("Discover organizations")}
        onSubmit={(event) => event.preventDefault()}
      >
        <div className={styles.searchField}>
          <span className={styles.searchIcon} aria-hidden="true">
            <Icon name="search" />
          </span>
          <input
            className={styles.searchInput}
            type="search"
            aria-label={t("Search organizations")}
            placeholder={t("Search by name or interest")}
            value={filters.query}
            onChange={(event) => filterActions.setQuery(event.target.value)}
          />
        </div>
        <span className={styles.divider} aria-hidden="true" />
        <div className={styles.options}>
          <LocationFilterChip
            allOrganizations={allOrganizations}
            inline
            locationFilter={filters.locationFilter}
            onLocationChange={filterActions.setLocationFilter}
          />
          <span className={styles.optionsDivider} aria-hidden="true" />
          <OrganizationTypeFilterChip
            inline
            organizationType={filters.organizationType}
            onOrganizationTypeChange={filterActions.setOrganizationType}
          />
          <CategoryFilterChip
            category={filters.category}
            inline
            onCategoryChange={filterActions.setCategory}
          />
          <MoreFiltersChip
            inline
            organizationLegalForm={filters.organizationLegalForm}
            onOrganizationLegalFormChange={filterActions.setOrganizationLegalForm}
            umbrellaStructure={filters.umbrellaStructure}
            publicPositionStatus={filters.publicPositionStatus}
            religiousAffiliationStatus={filters.religiousAffiliationStatus}
            onUmbrellaStructureChange={filterActions.setUmbrellaStructure}
            onPublicPositionStatusChange={filterActions.setPublicPositionStatus}
            onReligiousAffiliationStatusChange={filterActions.setReligiousAffiliationStatus}
          />
        </div>
      </form>
    </section>
  );
}
