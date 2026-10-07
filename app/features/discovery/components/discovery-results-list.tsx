import { useTranslation } from "react-i18next";

import { ButtonLink } from "~/components/ui/button";

import * as styles from "./discovery-results-list.css";
import { EmptyResults } from "./empty-results";
import { OrganizationCard } from "./organization-card";
import { UmbrellaResultRow } from "./umbrella-result-row";

import type {
  DiscoveryPagination,
  DiscoverySelection,
  DiscoveryViewer,
} from "./results-panel.types";
import type { DiscoveryResultItem } from "~/lib/discovery/types";

type DiscoveryResultsListProps = {
  directorySize: number;
  isLoading: boolean;
  isInitiativeMode: boolean;
  onClearFilters: () => void;
  pagination: DiscoveryPagination;
  resultCount: number;
  results: DiscoveryResultItem[];
  selection: DiscoverySelection;
  viewer: DiscoveryViewer;
};

export function DiscoveryResultsList({
  directorySize,
  isLoading,
  isInitiativeMode,
  onClearFilters,
  pagination,
  resultCount,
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

  if (resultCount === 0) {
    return (
      <div className={styles.list}>
        <EmptyResults
          hasDirectoryContent={directorySize > 0}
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
          <OrganizationCard
            isInitiativeMode={isInitiativeMode}
            item={item}
            key={item.organization.slug}
            selection={selection}
            viewer={viewer}
          />
        ),
      )}
      {pagination.hasMore ? (
        <div className={styles.showMore}>
          <ButtonLink
            onClick={(event) => {
              if (pagination.onShowMore) {
                event.preventDefault();
                pagination.onShowMore();
              }
            }}
            preventScrollReset
            replace
            to={pagination.nextPageHref}
            variant="secondary"
          >
            {t("Show more results")}
          </ButtonLink>
        </div>
      ) : null}
    </div>
  );
}
