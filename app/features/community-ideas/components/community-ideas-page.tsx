import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigation } from "react-router";

import { Icon } from "~/components/icons";
import { SiteHeader } from "~/components/site-header";
import { Button, ButtonLink } from "~/components/ui/button";
import {
  readStoredLocationFilter,
  writeStoredLocationFilter,
} from "~/features/discovery/components/discovery-filtering";
import {
  defaultLocationFilter,
  organizationMatchesLocationFilter,
} from "~/lib/discovery/location-filtering";
import { useLocalizedPath } from "~/lib/i18n-react";
import { lisbonMetropolitanArea } from "~/lib/organizations/cities";
import { getLocationLabel } from "~/lib/organizations/location-labels";

import { ideaMatchesStage } from "../idea-stage";
import { CommunityIdeaCard } from "./community-idea-card";
import * as styles from "./community-ideas.css";
import { IdeasGuide } from "./ideas-guide";
import { IdeasHero } from "./ideas-hero";
import * as listStyles from "./ideas-list.css";
import { IdeasSortControl } from "./ideas-sort-control";

import type { IdeasHeroFilters } from "./ideas-hero";
import type { IdeasSort } from "./ideas-sort-control";
import type { CommunityIdeaFilters, CommunityIdeaSummary } from "~/lib/community-ideas/types";
import type { LocationFilter } from "~/lib/organizations/types";

const ideasPageSize = 24;

