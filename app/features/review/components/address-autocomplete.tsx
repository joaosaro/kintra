import { useTranslation } from "react-i18next";

import { Button } from "~/components/ui/button";
import { Field, TextInput } from "~/components/ui/field";
import {
  formatSuggestion,
  getSuggestionKey,
  useAddressAutocomplete,
} from "~/features/organizations/hooks/use-address-autocomplete";

import { LocationPickerMap } from "./location-picker-map";
import * as styles from "./organization-edit-form.css";

export function AddressAutocomplete({
  initialAddress,
  initialLat,
  initialLng,
  latError,
}: {
  initialAddress: string;
  initialLat: number | null;
  initialLng: number | null;
  latError?: string;
}) {
  const { t } = useTranslation();
  const autocomplete = useAddressAutocomplete({ initialAddress, initialLat, initialLng });

  return (
    <>
      <Field label={t("Address")}>
        <div className={styles.comboboxControl}>
          <TextInput
            type="text"
            name="address"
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
      </Field>
      <div className={styles.coordinates}>
        <Field label={t("Latitude")} error={latError}>
          <TextInput
            type="text"
            name="latitude"
            inputMode="decimal"
            value={autocomplete.lat}
            onChange={(event) => autocomplete.setLat(event.target.value)}
            placeholder="e.g. 38.7223"
          />
        </Field>
        <Field label={t("Longitude")}>
          <TextInput
            type="text"
            name="longitude"
            inputMode="decimal"
            value={autocomplete.lng}
            onChange={(event) => autocomplete.setLng(event.target.value)}
            placeholder="e.g. -9.1393"
          />
        </Field>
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
          />
        </>
      ) : null}
    </>
  );
}
