import { LocationPickerMap as SharedLocationPickerMap } from "~/features/organizations/components/location-picker-map";

import * as styles from "./organization-edit-form.css";

export function LocationPickerMap({
  lat,
  lng,
  onChange,
}: {
  lat: string;
  lng: string;
  onChange: (lat: string, lng: string) => void;
}) {
  return (
    <SharedLocationPickerMap
      className={styles.locationMap}
      lat={lat}
      lng={lng}
      onChange={onChange}
    />
  );
}
