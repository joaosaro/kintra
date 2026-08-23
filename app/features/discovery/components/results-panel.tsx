import { useTranslation } from "react-i18next";

import { getLocationLabel } from "~/lib/organizations/location-labels";

import { DiscoveryFiltersBar } from "./discovery-filters-bar";
import { DiscoveryIntro } from "./discovery-intro";
import { DiscoveryResultsList } from "./discovery-results-list";
import { DiscoveryResultsMeta } from "./discovery-results-meta";
import * as styles from "./results-panel.css";

import type { ResultsPanelProps } from "./results-panel.types";

export function ResultsPanel({
  filterActions,
  filters,
  resultSet,
  selection,
  viewer,
}: ResultsPanelProps) {
  const { t } = useTranslation();
  const { allOrganizations, organizations, results } = resultSet;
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
      <DiscoveryIntro isInitiativeMode={isInitiativeMode} spacesHeading={spacesHeading} />
      <DiscoveryFiltersBar
        allOrganizations={allOrganizations}
        filterActions={filterActions}
        filters={filters}
        isInitiativeMode={isInitiativeMode}
      />
      <DiscoveryResultsMeta
        count={organizations.length}
        isInitiativeMode={isInitiativeMode}
        trustLine={trustLine}
      />
      <DiscoveryResultsList
        isInitiativeMode={isInitiativeMode}
        organizations={organizations}
        results={results}
        selection={selection}
        viewer={viewer}
      />
    </aside>
  );
}
