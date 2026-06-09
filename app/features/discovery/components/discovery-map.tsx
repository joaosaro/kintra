import "maplibre-gl/dist/maplibre-gl.css";
import { useTranslation } from "react-i18next";
import type { OrganizationSummary } from "~/lib/organizations/types";
import { OrganizationPreview } from "./organization-preview";
import { useMapLibreMap } from "../hooks/use-maplibre-map";
import * as styles from "./discovery-map.css";

export function DiscoveryMap({ organizations, selectedOrganization, onSelect, compact = false }: { organizations: OrganizationSummary[]; selectedOrganization: OrganizationSummary | null; onSelect: (slug: string) => void; compact?: boolean }) {
  const { t } = useTranslation();
  const { error, mapElementRef, isReady } = useMapLibreMap({ organizations, selectedSlug: selectedOrganization?.slug ?? null, onSelect, compact });
  return (
    <section className={styles.section} aria-label={t("Map of Lisbon")}>
      <div className={styles.map} ref={mapElementRef} />
      {!isReady && !error && <p className={styles.loading} role="status">{t("Loading map...")}</p>}
      {error && <p className={styles.error} role="alert">{t("Map details could not be loaded.")}</p>}
      {!compact && <button className={styles.searchArea} type="button">{t("Search this area")}</button>}
      {!compact && selectedOrganization && <OrganizationPreview organization={selectedOrganization} />}
    </section>
  );
}
