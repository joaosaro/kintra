import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { cities } from "~/lib/organizations/cities";

import * as styles from "./results-panel.css";

import type { LocationFilter, OrganizationSummary } from "~/lib/organizations/types";

export function LocationFilterChip({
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
    if (open) {
      searchInputRef.current?.focus();
    }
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
      {open ? (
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
      ) : null}
    </div>
  );
}
