import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import { Form, Link } from "react-router";
import type { Map as MapLibreMap, Marker as MapLibreMarker } from "maplibre-gl";
import { useTranslation } from "react-i18next";
import { SiteHeader } from "~/components/ui/site-header";
import { useLocalizedPath } from "~/lib/i18n-react";
import { categories } from "~/lib/organizations/fixtures";
import { cities } from "~/lib/organizations/cities";
import type en from "~/locales/en";
import type {
  SubmissionFormValues,
  SubmissionLogo,
  SubmissionPhoto,
} from "~/lib/submissions/types";
import type { SubmissionErrors } from "~/lib/submissions/validation";
import * as styles from "./submission-form.css";

const emptyValues: SubmissionFormValues = {
  address: "",
  category: null,
  categories: [],
  city: "Lisbon",
  contactEmail: "",
  description: "",
  latitude: null,
  locationVisibility: null,
  longitude: null,
  name: "",
  neighborhood: "",
  sourceUrl: null,
  submitterRelationship: "",
  supportingNote: null,
  websiteUrl: "",
};

type TKey = keyof typeof en;

function CategoryCombobox({ initialSelected }: { initialSelected: string[] }) {
  const { t } = useTranslation();
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>(initialSelected);

  const filteredCategories = categories.filter(
    (cat) =>
      !selected.includes(cat.key) &&
      (input.trim() === "" || t(cat.label).toLowerCase().includes(input.toLowerCase()))
  );

  const inputTrimmed = input.trim();
  const canAddCustom =
    inputTrimmed.length > 1 &&
    !categories.some(
      (c) => c.key === inputTrimmed || t(c.label).toLowerCase() === inputTrimmed.toLowerCase()
    ) &&
    !selected.includes(inputTrimmed);

  const add = (value: string) => {
    setSelected((prev) => [...prev, value]);
    setInput("");
    setOpen(false);
  };

  const remove = (value: string) => setSelected((prev) => prev.filter((v) => v !== value));

  const getLabel = (value: string) => {
    const cat = categories.find((c) => c.key === value);
    return cat ? t(cat.label) : value;
  };

  return (
    <div className={styles.combobox}>
      {selected.length > 0 && (
        <div className={styles.chips}>
          {selected.map((value) => (
            <span key={value} className={styles.chip}>
              <input type="hidden" name="categories" value={value} />
              {getLabel(value)}
              <button
                type="button"
                className={styles.chipRemove}
                onClick={() => remove(value)}
                aria-label={`${t("Remove")} ${getLabel(value)}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
      <div className={styles.comboboxControl}>
        <input
          type="text"
          className={styles.comboboxInput}
          value={input}
          placeholder={t("Search or add a category...")}
          onChange={(e) => { setInput(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (filteredCategories.length > 0) add(filteredCategories[0].key);
              else if (canAddCustom) add(inputTrimmed);
            }
            if (e.key === "Escape") setOpen(false);
          }}
        />
        {open && (filteredCategories.length > 0 || canAddCustom) && (
          <ul className={styles.comboboxDropdown} role="listbox">
            {filteredCategories.map((cat) => (
              <li key={cat.key} role="option" aria-selected={false}>
                <button type="button" className={styles.comboboxOption} onMouseDown={() => add(cat.key)}>
                  {t(cat.label)}
                </button>
              </li>
            ))}
            {canAddCustom && (
              <li role="option" aria-selected={false}>
                <button
                  type="button"
                  className={`${styles.comboboxOption} ${styles.comboboxOptionCustom}`}
                  onMouseDown={() => add(inputTrimmed)}
                >
                  {t('Add "{{value}}"', { value: inputTrimmed })}
                </button>
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}

function NeighborhoodCombobox({
  city,
  initialValue
}: {
  city: string;
  initialValue: string;
}) {
  const { t } = useTranslation();
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(initialValue);

  const cityData = cities.find((c) => c.key === city) ?? cities[0];
  const neighborhoods = (cityData.neighborhoods as string[]) || [];

  const filteredNeighborhoods = neighborhoods.filter(
    (n) => n.toLowerCase().includes(input.toLowerCase())
  );

  const inputTrimmed = input.trim();
  const canAddCustom =
    inputTrimmed.length > 0 &&
    !neighborhoods.includes(inputTrimmed) &&
    inputTrimmed !== selected;

  const select = (value: string) => {
    setSelected(value);
    setInput("");
    setOpen(false);
  };

  return (
    <div className={styles.combobox}>
      {selected && (
        <div className={styles.chips}>
          <span className={styles.chip}>
            <input type="hidden" name="neighborhood" value={selected} />
            {selected}
            <button
              type="button"
              className={styles.chipRemove}
              onClick={() => setSelected("")}
              aria-label={`${t("Remove")} ${selected}`}
            >
              ×
            </button>
          </span>
        </div>
      )}
      <div className={styles.comboboxControl}>
        <input
          type="text"
          className={styles.comboboxInput}
          value={input}
          placeholder="Search neighborhoods..."
          onChange={(e) => { setInput(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (filteredNeighborhoods.length > 0) select(filteredNeighborhoods[0]);
              else if (canAddCustom) select(inputTrimmed);
            }
            if (e.key === "Escape") setOpen(false);
          }}
        />
        {open && (filteredNeighborhoods.length > 0 || canAddCustom) && (
          <ul className={styles.comboboxDropdown} role="listbox">
            {filteredNeighborhoods.map((n) => (
              <li key={n} role="option" aria-selected={n === selected}>
                <button
                  type="button"
                  className={styles.comboboxOption}
                  onMouseDown={() => select(n)}
                >
                  {n}
                </button>
              </li>
            ))}
            {canAddCustom && (
              <li role="option" aria-selected={false}>
                <button
                  type="button"
                  className={`${styles.comboboxOption} ${styles.comboboxOptionCustom}`}
                  onMouseDown={() => select(inputTrimmed)}
                >
                  {t('Add "{{value}}"', { value: inputTrimmed })}
                </button>
              </li>
            )}
          </ul>
        )}
      </div>
    </div>
  );
}

const LISBON: [number, number] = [-9.1393, 38.7223];
const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";
const MARKER_COLOR = "#3e7c38";

function LocationPickerMap({
  lat,
  lng,
  onChange,
}: {
  lat: string;
  lng: string;
  onChange: (lat: string, lng: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<MapLibreMarker | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  const parsedLat = parseFloat(lat);
  const parsedLng = parseFloat(lng);
  const hasCoords = !isNaN(parsedLat) && !isNaN(parsedLng);

  useEffect(() => {
    let cancelled = false;
    const center: [number, number] = hasCoords ? [parsedLng, parsedLat] : LISBON;

    async function mount() {
      if (!containerRef.current) return;
      const { Map, Marker } = await import("maplibre-gl");
      if (cancelled || !containerRef.current) return;

      const map = new Map({
        attributionControl: { compact: true },
        center,
        container: containerRef.current,
        style: MAP_STYLE,
        zoom: hasCoords ? 15 : 13,
      });
      mapRef.current = map;

      map.on("load", () => {
        if (cancelled) return;
        const marker = new Marker({ color: MARKER_COLOR, draggable: true })
          .setLngLat(center)
          .addTo(map);
        markerRef.current = marker;

        marker.on("dragend", () => {
          const lngLat = marker.getLngLat();
          onChange(lngLat.lat.toFixed(6), lngLat.lng.toFixed(6));
        });

        map.on("click", (e) => {
          marker.setLngLat(e.lngLat);
          onChange(e.lngLat.lat.toFixed(6), e.lngLat.lng.toFixed(6));
        });

        setIsLoaded(true);
      });
    }

    void mount();
    return () => {
      cancelled = true;
      markerRef.current?.remove();
      markerRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isLoaded || !hasCoords || !mapRef.current || !markerRef.current) return;
    const center: [number, number] = [parsedLng, parsedLat];
    markerRef.current.setLngLat(center);
    mapRef.current.flyTo({ center, zoom: 15, duration: 600 });
  }, [isLoaded, parsedLat, parsedLng, hasCoords]);

  return <div ref={containerRef} className={styles.locationMap} />;
}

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
  if (p.name && p.name !== p.street) parts.push(p.name);
  if (p.street) parts.push(p.housenumber ? `${p.street} ${p.housenumber}` : p.street);
  if (p.city || p.district) parts.push((p.city ?? p.district)!);
  if (p.country) parts.push(p.country);
  return parts.filter(Boolean).join(", ");
}

function AddressAutocomplete({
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
    if (timerRef.current) clearTimeout(timerRef.current);
    if (query.trim().length < 3) { setSuggestions([]); setOpen(false); return; }
    timerRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5`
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
            onChange={(e) => { setAddress(e.target.value); search(e.target.value); }}
            onBlur={() => setTimeout(() => setOpen(false), 150)}
          />
          {open && suggestions.length > 0 && (
            <ul className={styles.comboboxDropdown} role="listbox">
              {suggestions.map((f, i) => (
                <li key={i} role="option" aria-selected={false}>
                  <button
                    type="button"
                    className={styles.comboboxOption}
                    onMouseDown={() => select(f)}
                  >
                    {formatSuggestion(f)}
                  </button>
                </li>
              ))}
            </ul>
          )}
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
      <button
        type="button"
        className={styles.mapToggle}
        onClick={() => setShowMap((v) => !v)}
      >
        {showMap ? t("Hide map") : t("Pick on map")}
      </button>
      {showMap && (
        <>
          <p className={styles.mapHint}>{t("Click or drag the marker to set the location.")}</p>
          <LocationPickerMap
            lat={lat}
            lng={lng}
            onChange={(newLat, newLng) => { setLat(newLat); setLng(newLng); }}
          />
        </>
      )}
    </>
  );
}

function ErrorText({ children }: { children?: string }) {
  const { t } = useTranslation();
  return children ? (
    <span className={styles.error} role="alert">
      {t(children as TKey)}
    </span>
  ) : null;
}

export function SubmissionForm({
  errors = {},
  logo = null,
  photos = [],
  values = emptyValues,
}: {
  errors?: SubmissionErrors;
  logo?: SubmissionLogo | null;
  photos?: SubmissionPhoto[];
  values?: SubmissionFormValues;
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const [selectedCity, setSelectedCity] = useState(values.city ?? "Lisbon");
  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>{t("Community knowledge")}</p>
          <h1 className={styles.title}>
            {t("Submit a community group or initiative")}
          </h1>
          <p className={styles.description}>
            {t("Share what you know. Every submission is reviewed before it can affect Kintra's public listings.")}
          </p>
        </header>

        <Form method="post" encType="multipart/form-data" className={styles.form}>
          {errors.form && <p className={styles.formError}>{t(errors.form as TKey)}</p>}

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>01</span>
              <div>
                <h2>{t("About the group")}</h2>
                <p>{t("Basic information people will use to understand it.")}</p>
              </div>
            </div>
            <div className={styles.fields}>
              <label className={styles.field}>
                <span>{t("Name")}</span>
                <input name="name" defaultValue={values.name} />
                <ErrorText>{errors.name}</ErrorText>
              </label>
              <label className={styles.field}>
                <span>{t("Description")}</span>
                <textarea
                  name="description"
                  rows={6}
                  defaultValue={values.description}
                />
                <ErrorText>{errors.description}</ErrorText>
              </label>
              <div className={styles.fieldset}>
                <span className={styles.fieldLabel}>{t("Category")}</span>
                <CategoryCombobox
                  initialSelected={[
                    ...(values.category ? [values.category] : []),
                    ...values.categories,
                  ]}
                />
                <ErrorText>{errors.category}</ErrorText>
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>02</span>
              <div>
                <h2>{t("Place and privacy")}</h2>
                <p>{t("Choose how precisely the location may eventually be shown.")}</p>
              </div>
            </div>
            <div className={styles.fields}>
              <label className={styles.field}>
                <span>{t("City")}</span>
                <select
                  name="city"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                >
                  {cities.map((city) => (
                    <option key={city.key} value={city.key}>
                      {city.label}
                    </option>
                  ))}
                </select>
              </label>
              <div className={styles.fieldset}>
                <span className={styles.fieldLabel}>{t("Neighborhood")}</span>
                <NeighborhoodCombobox
                  city={selectedCity}
                  initialValue={values.neighborhood}
                />
                <ErrorText>{errors.neighborhood}</ErrorText>
              </div>
              <AddressAutocomplete
                initialAddress={values.address}
                initialLat={values.latitude}
                initialLng={values.longitude}
                latError={errors.latitude}
              />
              <fieldset className={styles.fieldset}>
                <legend>{t("Location privacy")}</legend>
                <label>
                  <input
                    type="radio"
                    name="locationVisibility"
                    value="exact"
                    defaultChecked={values.locationVisibility === "exact"}
                  />
                  {t("Exact address")}
                </label>
                <label>
                  <input
                    type="radio"
                    name="locationVisibility"
                    value="approximate"
                    defaultChecked={values.locationVisibility === "approximate"}
                  />
                  {t("Approximate location")}
                </label>
                <label>
                  <input
                    type="radio"
                    name="locationVisibility"
                    value="neighborhood_only"
                    defaultChecked={
                      values.locationVisibility === "neighborhood_only"
                    }
                  />
                  {t("Neighborhood only")}
                </label>
                <ErrorText>
                  {errors.locationVisibility ?? errors.location}
                </ErrorText>
              </fieldset>
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>03</span>
              <div>
                <h2>{t("Contact and context")}</h2>
                <p>{t("Help reviewers verify the information.")}</p>
              </div>
            </div>
            <div className={styles.fields}>
              <label className={styles.field}>
                <span>{t("Contact email")}</span>
                <input
                  name="contactEmail"
                  type="email"
                  defaultValue={values.contactEmail}
                />
                <ErrorText>{errors.contactEmail}</ErrorText>
              </label>
              <label className={styles.field}>
                <span>{t("Website")}</span>
                <input
                  name="websiteUrl"
                  type="url"
                  placeholder="https://"
                  defaultValue={values.websiteUrl}
                />
                <ErrorText>{errors.websiteUrl}</ErrorText>
              </label>
              <label className={styles.field}>
                <span>{t("Your relationship to this group or initiative")}</span>
                <input
                  name="submitterRelationship"
                  defaultValue={values.submitterRelationship}
                />
                <ErrorText>{errors.submitterRelationship}</ErrorText>
              </label>
              <fieldset className={styles.sourceFieldset}>
                <legend>{t("Add a source URL or a supporting note.")}</legend>
                <label className={styles.field}>
                  <span>{t("Source URL")}</span>
                  <input
                    name="sourceUrl"
                    type="url"
                    placeholder="https://"
                    defaultValue={values.sourceUrl ?? ""}
                  />
                  <ErrorText>{errors.sourceUrl}</ErrorText>
                </label>
                <label className={styles.field}>
                  <span>{t("Supporting note")}</span>
                  <textarea
                    name="supportingNote"
                    rows={4}
                    defaultValue={values.supportingNote ?? ""}
                  />
                  <ErrorText>{errors.evidence}</ErrorText>
                </label>
              </fieldset>
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>04</span>
              <div>
                <h2>{t("Logo")}</h2>
                <p>{t("Optional. Add one JPEG, PNG, or WebP image up to 2 MB.")}</p>
              </div>
            </div>
            <div className={styles.logoField}>
              {logo?.signedUrl && (
                <div className={styles.logoPreview}>
                  <img
                    src={logo.signedUrl}
                    alt={t("{{name}} logo", { name: values.name })}
                  />
                  <label>
                    <input type="checkbox" name="removeLogo" value="1" />
                    {t("Remove")}
                  </label>
                </div>
              )}
              <label className={styles.logoUpload}>
                <span>{logo ? t("Replace logo") : t("Choose logo")}</span>
                <input
                  type="file"
                  name="logo"
                  accept="image/jpeg,image/png,image/webp"
                />
              </label>
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>05</span>
              <div>
                <h2>{t("Photos")}</h2>
                <p>{t("Optional. Add up to three JPEG, PNG, or WebP images.")}</p>
              </div>
            </div>
            {photos.length > 0 && (
              <div className={styles.photoList}>
                {photos.map((photo) => (
                  <label key={photo.id} className={styles.photo}>
                    {photo.signedUrl && (
                      <img src={photo.signedUrl} alt="" />
                    )}
                    <span>{photo.originalName}</span>
                    <span>
                      <input
                        type="checkbox"
                        name="removePhoto"
                        value={photo.id}
                      />
                      {t("Remove")}
                    </span>
                  </label>
                ))}
              </div>
            )}
            <label className={styles.upload}>
              <span>{t("Choose photos")}</span>
              <input
                type="file"
                name="photos"
                accept="image/jpeg,image/png,image/webp"
                multiple
              />
            </label>
          </section>

          <div className={styles.actions}>
            <button type="submit" name="intent" value="draft">
              {t("Save draft")}
            </button>
            <button
              className={styles.primary}
              type="submit"
              name="intent"
              value="submit"
            >
              {t("Submit for review")}
            </button>
            <Link to={localizedPath("/submissions")}>{t("Cancel")}</Link>
          </div>
        </Form>
      </main>
    </div>
  );
}
