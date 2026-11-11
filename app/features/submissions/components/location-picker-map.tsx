import { LocationPickerMap as SharedLocationPickerMap } from "~/features/organizations/components/location-picker-map";

import * as styles from "./submission-form.css";

import type { MapStartView } from "~/lib/organizations/map-start-view";

export function LocationPickerMap({
  lat,
  lng,
  onChange,
  startView,
}: {
  lat: string;
  lng: string;
  onChange: (lat: string, lng: string) => void;
  startView?: MapStartView | null;
}) {
  return (
    <SharedLocationPickerMap
      className={styles.locationMap}
      lat={lat}
      lng={lng}
      onChange={onChange}
      startView={startView}
    />
  );
}