export function CommunityIdeasPage({
  filters: initialFilters,
  ideas,
}: {
  filters: CommunityIdeaFilters;
  ideas: CommunityIdeaSummary[];
}) {
  const { t } = useTranslation();
  const location = useLocation();
  const navigation = useNavigation();
  const localizedPath = useLocalizedPath();
  const [guideOpen, setGuideOpen] = useState(false);
  const [filters, setFilters] = useState<IdeasHeroFilters>({
    category: initialFilters.category,
    ideaType: initialFilters.ideaType,
    locationFilter: defaultLocationFilter,
    need: "all",
    query: initialFilters.query,
    stage: "all",
  });
  const [locationRestored, setLocationRestored] = useState(false);
  const [sort, setSort] = useState<IdeasSort>("joined");
  // Cumulative "Show more" pages, like Communities; they reset when the
  // filters or the sort change.
  const pagesKey = JSON.stringify([filters, sort]);
  const [pageState, setPageState] = useState({ key: pagesKey, pages: 1 });
  const visiblePages = pageState.key === pagesKey ? pageState.pages : 1;

  // Share the visitor's place with the Communities journey (same storage key).
  useEffect(() => {
    const restoreTimer = window.setTimeout(() => {
      const storedLocationFilter = readStoredLocationFilter(window.localStorage);

      if (storedLocationFilter) {
        setFilters((current) => ({ ...current, locationFilter: storedLocationFilter }));
      }

      setLocationRestored(true);
    }, 0);

    return () => window.clearTimeout(restoreTimer);
  }, []);

  useEffect(() => {
    if (locationRestored) {
      writeStoredLocationFilter(window.localStorage, filters.locationFilter);
    }
  }, [filters.locationFilter, locationRestored]);

  const filteredIdeas = useMemo(() => {
    const normalizedQuery = filters.query.trim().toLowerCase();
    const matches = ideas.filter((idea) => {
      const searchText = [
        idea.title,
        idea.summary,
        idea.city,
        idea.neighborhood,
        idea.creatorDisplayName,
      ]
        .join(" ")
        .toLowerCase();

      return (
        (!normalizedQuery || searchText.includes(normalizedQuery)) &&
        organizationMatchesLocationFilter(idea, filters.locationFilter) &&
        (filters.category === "all" || idea.category === filters.category) &&
        (filters.ideaType === "all" || idea.ideaType === filters.ideaType) &&
        (filters.need === "all" || idea.participationNeeds.includes(filters.need)) &&
        ideaMatchesStage(idea, filters.stage)
      );
    });

    return [...matches].sort((left, right) => {
      if (sort === "recent") {
        return right.updatedAt.localeCompare(left.updatedAt);
      }

      return right.memberCount - left.memberCount || right.updatedAt.localeCompare(left.updatedAt);
    });
  }, [filters, ideas, sort]);

  const visibleIdeas = filteredIdeas.slice(0, visiblePages * ideasPageSize);
  const hasMore = filteredIdeas.length > visibleIdeas.length;

  // Leaving for an idea page should keep the list in place; only same-page reloads load.
  const isLoading =
    navigation.state === "loading" && navigation.location.pathname === location.pathname;
  const locationLabel = getLocationLabel(filters.locationFilter, t);
  const isWholeArea =
    filters.locationFilter.type === "region" &&
    filters.locationFilter.region === lisbonMetropolitanArea;
  const hasNarrowFilters =
    filters.query.trim() !== "" ||
    filters.category !== "all" ||
    filters.ideaType !== "all" ||
    filters.need !== "all" ||
    filters.stage !== "all";

  function updateFilters(patch: Partial<IdeasHeroFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
  }

  function setLocation(locationFilter: LocationFilter) {
    updateFilters({ locationFilter });
  }

  function clearFilters() {
    updateFilters({ category: "all", ideaType: "all", need: "all", query: "", stage: "all" });
  }

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main>
        <IdeasHero
          filters={filters}
          ideas={ideas}
          onChange={updateFilters}
          onOpenGuide={() => setGuideOpen(true)}
        />

        <section className={styles.ideasBody} aria-label={t("Idea results")}>
          <div className={styles.resultsHeader}>
            <div>
              <strong>
                {t(
                  filteredIdeas.length === 1
                    ? "{{count}} idea in {{location}}"
                    : "{{count}} ideas in {{location}}",
                  { count: filteredIdeas.length, location: locationLabel },
                )}
              </strong>
            </div>
            <IdeasSortControl onSortChange={setSort} sort={sort} />
          </div>

          {isLoading ? (
            <div className={styles.loadingList} role="status">
              <span />
              <span />
              <span />
              <strong>{t("Loading local results…")}</strong>
            </div>
          ) : filteredIdeas.length > 0 ? (
            <>
              <div className={styles.ideaList}>
                {visibleIdeas.map((idea) => (
                  <CommunityIdeaCard idea={idea} key={idea.id} />
                ))}
              </div>
              {hasMore ? (
                <div className={listStyles.showMore}>
                  <Button onClick={() => setPageState({ key: pagesKey, pages: visiblePages + 1 })}>
                    {t("Show more ideas")}
                  </Button>
                  <span>
                    {t("Showing {{shown}} of {{total}}", {
                      shown: visibleIdeas.length,
                      total: filteredIdeas.length,
                    })}
                  </span>
                </div>
              ) : null}
            </>
          ) : hasNarrowFilters ? (
            <div className={styles.empty}>
              <Icon name="search" />
              <h2>{t("No ideas match these filters")}</h2>
              <p>{t("Try a broader place, need, or interest.")}</p>
              <Button onClick={clearFilters} variant="primary">
                {t("Clear filters")}
              </Button>
            </div>
          ) : (
            <div className={styles.empty}>
              <Icon name="spark" />
              <h2>{t("No ideas in {{location}} yet", { location: locationLabel })}</h2>
              <p>{t("Start the first practical idea for your area.")}</p>
              <div className={styles.emptyActions}>
                <ButtonLink to={localizedPath("/ideas/new")} variant="primary">
                  {t("Start an idea")}
                </ButtonLink>
                {!isWholeArea ? (
                  <Button onClick={() => setLocation(defaultLocationFilter)} variant="secondary">
                    {t("See all of Lisbon area")}
                  </Button>
                ) : null}
              </div>
            </div>
          )}
        </section>
      </main>

      {guideOpen ? <IdeasGuide onDismiss={() => setGuideOpen(false)} /> : null}
    </div>
  );
}
