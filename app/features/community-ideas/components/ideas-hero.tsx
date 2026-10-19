import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { IconButton } from "~/components/ui/button";
import { CategoryFilterChip } from "~/features/discovery/components/category-filter-chip";
import * as styles from "~/features/discovery/components/discovery-hero.css";
import { LocationFilterChip } from "~/features/discovery/components/location-filter-chip";
import { OrganizationTypeFilterChip } from "~/features/discovery/components/organization-type-filter-chip";

import { IdeaStageFilterChip } from "./idea-stage-filter-chip";

import type { IdeaStage } from "../idea-stage";
import type { CommunityIdeaSummary } from "~/lib/community-ideas/types";
import type { CategoryKey, LocationFilter, OrganizationType } from "~/lib/organizations/types";

export type IdeasHeroFilters = {
  category: CategoryKey | "all";
  ideaType: OrganizationType | "all";
  locationFilter: LocationFilter;
  query: string;
  stage: IdeaStage;
};

type IdeasHeroProps = {
  filters: IdeasHeroFilters;
  ideas: CommunityIdeaSummary[];
  onChange: (patch: Partial<IdeasHeroFilters>) => void;
  onOpenGuide: () => void;
};

/**
 * Ideas counterpart of `DiscoveryHero`: same title + single search bar, so both
 * journeys read as one product. Shares the hero styles rather than copying them.
 */
export function IdeasHero({ filters, ideas, onChange, onOpenGuide }: IdeasHeroProps) {
  const { t } = useTranslation();

  return (
    <section className={styles.hero}>
      <div className={styles.titleRow}>
        <h1 className={styles.title}>{t("Ideas people are building nearby")}</h1>
        <IconButton
          aria-label={t("How it works")}
          onClick={onOpenGuide}
          size="sm"
          title={t("How it works")}
          variant="quiet"
        >
          <Icon name="spark" />
        </IconButton>
      </div>

      <form
        className={styles.searchBar}
        role="search"
        aria-label={t("Search community ideas")}
        onSubmit={(event) => event.preventDefault()}
      >
        <div className={styles.searchField}>
          <span className={styles.searchIcon} aria-hidden="true">
            <Icon name="search" />
          </span>
          <input
            className={styles.searchInput}
            type="search"
            aria-label={t("Search community ideas")}
            placeholder={t("Search by name or interest")}
            value={filters.query}
            onChange={(event) => onChange({ query: event.target.value })}
          />
        </div>
        <span className={styles.divider} aria-hidden="true" />
        <div className={[styles.options, styles.optionsWrapping].join(" ")}>
          <LocationFilterChip
            allOrganizations={ideas}
            inline
            locationFilter={filters.locationFilter}
            onLocationChange={(locationFilter) => onChange({ locationFilter })}
          />
          <span className={styles.optionsDivider} aria-hidden="true" />
          <OrganizationTypeFilterChip
            inline
            organizationType={filters.ideaType}
            onOrganizationTypeChange={(ideaType) => onChange({ ideaType })}
          />
          <CategoryFilterChip
            category={filters.category}
            inline
            onCategoryChange={(category) => onChange({ category })}
          />
          <IdeaStageFilterChip
            stage={filters.stage}
            onStageChange={(stage) => onChange({ stage })}
          />
        </div>
      </form>
    </section>
  );
}
