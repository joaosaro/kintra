import "maplibre-gl/dist/maplibre-gl.css";
import { useTranslation } from "react-i18next";

import * as styles from "./discovery-map.css";
import { OrganizationPreview } from "./organization-preview";
import { useMapLibreMap } from "../hooks/use-maplibre-map";

import type { DiscoveryMapFocus } from "~/lib/discovery/types";
import type { BoundaryFeatureCollection } from "../hooks/use-initiative-boundary";
import type { InitiativeReferencePoint } from "~/lib/organizations/initiative-areas";
import type { OrganizationSummary } from "~/lib/organizations/types";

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
}) {
  const { t } = useTranslation();
  const { error, mapElementRef, isReady } = useMapLibreMap({
    initiativeBoundary,
    initiativeReferencePoints,
    organizations,
    focus,
    onSelect,
    compact,
    mapCenter,
    mapZoom,
    autoFitBounds,
  });

  return (
    <section className={styles.section} aria-label={t("Map of Lisbon")}>
      <div className={styles.map} ref={mapElementRef} />
      {!isReady && !error && (
        <p className={styles.loading} role="status">
          {t("Loading map...")}
        </p>
      )}
      {error ? (
        <p className={styles.error} role="alert">
          {t("Map details could not be loaded.")}
        </p>
      ) : null}
      {!compact && selectedOrganization ? (
        <OrganizationPreview
          organization={selectedOrganization}
          onClose={onCloseSelection ?? (() => undefined)}
        />
      ) : null}
    </section>
  );
}
