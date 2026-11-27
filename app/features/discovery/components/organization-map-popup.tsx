import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { OrganizationPreview } from "./organization-preview";
import * as styles from "./organization-preview.css";

import type { Map as MapLibreMap, Popup } from "maplibre-gl";
import type { OrganizationSummary } from "~/lib/organizations/types";

/**
 * Airbnb-style preview anchored to the selected dot. MapLibre owns placement
 * (it flips the anchor to keep the card inside the map); React renders the card
 * into the popup's DOM node through a portal.
 */
export function OrganizationMapPopup({
  map,
  organization,
  onClose,
  hideSave,
}: {
  map: MapLibreMap;
  organization: OrganizationSummary;
  onClose: () => void;
  hideSave?: boolean;
}) {
  const [container] = useState(() =>
    typeof document === "undefined" ? null : document.createElement("div"),
  );
  const longitude = organization.location?.longitude;
  const latitude = organization.location?.latitude;

  useEffect(() => {
    if (!container || longitude === undefined || latitude === undefined) {
      return;
    }

    let popup: Popup | null = null;
    let disposed = false;

    void import("maplibre-gl").then(({ Popup: MapLibrePopup }) => {
      if (disposed) {
        return;
      }

      popup = new MapLibrePopup({
        className: styles.popupShell,
        closeButton: false,
        closeOnClick: false,
        focusAfterOpen: false,
        maxWidth: "none",
        offset: 18,
      })
        .setLngLat([longitude, latitude])
        .setDOMContent(container)
        .addTo(map);
    });

    return () => {
      disposed = true;
      popup?.remove();
    };
  }, [container, latitude, longitude, map]);

  if (!container) {
    return null;
  }

  return createPortal(
    <OrganizationPreview
      organization={organization}
      onClose={onClose}
      hideSave={hideSave}
      variant="popup"
    />,
    container,
  );
}
