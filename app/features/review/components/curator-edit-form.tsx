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
  publicPositionStatuses,
  type OrganizationLegalForm,
  type OrganizationType,
} from "~/lib/organizations/types";

import * as styles from "./curator-edit-form.css";

import type { Map as MapLibreMap, Marker as MapLibreMarker } from "maplibre-gl";
import type { SubmissionLogo, SubmissionPhoto, SubmissionRecord } from "~/lib/submissions/types";
import type en from "~/locales/en";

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
  const [selected, setSelected] = useState<string[]>(() => [...new Set(initialSelected)]);

  return (
    <>
      {selected.map((value) => (
        <input key={value} type="hidden" name="categories" value={value} />
      ))}
      <Combobox
        allowCustomValue
        inputLabel="Categories"
        multiple
        onChange={(value) => setSelected(value as string[])}
        options={categories.map((category) => ({
          label: category.label,
          value: category.key,
        }))}
        placeholder="Search or add a category..."
        value={selected}
      />
    </>
  );
}

function NeighborhoodCombobox({ city, initialValue }: { city: string; initialValue: string }) {
  const [selected, setSelected] = useState(initialValue);

  const cityData = cities.find((c) => c.key === city) ?? cities[0];
  const neighborhoods = (cityData.neighborhoods as string[]) || [];

  return (
    <>
      {selected && <input type="hidden" name="neighborhood" value={selected} />}
      <Combobox
        allowCustomValue
        inputLabel="Neighborhood"
        onChange={(value) => setSelected(value as string)}
        options={neighborhoods.map((neighborhood) => ({
          label: neighborhood,
          value: neighborhood,
        }))}
        placeholder="Search neighborhoods..."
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
      <Field label="Address">
        <div className={styles.comboboxControl}>
          <TextInput
            type="text"
            name="address"
            value={address}
            placeholder="Search for a street or place..."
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
      </Field>
      <div className={styles.coordinates}>
        <Field label="Latitude" error={latError}>
          <TextInput
            type="text"
            name="latitude"
            inputMode="decimal"
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            placeholder="e.g. 38.7223"
          />
        </Field>
        <Field label="Longitude">
          <TextInput
            type="text"
            name="longitude"
            inputMode="decimal"
            value={lng}
            onChange={(e) => setLng(e.target.value)}
            placeholder="e.g. -9.1393"
          />
        </Field>
      </div>
      <Button type="button" onClick={() => setShowMap((v) => !v)}>
        {showMap ? "Hide map" : "Pick on map"}
      </Button>
      {showMap && (
        <>
          <p className={styles.mapHint}>Click or drag the marker to set the location.</p>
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

export function CuratorEditForm({
  canEditModeration = true,
  canManageMedia = true,
  cancelPath = "/review",
  errors = {},
  logo = null,
  photos = [],
  submission,
}: {
  canEditModeration?: boolean;
  canManageMedia?: boolean;
  cancelPath?: string;
  errors?: Partial<Record<string, string>>;
  logo?: SubmissionLogo | null;
  photos?: SubmissionPhoto[];
  submission: SubmissionRecord;
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const [slug, setSlug] = useState(submission.slug ?? "");
  const [selectedCity, setSelectedCity] = useState(submission.city ?? "Lisbon");

  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
      <main className={styles.main}>
        <header className={styles.header}>
          <div className={styles.headerMeta}>
            <p className={styles.eyebrow}>{t("Curator")}</p>
            <span
              className={submission.ownerUserId ? styles.ownerBadge : styles.kintraBadge}
              title={
                submission.ownerUserId
                  ? t("This profile is managed by a verified organization representative.")
                  : t(
                      "This profile is maintained by Kintra's community. Organization representatives can claim it.",
                    )
              }
            >
              {submission.ownerUserId ? t("Owned") : t("Kintra managed")}
            </span>
          </div>
          <h1>{submission.name || t("Untitled submission")}</h1>
        </header>

        <Form method="post" encType="multipart/form-data" className={styles.form}>
          {errors.form && <Alert tone="error">{errors.form}</Alert>}

          {/* Curator fields */}
          {canEditModeration && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>{t("Publication settings")}</h2>
              <div className={styles.fields}>
                <Field
                  label={t("URL slug")}
                  hint={t("Used in the public URL: /organizations/{slug}")}
                  error={errors.slug}
                  after={
                    slug ? (
                      <span className={styles.slugPreview}>/organizations/{slug}</span>
                    ) : undefined
                  }
                >
                  <TextInput
                    type="text"
                    name="slug"
                    value={slug}
                    onChange={(e) =>
                      setSlug(
                        e.target.value
                          .toLowerCase()
                          .replace(/\s+/g, "-")
                          .replace(/[^a-z0-9-]/g, ""),
                      )
                    }
                    placeholder="e.g. rizoma-cooperativa"
                  />
                </Field>
                <Field
                  label={t("Acronym")}
                  hint={t("Optional short name (e.g. CAIS, LxFactory)")}
                  error={errors.acronym}
                >
                  <TextInput
                    type="text"
                    name="acronym"
                    defaultValue={submission.acronym ?? ""}
                    placeholder={t("Optional")}
                  />
                </Field>
              </div>
            </section>
          )}

          {/* Basic info */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t("About the group")}</h2>
            <div className={styles.fields}>
              <div className={styles.identityRow}>
                <Field label={t("Name")} error={errors.name}>
                  <TextInput type="text" name="name" defaultValue={submission.name} />
                </Field>
                {canManageMedia && (
                  <LogoDropzone existingLogo={logo} organizationName={submission.name} />
                )}
              </div>
              <Field label={t("Description")} error={errors.description}>
                <TextArea name="description" rows={5} defaultValue={submission.description} />
              </Field>
              <Field label={t("Entrance criteria")} hint={t("Optional")}>
                <TextArea
                  name="entranceCriteria"
                  rows={4}
                  defaultValue={submission.entranceCriteria ?? ""}
                  placeholder={t(
                    "e.g. Open to anyone, membership fee required, or prior registration needed.",
                  )}
                />
              </Field>
              <div className={styles.columns}>
                <Field label={t("Legal form")} error={errors.organizationLegalForm} required>
                  <Select
                    name="organizationLegalForm"
                    defaultValue={submission.organizationLegalForm ?? ""}
                  >
                    <option value="">{t("Select legal form")}</option>
                    {organizationLegalForms.map((legalForm) => (
                      <option key={legalForm} value={legalForm}>
                        {t(legalFormLabels[legalForm])}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field
                  label={t("Entity type")}
                  hint={t("Optional")}
                  error={errors.organizationType}
                >
                  <Select name="organizationType" defaultValue={submission.organizationType ?? ""}>
                    <option value="">{t("Regular organization")}</option>
                    {organizationTypes.map((organizationType) => (
                      <option key={organizationType} value={organizationType}>
                        {t(organizationTypeLabels[organizationType])}
                      </option>
                    ))}
                  </Select>
                </Field>
              </div>
              <Field label={t("Categories")} error={errors.category}>
                <CategoryCombobox
                  initialSelected={[
                    ...(submission.category ? [submission.category] : []),
                    ...submission.categories,
                  ]}
                />
              </Field>
            </div>
          </section>

          {/* Location */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t("Location")}</h2>
            <div className={styles.fields}>
              <Field label={t("City")}>
                <Select
                  name="city"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                >
                  {cities.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label={t("Neighborhood")} error={errors.neighborhood}>
                <NeighborhoodCombobox city={selectedCity} initialValue={submission.neighborhood} />
              </Field>
              <AddressAutocomplete
                initialAddress={submission.address}
                initialLat={submission.latitude}
                initialLng={submission.longitude}
                latError={errors.latitude}
              />
              <Field
                label={t("Location visibility")}
                error={errors.locationVisibility ?? errors.location}
              >
                <div className={styles.radioGroup}>
                  {(["exact", "approximate", "neighborhood_only"] as const).map((v) => (
                    <label key={v}>
                      <input
                        type="radio"
                        name="locationVisibility"
                        value={v}
                        defaultChecked={submission.locationVisibility === v}
                      />
                      {v.replaceAll("_", " ")}
                    </label>
                  ))}
                </div>
              </Field>
            </div>
          </section>

          {/* Contact & context */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>{t("Contact and context")}</h2>
            <div className={styles.fields}>
              <Field label={t("Contact email")} hint={t("Optional")} error={errors.contactEmail}>
                <TextInput
                  type="email"
                  name="contactEmail"
                  defaultValue={submission.contactEmail}
                />
              </Field>
              <Field label={t("Website")} error={errors.websiteUrl}>
                <TextInput
                  type="url"
                  name="websiteUrl"
                  defaultValue={submission.websiteUrl}
                  placeholder="https://"
                />
              </Field>
              <Field label={t("Submitter relationship")} error={errors.submitterRelationship}>
                <TextInput
                  type="text"
                  name="submitterRelationship"
                  defaultValue={submission.submitterRelationship}
                />
              </Field>
              <Field label={t("Source URL")} error={errors.sourceUrl}>
                <TextInput
                  type="url"
                  name="sourceUrl"
                  defaultValue={submission.sourceUrl ?? ""}
                  placeholder="https://"
                />
              </Field>
              <Field label={t("Supporting note")} error={errors.evidence}>
                <TextArea
                  name="supportingNote"
                  rows={4}
                  defaultValue={submission.supportingNote ?? ""}
                />
              </Field>
            </div>
          </section>

          {/* Public position */}
          {canEditModeration && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>{t("Public position")}</h2>
              <div className={styles.fields}>
                <Field
                  label={t("Status")}
                  hint={t(
                    "Set to 'has stated public position' only when there is explicit public evidence or organization-provided text.",
                  )}
                >
                  <div className={styles.radioGroup}>
                    {publicPositionStatuses.map((v) => (
                      <label key={v}>
                        <input
                          type="radio"
                          name="publicPositionStatus"
                          value={v}
                          defaultChecked={submission.publicPositionStatus === v}
                        />
                        {v.replaceAll("_", " ")}
                      </label>
                    ))}
                  </div>
                </Field>
                <Field
                  label={t("Stated public position")}
                  hint={t(
                    "Summarize in neutral editorial language. Do not assign left/right or partisan labels unless the organization uses them itself.",
                  )}
                >
                  <TextArea
                    name="publicPositionText"
                    rows={4}
                    defaultValue={submission.publicPositionText ?? ""}
                    placeholder={t(
                      "e.g. The organization advocates for tenant rights and housing justice in Lisbon.",
                    )}
                  />
                </Field>
              </div>
            </section>
          )}

          {/* Photos */}
          {canManageMedia && (
            <section className={styles.section}>
              <h2 className={styles.sectionTitle}>{t("Photos")}</h2>
              <PhotoDropzone existingPhotos={photos} />
            </section>
          )}

          <div className={styles.actions}>
            <Button type="submit" variant="primary">
              {t("Save changes")}
            </Button>
            <Link to={localizedPath(cancelPath)} className={styles.cancelLink}>
              {cancelPath === "/review" ? t("Back to review") : t("Back to profile")}
            </Link>
          </div>
        </Form>
      </main>
    </div>
  );
}
