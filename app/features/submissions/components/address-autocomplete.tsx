import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { ErrorText } from "./error-text";
import { LocationPickerMap } from "./location-picker-map";
import * as styles from "./submission-form.css";

type PhotonFeature = {
  geometry: { coordinates: [number, number] };
  properties: {
    name?: string;
    street?: string;
    housenumber?: string;
    district?: string;
    city?: string;
    country?: string;
  };
};

function formatSuggestion(f: PhotonFeature): string {
  const p = f.properties;
  const parts: string[] = [];

  if (p.name && p.name !== p.street) {
    parts.push(p.name);
  }

  if (p.street) {
    parts.push(p.housenumber ? `${p.street} ${p.housenumber}` : p.street);
  }

  if (p.city || p.district) {
    parts.push((p.city ?? p.district)!);
  }

  if (p.country) {
    parts.push(p.country);
  }

  return parts.filter(Boolean).join(", ");
}

function getSuggestionKey(feature: PhotonFeature): string {
  return `${feature.geometry.coordinates.join(",")}-${formatSuggestion(feature)}`;
}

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
  const [address, setAddress] = useState(initialAddress);
  const [lat, setLat] = useState(initialLat != null ? String(initialLat) : "");
  const [lng, setLng] = useState(initialLng != null ? String(initialLng) : "");
  const [suggestions, setSuggestions] = useState<PhotonFeature[]>([]);
  const [open, setOpen] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = (query: string) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    if (query.trim().length < 3) {
      setSuggestions([]);
      setOpen(false);

      return;
    }
    timerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5`,
        );
        const data = await res.json();
        setSuggestions(data.features ?? []);
        setOpen(true);
      } catch {
        setSuggestions([]);
      }
    }, 350);
  };

  const select = (feature: PhotonFeature) => {
    const [lon, selectedLat] = feature.geometry.coordinates;
    setAddress(formatSuggestion(feature));
    setLat(selectedLat.toFixed(6));
    setLng(lon.toFixed(6));
    setSuggestions([]);
    setOpen(false);
  };

  return (
    <>
      <div className={styles.fieldset}>
        <span className={styles.fieldLabel}>{t("Address")}</span>
        <div className={styles.comboboxControl}>
          <input
            name="address"
            className={styles.comboboxInput}
            value={address}
            placeholder={t("Search for a street or place...")}
            autoComplete="new-password"
            onChange={(e) => {
              setAddress(e.target.value);
              search(e.target.value);
            }}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
          />
          {open && suggestions.length > 0 ? (
            <ul className={styles.comboboxDropdown} role="listbox">
              {suggestions.map((f) => (
                <li key={getSuggestionKey(f)} role="option" aria-selected={false}>
                  <button
                    type="button"
                    className={styles.comboboxOption}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      select(f);
                    }}
                  >
                    {formatSuggestion(f)}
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
            value={lat}
            onChange={(e) => setLat(e.target.value)}
          />
          <ErrorText>{latError}</ErrorText>
        </label>
        <label className={styles.field}>
          <span>{t("Longitude")}</span>
          <input
            name="longitude"
            inputMode="decimal"
            value={lng}
            onChange={(e) => setLng(e.target.value)}
          />
        </label>
      </div>
      <button type="button" className={styles.mapToggle} onClick={() => setShowMap((v) => !v)}>
        {showMap ? t("Hide map") : t("Pick on map")}
      </button>
      {showMap ? (
        <>
          <p className={styles.mapHint}>{t("Click or drag the marker to set the location.")}</p>
          <LocationPickerMap
            lat={lat}
            lng={lng}
            onChange={(newLat, newLng) => {
              setLat(newLat);
              setLng(newLng);
            }}
          />
        </>
      ) : null}
    </>
  );
}
