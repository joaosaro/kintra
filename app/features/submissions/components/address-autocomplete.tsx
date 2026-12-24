import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";
import {
  formatSuggestion,
  getSuggestionKey,
  useAddressAutocomplete,
} from "~/features/organizations/hooks/use-address-autocomplete";

import { ErrorText } from "./error-text";
import { LocationPickerMap } from "./location-picker-map";
import * as styles from "./submission-form.css";

import type { MapStartView } from "~/lib/organizations/map-start-view";

export function AddressAutocomplete({
  initialAddress,
  initialLat,
  initialLng,
  latError,
  mapStartView,
}: {
  initialAddress: string;
  initialLat: number | null;
  initialLng: number | null;
  latError?: string;
  /** Where the map opens when no coordinates are set yet. */
  mapStartView?: MapStartView | null;
}) {
  const { t } = useTranslation();
  const autocomplete = useAddressAutocomplete({ initialAddress, initialLat, initialLng });

  return (
    <>
      <div className={styles.fieldset}>
        <span className={styles.fieldLabel}>{t("Address")}</span>
        <div className={styles.comboboxControl}>
          <input
            name="address"
            className={styles.comboboxInput}
            value={autocomplete.address}
            placeholder={t("Search for a street or place...")}
            autoComplete="new-password"
            onChange={(event) => {
              autocomplete.setAddress(event.target.value);
              autocomplete.search(event.target.value);
            }}
            onBlur={() => setTimeout(() => autocomplete.setOpen(false), 150)}
          />
          {autocomplete.open && autocomplete.suggestions.length > 0 ? (
            <ul data-replay="mask" className={styles.comboboxDropdown} role="listbox">
              {autocomplete.suggestions.map((feature) => (
                <li key={getSuggestionKey(feature)} role="option" aria-selected={false}>
                  <button
                    type="button"
                    className={styles.comboboxOption}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      autocomplete.select(feature);
                    }}
                  >
                    {formatSuggestion(feature)}
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
      <div className={styles.coordinates}>
        <label className={styles.field}>
          <span>{t("Latitude")}</span>
          <input
            name="latitude"
            inputMode="decimal"
            value={autocomplete.lat}
            onChange={(event) => autocomplete.setLat(event.target.value)}
          />
          <ErrorText>{latError}</ErrorText>
        </label>
        <label className={styles.field}>
          <span>{t("Longitude")}</span>
          <input
            name="longitude"
            inputMode="decimal"
            value={autocomplete.lng}
            onChange={(event) => autocomplete.setLng(event.target.value)}
          />
        </label>
      </div>
      <div className={styles.pinActions}>
        <Button type="button" onClick={() => autocomplete.setShowMap((value) => !value)}>
          {autocomplete.showMap ? t("Hide map") : t("Pick on map")}
        </Button>
        {autocomplete.lat || autocomplete.lng ? (
          <Button type="button" variant="quiet" onClick={autocomplete.clearPin}>
            {t("Clear pin")}
          </Button>
        ) : null}
      </div>
      {autocomplete.showMap ? (
        <>
          <p className={styles.mapHint}>{t("Click or drag the marker to set the location.")}</p>
          <LocationPickerMap
            lat={autocomplete.lat}
            lng={autocomplete.lng}
            onChange={(newLat, newLng) => {
              autocomplete.setLat(newLat);
              autocomplete.setLng(newLng);
            }}
            startView={mapStartView}
          />
        </>
      ) : null}
    </>
  );
}
