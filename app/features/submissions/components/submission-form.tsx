import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Form, Link } from "react-router";

import { Alert } from "~/components/ui/alert";
import { Button } from "~/components/ui/button";
import { Combobox } from "~/components/ui/combobox";
import { Field, Select, TextArea, TextInput } from "~/components/ui/field";
import { LogoDropzone, PhotoDropzone } from "~/components/ui/image-dropzone";
import { SiteHeader } from "~/components/ui/site-header";
import { useLocalizedPath } from "~/lib/i18n-react";
import { cities } from "~/lib/organizations/cities";
import { categories } from "~/lib/organizations/fixtures";
import {
  organizationLegalForms,
  organizationTypes,
  type OrganizationLegalForm,
  type OrganizationType,
} from "~/lib/organizations/types";

import * as styles from "./submission-form.css";

import type { Map as MapLibreMap, Marker as MapLibreMarker } from "maplibre-gl";
import type {
  SubmissionFormValues,
  SubmissionLogo,
  SubmissionPhoto,
} from "~/lib/submissions/types";
import type { SubmissionErrors } from "~/lib/submissions/validation";
import type en from "~/locales/en";

const emptyValues: SubmissionFormValues = {
  address: "",
  category: null,
  categories: [],
  city: "Lisbon",
  contactEmail: "",
  description: "",
  entranceCriteria: null,
  latitude: null,
  locationVisibility: null,
  longitude: null,
  name: "",
  neighborhood: "",
  organizationLegalForm: null,
  organizationType: null,
  sourceUrl: null,
  submitterRelationship: "",
  supportingNote: null,
  websiteUrl: "",
};

type TKey = keyof typeof en;

const legalFormLabels: Record<OrganizationLegalForm, TKey> = {
  association: "Association",
  cooperative: "Cooperative",
  informal: "Informal",
};

const organizationTypeLabels: Record<OrganizationType, TKey> = {
  initiative: "Initiative",
  space: "Space",
};

function CategoryCombobox({ initialSelected }: { initialSelected: string[] }) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<string[]>(() => [...new Set(initialSelected)]);

  return (
    <>
      {selected.map((value) => (
        <input key={value} type="hidden" name="categories" value={value} />
      ))}
      <Combobox
        allowCustomValue
        createLabel={(value) => t('Add "{{value}}"', { value })}
        inputLabel={t("Category")}
        multiple
        onChange={(value) => setSelected(value as string[])}
        options={categories.map((category) => ({
          label: t(category.label),
          value: category.key,
        }))}
        placeholder={t("Search or add a category...")}
        removeLabel={(option) => `${t("Remove")} ${option.label}`}
        value={selected}
      />
    </>
  );
}

