import { useRef } from "react";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { IconButton } from "~/components/ui/button";
import { useCategories } from "~/lib/categories/use-categories";

import { CategoryFilterChip } from "./category-filter-chip";
import { DiscoveryHeadline } from "./discovery-headline";
import * as styles from "./discovery-hero.css";
import { FilterOptionGroup } from "./filter-option-group";
import { LocationFilterChip } from "./location-filter-chip";
import { MoreFiltersChip } from "./more-filters-chip";
import { getUmbrellaLabel, umbrellaOptions, type TranslateLabel } from "./more-filters-options";
import { OrganizationTypeFilterChip } from "./organization-type-filter-chip";
import { StructureFilterChip } from "./structure-filter-chip";
import { useOverflowingFilters } from "../hooks/use-overflowing-filters";

import type { MoreFiltersOverflowTab } from "./more-filters.types";
import type { DiscoveryFilterActions } from "../hooks/use-discovery-filters";
import type { DiscoveryFilters } from "~/lib/discovery/types";
import type { CategoryKey, OrganizationSummary, OrganizationType } from "~/lib/organizations/types";

type DiscoveryHeroProps = {
  filters: DiscoveryFilters;
  filterActions: DiscoveryFilterActions;
  allOrganizations: OrganizationSummary[];
  onOpenGuide?: () => void;
};

// Secondary chips that give way to More filters on small screens, in priority
// order: the last one moves first.
const overflowableFilters = ["category", "type", "structure"] as const;

type OverflowableFilter = (typeof overflowableFilters)[number];

const organizationTypeOptions: Array<OrganizationType | "all"> = ["all", "space", "initiative"];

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
  const categories = useCategories();
  const categoryOptions: Array<CategoryKey | "all"> = [
    "all",
    ...categories.list.map((category) => category.key),
  ];
  const translateLabel = t as TranslateLabel;
  const optionsRef = useRef<HTMLDivElement>(null);
  // Matches the search bar's stacked layout in discovery-hero.css.ts: keep the
  // options to one line under the search field.
  const hiddenFilters = useOverflowingFilters({
    containerRef: optionsRef,
    keys: overflowableFilters,
    query: "(max-width: 760px)",
  });
  const overflowTabs: Record<OverflowableFilter, MoreFiltersOverflowTab> = {
    category: {
      id: "category",
      label: t("Category"),
      active: filters.category !== "all",
      clear: () => filterActions.setCategory("all"),
      content: (
        <FilterOptionGroup
          label={t("Category")}
          options={categoryOptions}
          selected={filters.category}
          onChange={filterActions.setCategory}
          getLabel={(value) => (value === "all" ? t("All categories") : categories.label(value))}
        />
      ),
    },
    type: {
      id: "type",
      label: t("Type"),
      active: filters.organizationType !== "all",
      clear: () => filterActions.setOrganizationType("all"),
      content: (
        <FilterOptionGroup
          label={t("Type")}
          options={organizationTypeOptions}
          selected={filters.organizationType}
          onChange={filterActions.setOrganizationType}
          getLabel={(value) =>
            value === "all"
              ? t("All types")
              : value === "space"
                ? t("Has a space")
                : t("No fixed space")
          }
        />
      ),
    },
    structure: {
      id: "structure",
      label: t("Structure"),
      active: filters.umbrellaStructure !== "all",
      clear: () => filterActions.setUmbrellaStructure("all"),
      content: (
        <FilterOptionGroup
          label={t("Organization structure")}
          options={umbrellaOptions}
          selected={filters.umbrellaStructure}
          onChange={filterActions.setUmbrellaStructure}
          getLabel={(value) => getUmbrellaLabel(value, translateLabel)}
        />
      ),
    },
  };

  function overflowSlotProps(key: OverflowableFilter) {
    const isHidden = hiddenFilters.includes(key);

    return {
      "data-overflow-key": key,
      className: isHidden ? styles.optionHidden : styles.option,
      inert: isHidden,
    };
  }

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
        <div className={styles.options} ref={optionsRef}>
          <LocationFilterChip
            allOrganizations={allOrganizations}
            inline
            locationFilter={filters.locationFilter}
            onLocationChange={filterActions.setLocationFilter}
          />
          <span className={styles.optionsDivider} aria-hidden="true" />
          <div {...overflowSlotProps("category")}>
            <CategoryFilterChip
              category={filters.category}
              inline
              onCategoryChange={filterActions.setCategory}
            />
          </div>
          <div {...overflowSlotProps("type")}>
            <OrganizationTypeFilterChip
              inline
              organizationType={filters.organizationType}
              onOrganizationTypeChange={filterActions.setOrganizationType}
            />
          </div>
          <div {...overflowSlotProps("structure")}>
            <StructureFilterChip
              inline
              umbrellaStructure={filters.umbrellaStructure}
              onUmbrellaStructureChange={filterActions.setUmbrellaStructure}
            />
          </div>
          <MoreFiltersChip
            inline
            organizationLegalForm={filters.organizationLegalForm}
            onOrganizationLegalFormChange={filterActions.setOrganizationLegalForm}
            publicPositionStatus={filters.publicPositionStatus}
            religiousAffiliationStatus={filters.religiousAffiliationStatus}
            onPublicPositionStatusChange={filterActions.setPublicPositionStatus}
            onReligiousAffiliationStatusChange={filterActions.setReligiousAffiliationStatus}
            overflowTabs={hiddenFilters.map((key) => overflowTabs[key])}
          />
        </div>
      </form>
    </section>
  );
}
