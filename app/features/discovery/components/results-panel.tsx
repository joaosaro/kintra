import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useFetcher, useLocation } from "react-router";

import { Icon } from "~/components/icons";
import { CategoryMark } from "~/components/ui/category-mark";
import { useLocalizedPath } from "~/lib/i18n-react";
import { cities } from "~/lib/organizations/cities";
import { categories, getCategory } from "~/lib/organizations/fixtures";

import * as styles from "./results-panel.css";

import type {
  CategoryKey,
  LocationFilter,
  OrganizationLegalForm,
  OrganizationSummary,
  OrganizationType,
} from "~/lib/organizations/types";

function LocationFilterChip({
  locationFilter,
  allOrganizations,
  onLocationChange,
}: {
  locationFilter: LocationFilter;
  allOrganizations: OrganizationSummary[];
  onLocationChange: (value: LocationFilter) => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) searchInputRef.current?.focus();
  }, [open]);

  const close = () => {
    setOpen(false);
    setSearch("");
  };

  const neighborhoodsByCity = cities.reduce<Record<string, string[]>>((acc, city) => {
    if (city.neighborhoods.length > 0) {
      acc[city.key] = [...city.neighborhoods];
    } else {
      acc[city.key] = [
        ...new Set(
          allOrganizations
            .filter((o) => o.city === city.key && o.neighborhood)
            .map((o) => o.neighborhood),
        ),
      ].sort();
    }
    return acc;
  }, {});

  const searchLower = search.toLowerCase();
  const matchingCities = cities.filter((c) => t(c.label).toLowerCase().includes(searchLower));
  const matchingGroups = cities
    .map((c) => ({
      city: c,
      neighborhoods: (neighborhoodsByCity[c.key] ?? []).filter((n) =>
        n.toLowerCase().includes(searchLower),
      ),
    }))
    .filter(
      (g) => g.neighborhoods.length > 0 || matchingCities.some((mc) => mc.key === g.city.key),
    );

  const cityObj = cities.find((c) => c.key === locationFilter.city);
  const label =
    locationFilter.type === "neighborhood"
      ? locationFilter.neighborhood
      : cityObj
        ? t(cityObj.label)
        : locationFilter.city;

  const isNeighborhood = locationFilter.type === "neighborhood";

  return (
    <div className={styles.filterChipWrap}>
      <button
        type="button"
        className={`${styles.filterChip} ${isNeighborhood ? styles.filterChipActive : ""}`}
        onClick={() =>
          isNeighborhood
            ? onLocationChange({ type: "city", city: locationFilter.city })
            : setOpen((v) => !v)
        }
      >
        {label}
        {isNeighborhood ? " ×" : " ▾"}
      </button>
      {open && (
        <>
          <button
            aria-label={t("Close")}
            className={styles.popoverBackdrop}
            onClick={close}
            type="button"
          />
          <div className={styles.popover} role="listbox">
            <input
              ref={searchInputRef}
              type="search"
              className={styles.popoverSearch}
              placeholder={t("Search cities or neighborhoods...")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className={styles.popoverList}>
              {matchingGroups.map(({ city, neighborhoods }) => (
                <div key={city.key}>
                  <button
                    type="button"
                    className={`${styles.popoverOption} ${styles.popoverOptionCity}`}
                    onClick={() => {
                      onLocationChange({ type: "city", city: city.key });
                      close();
                    }}
                  >
                    {t(city.label)}
                  </button>
                  {neighborhoods.map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`${styles.popoverOption} ${styles.popoverOptionNeighborhood}`}
                      onClick={() => {
                        onLocationChange({
                          type: "neighborhood",
                          city: city.key,
                          neighborhood: n,
                        });
                        close();
                      }}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function CategoryFilterChip({
  category,
  onCategoryChange,
}: {
  category: CategoryKey | "all";
  onCategoryChange: (value: CategoryKey | "all") => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const selectedCat = category !== "all" ? categories.find((c) => c.key === category) : null;
  const filtered = categories.filter((c) =>
    t(c.label).toLowerCase().includes(search.toLowerCase()),
  );

  const close = () => {
    setOpen(false);
    setSearch("");
  };

  useEffect(() => {
    if (open) searchInputRef.current?.focus();
  }, [open]);

  return (
    <div className={styles.filterChipWrap}>
      {selectedCat ? (
        <button
          type="button"
          className={`${styles.filterChip} ${styles.filterChipActive}`}
          style={{
            background: selectedCat.tone,
            color: selectedCat.text,
            borderColor: selectedCat.tone,
          }}
          onClick={() => onCategoryChange("all")}
        >
          {t(selectedCat.label)} ×
        </button>
      ) : (
        <button type="button" className={styles.filterChip} onClick={() => setOpen((v) => !v)}>
          {t("Category")} ▾
        </button>
      )}
      {open && (
        <>
          <button
            aria-label={t("Close")}
            className={styles.popoverBackdrop}
            onClick={close}
            type="button"
          />
          <div className={styles.popover} role="listbox">
            <input
              ref={searchInputRef}
              type="search"
              className={styles.popoverSearch}
              placeholder={t("Search categories...")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className={styles.popoverList}>
              {filtered.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={styles.popoverOption}
                  onClick={() => {
                    onCategoryChange(item.key);
                    close();
                  }}
                >
                  {t(item.label)}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function OrganizationTypeFilterChip({
  organizationType,
  onOrganizationTypeChange,
}: {
  organizationType: OrganizationType | "all";
  onOrganizationTypeChange: (value: OrganizationType | "all") => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const label =
    organizationType === "all"
      ? t("All types")
      : organizationType === "space"
        ? t("Space")
        : t("Initiative");

  return (
    <div className={styles.filterChipWrap}>
      <button
        type="button"
        className={styles.filterChip}
        onClick={() => setOpen((value) => !value)}
      >
        {label} ▾
      </button>
      {open && (
        <>
          <button
            aria-label={t("Close")}
            className={styles.popoverBackdrop}
            onClick={() => setOpen(false)}
            type="button"
          />
          <div className={styles.popover} role="listbox">
            <div className={styles.popoverList}>
              {(["space", "initiative", "all"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  className={styles.popoverOption}
                  onClick={() => {
                    onOrganizationTypeChange(value);
                    setOpen(false);
                  }}
                >
                  {value === "all"
                    ? t("All types")
                    : value === "space"
                      ? t("Space")
                      : t("Initiative")}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function OrganizationLegalFormFilterChip({
  organizationLegalForm,
  onOrganizationLegalFormChange,
}: {
  organizationLegalForm: OrganizationLegalForm | "all";
  onOrganizationLegalFormChange: (value: OrganizationLegalForm | "all") => void;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const label =
    organizationLegalForm === "all"
      ? t("All legal forms")
      : organizationLegalForm === "association"
        ? t("Association")
        : organizationLegalForm === "cooperative"
          ? t("Cooperative")
          : t("Informal");

  return (
    <div className={styles.filterChipWrap}>
      <button
        type="button"
        className={styles.filterChip}
        onClick={() => setOpen((value) => !value)}
      >
        {label} ▾
      </button>
      {open && (
        <>
          <button
            aria-label={t("Close")}
            className={styles.popoverBackdrop}
            onClick={() => setOpen(false)}
            type="button"
          />
          <div className={styles.popover} role="listbox">
            <div className={styles.popoverList}>
              {(["all", "association", "cooperative", "informal"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  className={styles.popoverOption}
                  onClick={() => {
                    onOrganizationLegalFormChange(value);
                    setOpen(false);
                  }}
                >
                  {value === "all"
                    ? t("All legal forms")
                    : value === "association"
                      ? t("Association")
                      : value === "cooperative"
                        ? t("Cooperative")
                        : t("Informal")}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function SaveButton({
  slug,
  name,
  isSaved,
  isAuthenticated,
}: {
  slug: string;
  name: string;
  isSaved: boolean;
  isAuthenticated: boolean;
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const location = useLocation();
  const saveFetcher = useFetcher<{ isSaved: boolean }>();
  const optimisticSaved = saveFetcher.data?.isSaved ?? isSaved;

  if (!isAuthenticated) {
    return (
      <a
        href={`${localizedPath("/login")}?next=${encodeURIComponent(location.pathname)}`}
        className={styles.save}
        aria-label={`${t("Save")} ${name}`}
      >
        <Icon name="bookmark" />
      </a>
    );
  }

  return (
    <saveFetcher.Form
      method="post"
      action={localizedPath(`/organizations/${slug}`)}
      style={{ display: "contents" }}
    >
      <input type="hidden" name="intent" value={optimisticSaved ? "unsave" : "save"} />
      <button
        type="submit"
        className={`${styles.save} ${optimisticSaved ? styles.saveActive : ""}`}
        aria-label={`${t("Save")} ${name}`}
      >
        <Icon name="bookmark" />
      </button>
    </saveFetcher.Form>
  );
}

export function ResultsPanel({
  organizations,
  allOrganizations,
  query,
  category,
  organizationLegalForm,
  organizationType,
  locationFilter,
  onQueryChange,
  onCategoryChange,
  onOrganizationLegalFormChange,
  onOrganizationTypeChange,
  onLocationChange,
  onSelect,
  selectedSlug,
  isAuthenticated,
  savedSlugs,
}: {
  organizations: OrganizationSummary[];
  allOrganizations: OrganizationSummary[];
  query: string;
  category: CategoryKey | "all";
  organizationLegalForm: OrganizationLegalForm | "all";
  organizationType: OrganizationType | "all";
  locationFilter: LocationFilter;
  onQueryChange: (value: string) => void;
  onCategoryChange: (value: CategoryKey | "all") => void;
  onOrganizationLegalFormChange: (value: OrganizationLegalForm | "all") => void;
  onOrganizationTypeChange: (value: OrganizationType | "all") => void;
  onLocationChange: (value: LocationFilter) => void;
  onSelect: (slug: string) => void;
  selectedSlug: string | null;
  isAuthenticated: boolean;
  savedSlugs: string[];
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  return (
    <aside className={styles.panel} aria-label={t("Organization results")}>
      <form className={styles.search} role="search" aria-label={t("Discover organizations")}>
        <input
          type="search"
          aria-label={t("Search organizations")}
          placeholder={t("Search places, initiatives...")}
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
      </form>
      <div className={styles.filters}>
        <LocationFilterChip
          locationFilter={locationFilter}
          allOrganizations={allOrganizations}
          onLocationChange={onLocationChange}
        />
        <CategoryFilterChip category={category} onCategoryChange={onCategoryChange} />
        <OrganizationLegalFormFilterChip
          organizationLegalForm={organizationLegalForm}
          onOrganizationLegalFormChange={onOrganizationLegalFormChange}
        />
        <OrganizationTypeFilterChip
          organizationType={organizationType}
          onOrganizationTypeChange={onOrganizationTypeChange}
        />
      </div>
      <div className={styles.meta}>
        <strong>
          {t(organizations.length === 1 ? "{{count}} result" : "{{count}} results", {
            count: organizations.length,
          })}
        </strong>
      </div>
      <div className={styles.list}>
        {organizations.length === 0 ? (
          <div className={styles.empty}>
            <Icon name="search" />
            <p>{t("No organizations found here yet.")}</p>
            {isAuthenticated ? (
              <Link to={localizedPath("/submissions/new")} className={styles.emptyAction}>
                {t("Add your organization")}
              </Link>
            ) : (
              <Link to={localizedPath("/login")} className={styles.emptyAction}>
                {t("Sign in to add yours")}
              </Link>
            )}
          </div>
        ) : (
          organizations.map((organization) => {
            const color = getCategory(organization.primaryCategory);
            const isSelected = Boolean(organization.location) && selectedSlug === organization.slug;
            return (
              <article
                className={`${styles.row} ${isSelected ? styles.rowSelected : ""}`}
                key={organization.slug}
              >
                {organization.location && (
                  <button
                    className={styles.select}
                    type="button"
                    aria-label={t("Show {{name}} on map", {
                      name: organization.name,
                    })}
                    aria-pressed={selectedSlug === organization.slug}
                    onClick={() => onSelect(organization.slug)}
                  />
                )}
                {organization.logoUrl ? (
                  <span className={styles.rowLogo}>
                    <img src={organization.logoUrl} alt={`${organization.name} logo`} />
                  </span>
                ) : (
                  <span
                    className={styles.rowFallback}
                    data-testid="organization-category-fallback"
                    aria-hidden="true"
                    style={{ background: color.tone }}
                  >
                    <CategoryMark category={organization.primaryCategory} />
                  </span>
                )}
                <div className={styles.copy}>
                  <div className={styles.heading}>
                    <h2>{organization.name}</h2>
                    <span>{organization.neighborhood}</span>
                  </div>
                  <p className={styles.category} style={{ color: color.text }}>
                    {organization.categories.join(" / ")}
                  </p>
                  <p>{organization.shortDescription}</p>
                  <div className={styles.rowActions}>
                    {organization.location && (
                      <span className={styles.mapAction}>
                        <Icon name="map-pin" />
                        {t("Show on map")}
                      </span>
                    )}
                    <Link
                      className={styles.profileLink}
                      to={localizedPath(`/organizations/${organization.slug}`)}
                    >
                      {t("View profile")}
                      <Icon name="arrow-right" />
                    </Link>
                  </div>
                </div>
                <SaveButton
                  slug={organization.slug}
                  name={organization.name}
                  isSaved={savedSlugs.includes(organization.slug)}
                  isAuthenticated={isAuthenticated}
                />
              </article>
            );
          })
        )}
      </div>
    </aside>
  );
}
