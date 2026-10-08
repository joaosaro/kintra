import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigation } from "react-router";

import { Icon } from "~/components/icons";
import { SiteHeader } from "~/components/site-header";
import { Button, ButtonLink, IconButton } from "~/components/ui/button";
import {
  readStoredLocationFilter,
  writeStoredLocationFilter,
} from "~/features/discovery/components/discovery-filtering";
import { DiscoveryOnboarding } from "~/features/discovery/components/discovery-onboarding";
import { useDiscoveryOnboarding } from "~/features/discovery/hooks/use-discovery-onboarding";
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
import { IdeasHero } from "./ideas-hero";

import type { IdeasHeroFilters } from "./ideas-hero";
import type { CommunityIdeaFilters, CommunityIdeaSummary } from "~/lib/community-ideas/types";
import type { LocationFilter } from "~/lib/organizations/types";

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
  const onboarding = useDiscoveryOnboarding(false);
  const [filters, setFilters] = useState<IdeasHeroFilters>({
    category: initialFilters.category,
    ideaType: initialFilters.ideaType,
    locationFilter: defaultLocationFilter,
    query: initialFilters.query,
    stage: "all",
  });
  const [locationRestored, setLocationRestored] = useState(false);
  const [sort, setSort] = useState<"supporters" | "recent">("supporters");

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
        ideaMatchesStage(idea, filters.stage)
      );
    });

    return [...matches].sort((left, right) => {
      if (sort === "recent") {
        return right.updatedAt.localeCompare(left.updatedAt);
      }

      return (
        right.supporterCount - left.supporterCount || right.updatedAt.localeCompare(left.updatedAt)
      );
    });
  }, [filters, ideas, sort]);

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
    filters.stage !== "all";

  function updateFilters(patch: Partial<IdeasHeroFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
  }

  function setLocation(locationFilter: LocationFilter) {
    updateFilters({ locationFilter });
  }

  function clearFilters() {
    updateFilters({ category: "all", ideaType: "all", query: "", stage: "all" });
  }

  return (
    <div className={styles.page}>
      <SiteHeader />
      <main>
        <IdeasHero
          filters={filters}
          ideas={ideas}
          onChange={updateFilters}
          onOpenGuide={onboarding.open}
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
            <div className={styles.resultsHeaderActions}>
              <div
                aria-label={t("Sort results")}
                className={styles.refinementSortControls}
                role="group"
              >
                <IconButton
                  aria-label={t("Most supporters")}
                  aria-pressed={sort === "supporters"}
                  onClick={() => setSort("supporters")}
                  size="sm"
                  title={t("Most supporters")}
                  variant={sort === "supporters" ? "primary" : "secondary"}
                >
                  <Icon name="users" />
                </IconButton>
                <IconButton
                  aria-label={t("Recently active")}
                  aria-pressed={sort === "recent"}
                  onClick={() => setSort("recent")}
                  size="sm"
                  title={t("Recently active")}
                  variant={sort === "recent" ? "primary" : "secondary"}
                >
                  <Icon name="clock" />
                </IconButton>
              </div>
              <ButtonLink
                leadingIcon={<Icon name="spark" />}
                size="sm"
                to={localizedPath("/ideas/new")}
                variant="quiet"
              >
                {t("Start an idea")}
              </ButtonLink>
            </div>
          </div>

          {isLoading ? (
            <div className={styles.loadingList} role="status">
              <span />
              <span />
              <span />
              <strong>{t("Loading local results…")}</strong>
            </div>
          ) : filteredIdeas.length > 0 ? (
            <div className={styles.ideaList}>
              {filteredIdeas.map((idea) => (
                <CommunityIdeaCard idea={idea} key={idea.id} />
              ))}
            </div>
          ) : hasNarrowFilters ? (
            <div className={styles.empty}>
              <Icon name="search" />
              <h2>{t("No ideas match these filters")}</h2>
              <p>{t("Try a broader place, stage, or interest.")}</p>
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

      {onboarding.isOpen ? <DiscoveryOnboarding onDismiss={onboarding.dismiss} /> : null}
    </div>
  );
}
