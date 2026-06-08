import "leaflet/dist/leaflet.css";
import type { OrganizationSummary } from "~/lib/organizations/types";
import { OrganizationPreview } from "./organization-preview";
import { useLeafletMap } from "../hooks/use-leaflet-map";
import * as styles from "./discovery-map.css";

export function DiscoveryMap({ organizations, selectedOrganization, onSelect, compact = false }: { organizations: OrganizationSummary[]; selectedOrganization: OrganizationSummary | null; onSelect: (slug: string) => void; compact?: boolean }) {
  const { mapElementRef, isReady } = useLeafletMap({ organizations, selectedSlug: selectedOrganization?.slug ?? null, onSelect, compact });
  return (
    <section className={styles.section} aria-label="Map of Lisbon">
      <div className={styles.map} ref={mapElementRef} />
      {!isReady && <p className={styles.loading} role="status">Loading map...</p>}
      {!compact && <button className={styles.searchArea} type="button">Search this area</button>}
      {!compact && selectedOrganization && <OrganizationPreview organization={selectedOrganization} />}
    </section>
  );
}
