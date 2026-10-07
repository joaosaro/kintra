import { useTranslation } from "react-i18next";

import { getLocationLabel } from "~/lib/organizations/location-labels";

import { DiscoveryContributionPrompt } from "./discovery-contribution-prompt";
import { DiscoveryFiltersBar } from "./discovery-filters-bar";
import { DiscoveryIntro } from "./discovery-intro";
import { DiscoveryResultsList } from "./discovery-results-list";
import { DiscoveryResultsMeta } from "./discovery-results-meta";
import { MobileViewToggle } from "./mobile-view-toggle";
import * as styles from "./results-panel.css";

import type { ResultsPanelProps } from "./results-panel.types";

export function ResultsPanel({
  filterActions,
  filters,
  hideControls = false,
  isLoading,
  onMobileViewToggle,
  onOpenGuide,
  resultSet,
  selection,
  view,
  viewer,
}: ResultsPanelProps) {
  const { t } = useTranslation();
  const { allOrganizations, directorySize, organizationsCount, pagination, results } = resultSet;
  const isInitiativeMode = filters.organizationType === "initiative";
  const { locationFilter } = filters;
  const locationLabel = getLocationLabel(locationFilter, t);
  const spacesHeading =
    locationFilter.type === "neighborhood"
      ? t("Find local communities and spaces near {{location}}", { location: locationLabel })
      : t("Find local communities and spaces in {{location}}", { location: locationLabel });
  const trustLine =
    locationFilter.type === "neighborhood"
      ? t("Reviewed public records near {{location}}", { location: locationLabel })
      : t("Reviewed public records in {{location}}", { location: locationLabel });

  return (
    <aside className={styles.panel} aria-label={t("Organization results")}>
      {hideControls ? null : (
        <>
          <DiscoveryIntro
            isInitiativeMode={isInitiativeMode}
            onOpenGuide={onOpenGuide}
            spacesHeading={spacesHeading}
          />
          <DiscoveryFiltersBar
            allOrganizations={allOrganizations}
            filterActions={filterActions}
            filters={filters}
            isInitiativeMode={isInitiativeMode}
          />
        </>
      )}
      <div className={styles.resultsHeader}>
        <DiscoveryResultsMeta
          count={organizationsCount}
          isInitiativeMode={isInitiativeMode}
          trustLine={trustLine}
        />
        <div className={styles.resultsActions}>
          <MobileViewToggle onToggle={onMobileViewToggle} view={view} />
          <DiscoveryContributionPrompt />
        </div>
      </div>
      <DiscoveryResultsList
        directorySize={directorySize}
        isLoading={isLoading}
        isInitiativeMode={isInitiativeMode}
        onClearFilters={filterActions.reset}
        pagination={pagination}
        resultCount={organizationsCount}
        results={results}
        selection={selection}
        viewer={viewer}
      />
    </aside>
  );
}
