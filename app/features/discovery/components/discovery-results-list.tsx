import { useTranslation } from "react-i18next";

import * as styles from "./discovery-results-list.css";
import { EmptyResults } from "./empty-results";
import { OrganizationResultRow } from "./organization-result-row";
import { UmbrellaResultRow } from "./umbrella-result-row";

import type { DiscoverySelection, DiscoveryViewer } from "./results-panel.types";
import type { DiscoveryResultItem } from "~/lib/discovery/types";
import type { OrganizationSummary } from "~/lib/organizations/types";

type DiscoveryResultsListProps = {
  allOrganizationsCount: number;
  isLoading: boolean;
  isInitiativeMode: boolean;
  onClearFilters: () => void;
  organizations: OrganizationSummary[];
  results: DiscoveryResultItem[];
  selection: DiscoverySelection;
  viewer: DiscoveryViewer;
};

export function DiscoveryResultsList({
  allOrganizationsCount,
  isLoading,
  isInitiativeMode,
  onClearFilters,
  organizations,
  results,
  selection,
  viewer,
}: DiscoveryResultsListProps) {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className={styles.loading} role="status" aria-live="polite">
        <span />
        <span />
        <span />
        <strong>{t("Loading local results…")}</strong>
      </div>
    );
  }

  if (organizations.length === 0) {
    return (
      <div className={styles.list}>
        <EmptyResults
          hasDirectoryContent={allOrganizationsCount > 0}
          isInitiativeMode={isInitiativeMode}
          onClearFilters={onClearFilters}
        />
      </div>
    );
  }

  return (
    <div className={styles.list}>
      {results.map((item) =>
        item.type === "umbrella_group" ? (
          <UmbrellaResultRow
            item={item}
            key={`umbrella-${item.umbrella.id}`}
            selection={selection}
          />
        ) : (
          <OrganizationResultRow
            isInitiativeMode={isInitiativeMode}
            item={item}
            key={item.organization.slug}
            selection={selection}
            viewer={viewer}
          />
        ),
      )}
    </div>
  );
}
