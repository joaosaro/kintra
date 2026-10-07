import "maplibre-gl/dist/maplibre-gl.css";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";

import * as styles from "./discovery-map.css";
import { OrganizationMapPopup } from "./organization-map-popup";
import { OrganizationPreview } from "./organization-preview";
import { useMapLibreMap } from "../hooks/use-maplibre-map";

import type { BoundaryFeatureCollection } from "../hooks/use-initiative-boundary";
import type { DiscoveryMapFocus } from "~/lib/discovery/types";
import type { InitiativeReferencePoint } from "~/lib/organizations/initiative-areas";
import type { OrganizationSummary } from "~/lib/organizations/types";

// Fly the selected dot a little below centre so the card above it fits too.
const POPUP_FOCUS_OFFSET: [number, number] = [0, 120];

export function DiscoveryMap({
  initiativeBoundary,
  initiativeReferencePoints,
  organizations,
  selectedOrganization,
  focus,
  onSelect,
  onCloseSelection,
  compact = false,
  mapCenter,
  mapZoom,
  autoFitBounds,
  expanded = false,
  onToggleExpanded,
}: {
  initiativeBoundary?: BoundaryFeatureCollection | null;
  initiativeReferencePoints?: InitiativeReferencePoint[];
  organizations: OrganizationSummary[];
  selectedOrganization: OrganizationSummary | null;
  focus: DiscoveryMapFocus;
  onSelect: (slug: string) => void;
  onCloseSelection?: () => void;
  compact?: boolean;
  mapCenter?: [number, number];
  mapZoom?: number;
  autoFitBounds?: boolean;
  /** Landing only: list + map fill the height up to the header. */
  expanded?: boolean;
  onToggleExpanded?: () => void;
}) {
  const { t } = useTranslation();
  const { error, map, mapElementRef, isReady } = useMapLibreMap({
    initiativeBoundary,
    initiativeReferencePoints,
    organizations,
    focus,
    onSelect,
    compact,
    mapCenter,
    mapZoom,
    autoFitBounds,
    focusOffset: compact ? undefined : POPUP_FOCUS_OFFSET,
  });
  const closeSelection = onCloseSelection ?? (() => undefined);

  return (
    <section className={styles.section} aria-label={t("Map of Lisbon")}>
      <div className={styles.map} ref={mapElementRef} />
      {!isReady && !error && (
        <p className={styles.loading} role="status">
          {t("Loading map...")}
        </p>
      )}
      {!compact && map ? (
        <div className={styles.controls}>
          {onToggleExpanded ? (
            <button
              type="button"
              className={`${styles.controlBox} ${styles.zoomButton} ${styles.expandButton}`}
              aria-expanded={expanded}
              aria-label={expanded ? t("Show search") : t("Expand list")}
              title={expanded ? t("Show search") : t("Expand list")}
              onClick={onToggleExpanded}
            >
              <Icon name={expanded ? "collapse" : "expand"} />
            </button>
          ) : null}
          <div className={styles.controlBox} role="group" aria-label={t("Map zoom")}>
            <button
              type="button"
              className={styles.zoomButton}
              aria-label={t("Zoom in")}
              title={t("Zoom in")}
              onClick={() => map.zoomIn()}
            >
              <Icon name="plus" />
            </button>
            <span className={styles.zoomDivider} aria-hidden="true" />
            <button
              type="button"
              className={styles.zoomButton}
              aria-label={t("Zoom out")}
              title={t("Zoom out")}
              onClick={() => map.zoomOut()}
            >
              <Icon name="minus" />
            </button>
          </div>
        </div>
      ) : null}
      {error ? (
        <p className={styles.error} role="alert">
          {t("Map details could not be loaded.")}
        </p>
      ) : null}
      {!compact && selectedOrganization && map && selectedOrganization.location ? (
        <OrganizationMapPopup
          key={selectedOrganization.slug}
          map={map}
          organization={selectedOrganization}
          onClose={closeSelection}
        />
      ) : null}
      {!compact && selectedOrganization && !selectedOrganization.location ? (
        <OrganizationPreview organization={selectedOrganization} onClose={closeSelection} />
      ) : null}
    </section>
  );
}
