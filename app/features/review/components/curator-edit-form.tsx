import type { Map as MapLibreMap, Marker as MapLibreMarker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useRef, useState } from "react";
import { Form, Link } from "react-router";
import { SiteHeader } from "~/components/ui/site-header";
import { useLocalizedPath } from "~/lib/i18n-react";
import { cities } from "~/lib/organizations/cities";
import { categories } from "~/lib/organizations/fixtures";
import { publicPositionStatuses } from "~/lib/organizations/types";
import type {
  SubmissionLogo,
  SubmissionPhoto,
  SubmissionRecord,
} from "~/lib/submissions/types";
import * as styles from "./curator-edit-form.css";

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={styles.field}>
      <span>{label}</span>
      {children}
      {hint && !error && <span className={styles.hint}>{hint}</span>}
      {error && <span className={styles.error}>{error}</span>}
    </div>
  );
}

function CategoryCombobox({ initialSelected }: { initialSelected: string[] }) {
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>(initialSelected);

  const filteredCategories = categories.filter(
    (cat) =>
      !selected.includes(cat.key) &&
      (input.trim() === "" ||
        cat.label.toLowerCase().includes(input.toLowerCase())),
  );

  const inputTrimmed = input.trim();
  const canAddCustom =
    inputTrimmed.length > 1 &&
    !categories.some(
      (c) =>
        c.key === inputTrimmed ||
        c.label.toLowerCase() === inputTrimmed.toLowerCase(),
    ) &&
    !selected.includes(inputTrimmed);

  const add = (value: string) => {
    setSelected((prev) => [...prev, value]);
    setInput("");
    setOpen(false);
  };

  const remove = (value: string) =>
    setSelected((prev) => prev.filter((v) => v !== value));

  const getLabel = (value: string) => {
    const cat = categories.find((c) => c.key === value);
    return cat ? cat.label : value;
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
                aria-label={`Remove ${getLabel(value)}`}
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
          placeholder="Search or add a category..."
          onChange={(e) => {
            setInput(e.target.value);
            setOpen(true);
          }}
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
                <button
                  type="button"
                  className={styles.comboboxOption}
                  onMouseDown={() => add(cat.key)}
                >
                  {cat.label}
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
                  Add &ldquo;{inputTrimmed}&rdquo;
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
  initialValue,
}: {
  city: string;
  initialValue: string;
}) {
  const [input, setInput] = useState("");
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(initialValue);

  const cityData = cities.find((c) => c.key === city) ?? cities[0];
  const neighborhoods = (cityData.neighborhoods as string[]) || [];

  const filteredNeighborhoods = neighborhoods.filter((n) =>
    n.toLowerCase().includes(input.toLowerCase()),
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
              aria-label={`Remove ${selected}`}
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
          onChange={(e) => {
            setInput(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              if (filteredNeighborhoods.length > 0)
                select(filteredNeighborhoods[0]);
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
                  Add &ldquo;{inputTrimmed}&rdquo;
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
    const center: [number, number] = hasCoords
      ? [parsedLng, parsedLat]
      : LISBON;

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
    if (!isLoaded || !hasCoords || !mapRef.current || !markerRef.current)
      return;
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
  if (p.street)
    parts.push(p.housenumber ? `${p.street} ${p.housenumber}` : p.street);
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
          <input
            type="text"
            name="address"
            className={styles.comboboxInput}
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
          <input
            type="text"
            name="latitude"
            inputMode="decimal"
            value={lat}
            onChange={(e) => setLat(e.target.value)}
            placeholder="e.g. 38.7223"
          />
        </Field>
        <Field label="Longitude">
          <input
            type="text"
            name="longitude"
            inputMode="decimal"
            value={lng}
            onChange={(e) => setLng(e.target.value)}
            placeholder="e.g. -9.1393"
          />
        </Field>
      </div>
      <button
        type="button"
        className={styles.mapToggle}
        onClick={() => setShowMap((v) => !v)}
      >
        {showMap ? "Hide map" : "Pick on map"}
      </button>
      {showMap && (
        <>
          <p className={styles.mapHint}>
            Click or drag the marker to set the location.
          </p>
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
  cancelPath = "/review",
  errors = {},
  logo = null,
  photos = [],
  submission,
}: {
  cancelPath?: string;
  errors?: Partial<Record<string, string>>;
  logo?: SubmissionLogo | null;
  photos?: SubmissionPhoto[];
  submission: SubmissionRecord;
}) {
  const localizedPath = useLocalizedPath();
  const [slug, setSlug] = useState(submission.slug ?? "");
  const [selectedCity, setSelectedCity] = useState(submission.city ?? "Lisbon");

  return (
    <div className={styles.page}>
      <SiteHeader mode="profile" />
      <main className={styles.main}>
        <header className={styles.header}>
          <p className={styles.eyebrow}>Curator</p>
          <h1>{submission.name || "Untitled submission"}</h1>
        </header>

        <Form
          method="post"
          encType="multipart/form-data"
          className={styles.form}
        >
          {errors.form && <p className={styles.formError}>{errors.form}</p>}

          {/* Curator fields */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Publication settings</h2>
            <div className={styles.fields}>
              <Field
                label="URL slug"
                hint="Used in the public URL: /organizations/{slug}"
                error={errors.slug}
              >
                <input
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
                {slug && (
                  <span className={styles.slugPreview}>
                    /organizations/{slug}
                  </span>
                )}
              </Field>
              <Field
                label="Acronym"
                hint="Optional short name (e.g. CAIS, LxFactory)"
                error={errors.acronym}
              >
                <input
                  type="text"
                  name="acronym"
                  defaultValue={submission.acronym ?? ""}
                  placeholder="Optional"
                />
              </Field>
            </div>
          </section>

          {/* Basic info */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>About the group</h2>
            <div className={styles.fields}>
              <Field label="Name" error={errors.name}>
                <input type="text" name="name" defaultValue={submission.name} />
              </Field>
              <Field label="Description" error={errors.description}>
                <textarea
                  name="description"
                  rows={5}
                  defaultValue={submission.description}
                />
              </Field>
              <Field label="Categories" error={errors.category}>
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
            <h2 className={styles.sectionTitle}>Location</h2>
            <div className={styles.fields}>
              <Field label="City">
                <select
                  name="city"
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                >
                  {cities.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Neighborhood" error={errors.neighborhood}>
                <NeighborhoodCombobox
                  city={selectedCity}
                  initialValue={submission.neighborhood}
                />
              </Field>
              <AddressAutocomplete
                initialAddress={submission.address}
                initialLat={submission.latitude}
                initialLng={submission.longitude}
                latError={errors.latitude}
              />
              <Field
                label="Location visibility"
                error={errors.locationVisibility}
              >
                <div className={styles.radioGroup}>
                  {(["exact", "approximate", "neighborhood_only"] as const).map(
                    (v) => (
                      <label key={v}>
                        <input
                          type="radio"
                          name="locationVisibility"
                          value={v}
                          defaultChecked={submission.locationVisibility === v}
                        />
                        {v.replaceAll("_", " ")}
                      </label>
                    ),
                  )}
                </div>
              </Field>
            </div>
          </section>

          {/* Contact & context */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Contact &amp; context</h2>
            <div className={styles.fields}>
              <Field label="Contact email" error={errors.contactEmail}>
                <input
                  type="email"
                  name="contactEmail"
                  defaultValue={submission.contactEmail}
                />
              </Field>
              <Field label="Website" error={errors.websiteUrl}>
                <input
                  type="url"
                  name="websiteUrl"
                  defaultValue={submission.websiteUrl}
                  placeholder="https://"
                />
              </Field>
              <Field
                label="Submitter relationship"
                error={errors.submitterRelationship}
              >
                <input
                  type="text"
                  name="submitterRelationship"
                  defaultValue={submission.submitterRelationship}
                />
              </Field>
              <Field label="Source URL" error={errors.sourceUrl}>
                <input
                  type="url"
                  name="sourceUrl"
                  defaultValue={submission.sourceUrl ?? ""}
                  placeholder="https://"
                />
              </Field>
              <Field label="Supporting note" error={errors.evidence}>
                <textarea
                  name="supportingNote"
                  rows={4}
                  defaultValue={submission.supportingNote ?? ""}
                />
              </Field>
            </div>
          </section>

          {/* Public position */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Public position</h2>
            <div className={styles.fields}>
              <Field
                label="Status"
                hint="Set to 'has stated public position' only when there is explicit public evidence or organization-provided text."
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
              <Field label="Stated public position">
                <textarea
                  name="publicPositionText"
                  rows={4}
                  defaultValue={submission.publicPositionText ?? ""}
                  placeholder="e.g. The organization advocates for tenant rights and housing justice in Lisbon."
                />
              </Field>
            </div>
          </section>

          {/* Logo */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Logo</h2>
            <p className={styles.hint}>
              Optional. Add one JPEG, PNG, or WebP image up to 2 MB.
            </p>
            {logo?.signedUrl && (
              <div className={styles.logoPreview}>
                <img src={logo.signedUrl} alt={`${submission.name} logo`} />
                <label>
                  <input type="checkbox" name="removeLogo" value="1" />
                  Remove
                </label>
              </div>
            )}
            <label className={styles.upload}>
              {logo ? "Replace logo" : "Choose logo"}
              <input
                type="file"
                name="logo"
                accept="image/jpeg,image/png,image/webp"
              />
            </label>
          </section>

          {/* Photos */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>Photos</h2>
            {photos.length > 0 && (
              <div className={styles.photoList}>
                {photos.map((photo) => (
                  <div key={photo.id} className={styles.photoItem}>
                    {photo.signedUrl && (
                      <img src={photo.signedUrl} alt={photo.originalName} />
                    )}
                    <label>
                      <input
                        type="checkbox"
                        name="removePhoto"
                        value={photo.id}
                      />
                      Remove
                    </label>
                  </div>
                ))}
              </div>
            )}
            <label className={styles.upload}>
              Add photos
              <input
                type="file"
                name="photos"
                accept="image/jpeg,image/png,image/webp"
                multiple
              />
            </label>
          </section>

          <div className={styles.actions}>
            <button type="submit" className={styles.saveBtn}>
              Save changes
            </button>
            <Link to={localizedPath(cancelPath)} className={styles.cancelLink}>
              {cancelPath === "/review" ? "Back to review" : "Back to profile"}
            </Link>
          </div>
        </Form>
      </main>
    </div>
  );
}
