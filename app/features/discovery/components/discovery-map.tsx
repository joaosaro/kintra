import "maplibre-gl/dist/maplibre-gl.css";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { circlePolygon } from "~/lib/organizations/location-area-shape";
import { getCityLabel } from "~/lib/organizations/location-labels";

import * as styles from "./discovery-map.css";
import { OrganizationMapPopup } from "./organization-map-popup";
import { OrganizationPreview } from "./organization-preview";
import { useLocationAreaBoundary } from "../hooks/use-location-area-boundary";
import { useMapLibreMap } from "../hooks/use-maplibre-map";

import type { BoundaryFeatureCollection } from "../hooks/use-initiative-boundary";
import type { AreaLabel } from "../hooks/use-maplibre-map";
import type { TFunction } from "i18next";
import type { DiscoveryMapFocus } from "~/lib/discovery/types";
import type { InitiativeReferencePoint } from "~/lib/organizations/initiative-areas";
import type { OrganizationSummary } from "~/lib/organizations/types";

// Fly the selected dot a little below centre so the card above it fits too.
const POPUP_FOCUS_OFFSET: [number, number] = [0, 120];

/**
 * The circle drawn around a selected entry shown by area on the main map,
 * centered on its area (where the entry sits) and named under its bottom edge.
 */
function getSelectedAreaCircle(
  organization: OrganizationSummary | null,
  t: TFunction<"translation", undefined>,
): { boundary: BoundaryFeatureCollection; label: AreaLabel } | null {
  const area = organization?.locationArea;
  const location = organization?.location;

  if (!area || !location) {
    return null;
  }

  const [city, neighborhood] = area.key.split("|");
  const center: [number, number] = [location.longitude, location.latitude];

  return {
    boundary: {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          geometry: { type: "Polygon", coordinates: circlePolygon(center, area.radiusMeters) },
          properties: { emphasis: "selected" },
        },
      ],
    },
    label: {
      coordinates: [location.longitude, location.latitude - area.radiusMeters / 111_320],
      text: neighborhood ?? getCityLabel(city, t),
    },
  };
}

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
  label,
  hideSave = false,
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
  /** Names the map for screen readers; defaults to the Lisbon directory map. */
  label?: string;
  /** Leaves the save action out of the selected entry's preview. */
  hideSave?: boolean;
}) {
  const { t } = useTranslation();
  // Profile maps draw the area's real shape; the main map a labelled circle.
  const selectedAreaShape = useLocationAreaBoundary(compact ? selectedOrganization : null);
  const selectedAreaCircle = useMemo(
    () => (compact ? null : getSelectedAreaCircle(selectedOrganization, t)),
    [compact, selectedOrganization, t],
  );
  const { error, map, mapElementRef, isReady } = useMapLibreMap({
    areaLabel: selectedAreaCircle?.label ?? null,
    initiativeBoundary: initiativeBoundary ?? selectedAreaCircle?.boundary ?? selectedAreaShape,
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
    <section className={styles.section} aria-label={label ?? t("Map of Lisbon")}>
      <div className={styles.map} ref={mapElementRef} data-testid="discovery-map" />
      {!isReady && !error && (
        <p className={styles.loading} role="status">
          {t("Loading map...")}
        </p>
      )}
      {!compact && map ? (
        <div className={styles.controls}>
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
      {!compact && focus.type === "umbrella" ? (
        <div className={styles.groupFocus}>
          <span className={styles.groupFocusName}>{focus.umbrellaName}</span>
          <button type="button" className={styles.groupFocusClear} onClick={closeSelection}>
            <Icon name="x" />
            {t("Show all")}
          </button>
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
          hideSave={hideSave}
        />
      ) : null}
      {!compact && selectedOrganization && !selectedOrganization.location ? (
        <OrganizationPreview
          organization={selectedOrganization}
          onClose={closeSelection}
          hideSave={hideSave}
        />
      ) : null}
    </section>
  );
}
