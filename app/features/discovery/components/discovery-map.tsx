import "maplibre-gl/dist/maplibre-gl.css";
import { useTranslation } from "react-i18next";
import type { OrganizationSummary } from "~/lib/organizations/types";
import { OrganizationPreview } from "./organization-preview";
import { useMapLibreMap } from "../hooks/use-maplibre-map";
import * as styles from "./discovery-map.css";

export type ViewportBounds = { west: number; south: number; east: number; north: number };

export function DiscoveryMap({ organizations, selectedOrganization, onSelect, onSearchArea, viewportActive = false, compact = false, mapCenter, mapZoom }: { organizations: OrganizationSummary[]; selectedOrganization: OrganizationSummary | null; onSelect: (slug: string) => void; onSearchArea?: (bounds: ViewportBounds) => void; viewportActive?: boolean; compact?: boolean; mapCenter?: [number, number]; mapZoom?: number }) {
  const { t } = useTranslation();
  const { error, mapElementRef, isReady, getViewportBounds } = useMapLibreMap({ organizations, selectedSlug: selectedOrganization?.slug ?? null, onSelect, compact, mapCenter, mapZoom });

  function handleSearchArea() {
    const bounds = getViewportBounds();
    if (bounds) onSearchArea?.(bounds);
  }

  return (
    <section className={styles.section} aria-label={t("Map of Lisbon")}>
      <div className={styles.map} ref={mapElementRef} />
      {!isReady && !error && <p className={styles.loading} role="status">{t("Loading map...")}</p>}
      {error && <p className={styles.error} role="alert">{t("Map details could not be loaded.")}</p>}
      {!compact && <button className={`${styles.searchArea}${viewportActive ? ` ${styles.searchAreaActive}` : ""}`} type="button" onClick={handleSearchArea}>{t("Search this area")}</button>}
      {!compact && selectedOrganization && <OrganizationPreview organization={selectedOrganization} />}
    </section>
  );
}
