import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigation } from "react-router";

import { Icon } from "~/components/icons";
import { PrimaryJourneyNav } from "~/components/primary-journey-nav";
import { SiteHeader } from "~/components/site-header";
import { Button, ButtonLink, IconButton } from "~/components/ui/button";
import { DiscoveryOnboarding } from "~/features/discovery/components/discovery-onboarding";
import { useDiscoveryOnboarding } from "~/features/discovery/hooks/use-discovery-onboarding";
import { useLocalizedPath } from "~/lib/i18n-react";
import { categories } from "~/lib/organizations/fixtures";
import { useHydrated, useIsMobileViewport } from "~/lib/utils/use-hydrated";

import { CommunityIdeaCard } from "./community-idea-card";
import { CommunityIdeasMap } from "./community-ideas-map";
import * as styles from "./community-ideas.css";

import type { CommunityIdeaFilters, CommunityIdeaSummary } from "~/lib/community-ideas/types";
import type { CategoryKey, OrganizationType } from "~/lib/organizations/types";

type Stage = "all" | "new" | "gathering" | "active" | "completed";

function ideaMatchesStage(idea: CommunityIdeaSummary, stage: Stage) {
  if (stage === "all") {
    return true;
  }

  if (stage === "completed") {
    return idea.status === "launched" || idea.status === "closed";
  }

  if (stage === "active") {
    return idea.status === "open" && (idea.updateCount > 0 || idea.memberCount >= 5);
  }

  if (stage === "gathering") {
    return idea.status === "open" && idea.memberCount > 0 && idea.memberCount < 5;
  }

  return idea.status === "open" && idea.memberCount === 0 && idea.updateCount === 0;
}

