import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { Button, ButtonLink } from "~/components/ui/button";
import { CategoryFilterChip } from "~/features/discovery/components/category-filter-chip";
import * as searchStyles from "~/features/discovery/components/discovery-hero.css";
import { LocationFilterChip } from "~/features/discovery/components/location-filter-chip";
import { OrganizationTypeFilterChip } from "~/features/discovery/components/organization-type-filter-chip";
import { useLocalizedPath } from "~/lib/i18n-react";

import { IdeaStageFilterChip } from "./idea-stage-filter-chip";
import * as styles from "./ideas-list.css";
import { IdeasNeedsFilter } from "./ideas-needs-filter";

import type { IdeaStage } from "../idea-stage";
import type {
  CommunityIdeaParticipationType,
  CommunityIdeaSummary,
} from "~/lib/community-ideas/types";
import type { CategoryKey, LocationFilter, OrganizationType } from "~/lib/organizations/types";

export type IdeasHeroFilters = {
  category: CategoryKey | "all";
  ideaType: OrganizationType | "all";
  locationFilter: LocationFilter;
  need: CommunityIdeaParticipationType | "all";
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
 * Ideas intro: says what ideas are, makes starting one the main action, and
 * filters by what an idea needs first. Type, category and stage are secondary.
 * The search bar itself is shared with Communities so the place carries over.
 */
export function IdeasHero({ filters, ideas, onChange, onOpenGuide }: IdeasHeroProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const hasMoreFilters =
    filters.ideaType !== "all" || filters.category !== "all" || filters.stage !== "all";

  return (
    <section className={styles.hero}>
      <h1 className={styles.title}>{t("Ideas people are building nearby")}</h1>
      <p className={styles.intro}>
        {t(
          "Practical ideas from neighbours that need people, skills, or a space. Join one that needs you, or start your own.",
        )}
      </p>
      <div className={styles.introActions}>
        <ButtonLink
          leadingIcon={<Icon name="spark" />}
          size="lg"
          to={localizedPath("/ideas/new")}
          variant="primary"
        >
          {t("Start an idea")}
        </ButtonLink>
        <Button onClick={onOpenGuide} size="lg" variant="quiet">
          {t("How it works")}
        </Button>
      </div>

      <form
        className={searchStyles.searchBar}
        role="search"
        aria-label={t("Search community ideas")}
        onSubmit={(event) => event.preventDefault()}
      >
        <div className={`${searchStyles.options} ${styles.placeOption}`}>
          <LocationFilterChip
            allOrganizations={ideas}
            inline
            locationFilter={filters.locationFilter}
            onLocationChange={(locationFilter) => onChange({ locationFilter })}
          />
        </div>
        <span className={searchStyles.divider} aria-hidden="true" />
        <div className={searchStyles.searchField}>
          <span className={searchStyles.searchIcon} aria-hidden="true">
            <Icon name="search" />
          </span>
          <input
            className={searchStyles.searchInput}
            type="search"
            aria-label={t("Search community ideas")}
            placeholder={t("Search by name or interest")}
            value={filters.query}
            onChange={(event) => onChange({ query: event.target.value })}
          />
        </div>
      </form>

      <IdeasNeedsFilter need={filters.need} onNeedChange={(need) => onChange({ need })} />

      <details className={styles.moreFilters} open={hasMoreFilters || undefined}>
        <summary>{t("More filters")}</summary>
        <div className={styles.moreFiltersRow}>
          <OrganizationTypeFilterChip
            organizationType={filters.ideaType}
            onOrganizationTypeChange={(ideaType) => onChange({ ideaType })}
          />
          <CategoryFilterChip
            category={filters.category}
            onCategoryChange={(category) => onChange({ category })}
          />
          <IdeaStageFilterChip
            stage={filters.stage}
            onStageChange={(stage) => onChange({ stage })}
          />
        </div>
      </details>
    </section>
  );
}