function NeighborhoodCombobox({ city, initialValue }: { city: string; initialValue: string }) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState(initialValue);

  const cityData = cities.find((c) => c.key === city) ?? cities[0];
  const neighborhoods = (cityData.neighborhoods as string[]) || [];

  return (
    <>
      {selected && <input type="hidden" name="neighborhood" value={selected} />}
      <Combobox
        allowCustomValue
        createLabel={(value) => t('Add "{{value}}"', { value })}
        inputLabel={t("Neighborhood")}
        onChange={(value) => setSelected(value as string)}
        options={neighborhoods.map((neighborhood) => ({
          label: neighborhood,
          value: neighborhood,
        }))}
        placeholder="Search neighborhoods..."
        removeLabel={(option) => `${t("Remove")} ${option.label}`}
        value={selected}
      />
    </>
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
      <button type="button" className={styles.mapToggle} onClick={() => setShowMap((v) => !v)}>
        {showMap ? t("Hide map") : t("Pick on map")}
      </button>
      {showMap && (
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
          <h1 className={styles.title}>{t("Submit a community group or initiative")}</h1>
          <p className={styles.description}>
            {t(
              "Share what you know. Every submission is reviewed before it can affect Kintra's public listings.",
            )}
          </p>
        </header>

        <Form method="post" encType="multipart/form-data" className={styles.form}>
          {errors.form && <Alert tone="error">{t(errors.form as TKey)}</Alert>}

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>00</span>
              <div>
                <h2>{t("What are you submitting?")}</h2>
                <p>{t("Choose the option that best describes it.")}</p>
              </div>
            </div>
            <fieldset className={styles.entityTypeFieldset}>
              <legend>
                {t("Entity type")} <span aria-hidden="true">*</span>
              </legend>
              <p className={styles.entityTypeDescription}>
                {t(
                  "Space: centered on a permanent venue, such as a cultural association or cooperative bookstore. Initiative: not defined by one venue, such as a mutual-aid network or regular board game community.",
                )}
              </p>
              <div className={styles.entityTypeOptions}>
                {organizationTypes.map((organizationType) => (
                  <label key={organizationType}>
                    <input
                      type="radio"
                      name="organizationType"
                      value={organizationType}
                      defaultChecked={values.organizationType === organizationType}
                      required
                    />
                    {t(organizationTypeLabels[organizationType])}
                  </label>
                ))}
              </div>
              <ErrorText>{errors.organizationType}</ErrorText>
            </fieldset>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>01</span>
              <div>
                <h2>{t("About the group")}</h2>
                <p>{t("Basic information people will use to understand it.")}</p>
              </div>
            </div>
            <div className={styles.fields}>
              <div className={styles.identityRow}>
                <Field label={t("Name")} error={errors.name ? t(errors.name as TKey) : undefined}>
                  <TextInput name="name" defaultValue={values.name} />
                </Field>
                <LogoDropzone existingLogo={logo} organizationName={values.name} />
              </div>
              <Field
                label={t("Description")}
                error={errors.description ? t(errors.description as TKey) : undefined}
              >
                <TextArea name="description" rows={6} defaultValue={values.description} />
              </Field>
              <Field label={t("Entrance criteria")} hint={t("Optional")}>
                <TextArea
                  name="entranceCriteria"
                  rows={4}
                  defaultValue={values.entranceCriteria ?? ""}
                  placeholder={t(
                    "e.g. Open to anyone, membership fee required, or prior registration needed.",
                  )}
                />
              </Field>
              <Field
                label={t("Legal form")}
                error={
                  errors.organizationLegalForm ? t(errors.organizationLegalForm as TKey) : undefined
                }
                required
              >
                <Select
                  name="organizationLegalForm"
                  defaultValue={values.organizationLegalForm ?? ""}
                >
                  <option value="">{t("Select legal form")}</option>
                  {organizationLegalForms.map((legalForm) => (
                    <option key={legalForm} value={legalForm}>
                      {t(legalFormLabels[legalForm])}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className={styles.fieldset}>
                <span className={styles.fieldLabel}>{t("Category")}</span>
                <span className={styles.fieldHint}>
                  {t("You can select or add multiple categories.")}
                </span>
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
              <Field label={t("City")}>
                <Select
                  name="city"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                >
                  {cities.map((city) => (
                    <option key={city.key} value={city.key}>
                      {city.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className={styles.fieldset}>
                <span className={styles.fieldLabel}>{t("Neighborhood")}</span>
                <NeighborhoodCombobox city={selectedCity} initialValue={values.neighborhood} />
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
                    defaultChecked={values.locationVisibility === "neighborhood_only"}
                  />
                  {t("Neighborhood only")}
                </label>
                <ErrorText>{errors.locationVisibility ?? errors.location}</ErrorText>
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
              <Field
                label={t("Contact email")}
                hint={t("Optional")}
                error={errors.contactEmail ? t(errors.contactEmail as TKey) : undefined}
              >
                <TextInput name="contactEmail" type="email" defaultValue={values.contactEmail} />
              </Field>
              <Field
                label={t("Website")}
                error={errors.websiteUrl ? t(errors.websiteUrl as TKey) : undefined}
              >
                <TextInput
                  name="websiteUrl"
                  type="url"
                  placeholder="https://"
                  defaultValue={values.websiteUrl}
                />
              </Field>
              <Field
                label={t("Your relationship to this group or initiative")}
                error={
                  errors.submitterRelationship ? t(errors.submitterRelationship as TKey) : undefined
                }
              >
                <TextInput
                  name="submitterRelationship"
                  defaultValue={values.submitterRelationship}
                />
              </Field>
              <fieldset className={styles.sourceFieldset}>
                <legend>{t("Add a source URL or a supporting note.")}</legend>
                <Field
                  label={t("Source URL")}
                  error={errors.sourceUrl ? t(errors.sourceUrl as TKey) : undefined}
                >
                  <TextInput
                    name="sourceUrl"
                    type="url"
                    placeholder="https://"
                    defaultValue={values.sourceUrl ?? ""}
                  />
                </Field>
                <Field
                  label={t("Supporting note")}
                  error={errors.evidence ? t(errors.evidence as TKey) : undefined}
                >
                  <TextArea
                    name="supportingNote"
                    rows={4}
                    defaultValue={values.supportingNote ?? ""}
                  />
                </Field>
              </fieldset>
            </div>
          </section>

          <section className={styles.section}>
            <div className={styles.sectionHeading}>
              <span>04</span>
              <div>
                <h2>{t("Photos")}</h2>
                <p>{t("Optional. Add up to two JPEG, PNG, or WebP images.")}</p>
              </div>
            </div>
            <PhotoDropzone existingPhotos={photos} />
          </section>

          <div className={styles.actions}>
            <Button type="submit" variant="primary">
              {t("Submit for review")}
            </Button>
            <Link to={localizedPath("/submissions")}>{t("Cancel")}</Link>
          </div>
        </Form>
      </main>
    </div>
  );
}