export function CommunityIdeasPage({
  filters: initialFilters,
  ideas,
}: {
  filters: CommunityIdeaFilters;
  ideas: CommunityIdeaSummary[];
}) {
  const { t } = useTranslation();
  const navigation = useNavigation();
  const localizedPath = useLocalizedPath();
  const hydrated = useHydrated();
  const isMobile = useIsMobileViewport();
  const onboarding = useDiscoveryOnboarding(false);
  const [view, setView] = useState<"list" | "map">("list");
  const [query, setQuery] = useState(initialFilters.query);
  const [category, setCategory] = useState<CategoryKey | "all">(initialFilters.category);
  const [ideaType, setIdeaType] = useState<OrganizationType | "all">(initialFilters.ideaType);
  const [stage, setStage] = useState<Stage>("all");
  const [sort, setSort] = useState<"nearby" | "recent">("nearby");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(ideas[0]?.slug ?? null);

  const filteredIdeas = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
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
        (category === "all" || idea.category === category) &&
        (ideaType === "all" || idea.ideaType === ideaType) &&
        ideaMatchesStage(idea, stage)
      );
    });

    return [...matches].sort((left, right) => {
      if (sort === "recent") {
        return right.updatedAt.localeCompare(left.updatedAt);
      }

      return right.memberCount - left.memberCount || left.title.localeCompare(right.title);
    });
  }, [category, ideaType, ideas, query, sort, stage]);

  const activeFilterCount = [category !== "all", ideaType !== "all", stage !== "all"].filter(
    Boolean,
  ).length;
  const visibleSelectedSlug = filteredIdeas.some((idea) => idea.slug === selectedSlug)
    ? selectedSlug
    : (filteredIdeas[0]?.slug ?? null);
  const shouldMountMap = hydrated && (!isMobile || view === "map");
  const isLoading = navigation.state !== "idle";

  function clearFilters() {
    setCategory("all");
    setIdeaType("all");
    setQuery("");
    setStage("all");
  }

  function selectOnMap(slug: string) {
    setSelectedSlug(slug);
    if (isMobile) {
      setView("map");
    }
  }

  return (
    <div className={styles.discoveryPage}>
      <SiteHeader />
      <main className={styles.discoveryShell}>
        <section
          className={[styles.resultsPane, view === "map" ? styles.mobileHidden : ""].join(" ")}
          aria-label={t("Idea results")}
        >
          <div className={styles.discoveryTop}>
            <div className={styles.introTopRow}>
              <PrimaryJourneyNav active="ideas" />
              <Button
                leadingIcon={<Icon name="spark" />}
                onClick={onboarding.open}
                size="sm"
                variant="quiet"
              >
                {t("How it works")}
              </Button>
            </div>
            <div className={styles.compactHeader}>
              <h1>{t("Ideas people are building nearby")}</h1>
              <p>{t("Join practical proposals gathering people, skills, spaces, and momentum.")}</p>
            </div>
            <label className={styles.searchField}>
              <span className={styles.visuallyHidden}>{t("Search community ideas")}</span>
              <Icon name="search" />
              <input
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t("Search by name, interest, activity, or place")}
                type="search"
                value={query}
              />
            </label>
            <div className={styles.discoveryRefinements}>
              <Button
                onClick={() => setFiltersOpen(true)}
                size="sm"
                variant={activeFilterCount > 0 ? "primary" : "secondary"}
              >
                {activeFilterCount > 0
                  ? t("More filters ({{count}})", { count: activeFilterCount })
                  : t("More filters")}
                {" ▾"}
              </Button>
              <div
                aria-label={t("Sort results")}
                className={styles.refinementSortControls}
                role="group"
              >
                <IconButton
                  aria-label={t("Popular nearby")}
                  aria-pressed={sort === "nearby"}
                  onClick={() => setSort("nearby")}
                  size="sm"
                  title={t("Popular nearby")}
                  variant={sort === "nearby" ? "primary" : "secondary"}
                >
                  <Icon name="map-pin" />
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
            </div>
          </div>

          <div className={styles.resultsHeader}>
            <div>
              <strong>{t("Results")}</strong>
              <span>
                {t(
                  filteredIdeas.length === 1 ? "{{count}} active idea" : "{{count}} active ideas",
                  { count: filteredIdeas.length },
                )}
              </span>
            </div>
            <div className={styles.resultsHeaderActions}>
              <Button
                className={styles.mobileInlineToggle}
                leadingIcon={<Icon name={view === "list" ? "map-pin" : "grid"} />}
                onClick={() => setView(view === "list" ? "map" : "list")}
                size="sm"
                variant="primary"
              >
                {view === "list" ? t("Map") : t("List")}
              </Button>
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
          ) : ideas.length === 0 ? (
            <div className={styles.empty}>
              <Icon name="spark" />
              <h2>{t("No ideas have been started here yet")}</h2>
              <p>{t("Start the first practical idea for your area.")}</p>
              <ButtonLink to={localizedPath("/ideas/new")} variant="primary">
                {t("Start an idea")}
              </ButtonLink>
            </div>
          ) : filteredIdeas.length === 0 ? (
            <div className={styles.empty}>
              <Icon name="search" />
              <h2>{t("No ideas match these filters")}</h2>
              <p>{t("Try a broader place, stage, or interest.")}</p>
              <Button onClick={clearFilters} variant="primary">
                {t("Clear filters")}
              </Button>
            </div>
          ) : (
            <div className={styles.ideaList}>
              {filteredIdeas.map((idea) => (
                <CommunityIdeaCard
                  idea={idea}
                  isSelected={visibleSelectedSlug === idea.slug}
                  key={idea.id}
                  onMapSelect={selectOnMap}
                />
              ))}
            </div>
          )}
        </section>

        <section
          className={[styles.ideaMapPaneWrap, view === "list" ? styles.mobileHidden : ""].join(" ")}
          aria-label={t("Map of ideas")}
        >
          <CommunityIdeasMap
            ideas={filteredIdeas}
            onSelect={selectOnMap}
            selectedSlug={visibleSelectedSlug}
            shouldMountMap={shouldMountMap}
          />
        </section>
      </main>

      {view === "map" ? (
        <div className={styles.mapBackButton}>
          <Button
            leadingIcon={<Icon name="grid" />}
            onClick={() => setView("list")}
            size="sm"
            variant="primary"
          >
            {t("List")}
          </Button>
        </div>
      ) : null}

      {filtersOpen ? (
        <div className={styles.filterLayer}>
          <button
            aria-label={t("Close")}
            className={styles.filterBackdrop}
            onClick={() => setFiltersOpen(false)}
            type="button"
          />
          <div
            aria-label={t("More filters")}
            aria-modal="true"
            className={styles.filterSheet}
            role="dialog"
          >
            <div className={styles.filterSheetHeader}>
              <div>
                <strong>{t("More filters")}</strong>
                <p>{t("Refine ideas by type, topic, or stage.")}</p>
              </div>
              <Button iconOnly onClick={() => setFiltersOpen(false)} size="sm" variant="quiet">
                <Icon name="x" />
                <span className={styles.visuallyHidden}>{t("Close")}</span>
              </Button>
            </div>
            <label className={styles.filterField}>
              <span>{t("Idea type")}</span>
              <select
                onChange={(event) => setIdeaType(event.target.value as OrganizationType | "all")}
                value={ideaType}
              >
                <option value="all">{t("All types")}</option>
                <option value="space">{t("Space")}</option>
                <option value="initiative">{t("Initiative")}</option>
              </select>
            </label>
            <label className={styles.filterField}>
              <span>{t("Category")}</span>
              <select
                onChange={(event) => setCategory(event.target.value as CategoryKey | "all")}
                value={category}
              >
                <option value="all">{t("All categories")}</option>
                {categories.map((item) => (
                  <option key={item.key} value={item.key}>
                    {t(item.label)}
                  </option>
                ))}
              </select>
            </label>
            <label className={styles.filterField}>
              <span>{t("Stage")}</span>
              <select onChange={(event) => setStage(event.target.value as Stage)} value={stage}>
                <option value="all">{t("All stages")}</option>
                <option value="new">{t("New")}</option>
                <option value="gathering">{t("Gathering interest")}</option>
                <option value="active">{t("Active")}</option>
                <option value="completed">{t("Completed")}</option>
              </select>
            </label>
            <div className={styles.filterSheetActions}>
              <Button onClick={clearFilters}>{t("Clear filters")}</Button>
              <Button onClick={() => setFiltersOpen(false)} variant="primary">
                {t(filteredIdeas.length === 1 ? "Show {{count}} idea" : "Show {{count}} ideas", {
                  count: filteredIdeas.length,
                })}
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {onboarding.isOpen ? <DiscoveryOnboarding onDismiss={onboarding.dismiss} /> : null}
    </div>
  );
}
