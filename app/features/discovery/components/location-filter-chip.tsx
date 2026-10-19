import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { useAnchoredPopover } from "~/components/ui/popover/use-anchored-popover";
import { useDismissablePopover } from "~/components/ui/popover/use-dismissable-popover";
import { getLocationLabel, getShortLocationLabel } from "~/lib/organizations/location-labels";

import { FilterChipTrigger } from "./filter-chip-trigger";
import * as styles from "./filter-chip.css";
import { buildMatchingGroups, buildNeighborhoodsByCity } from "./location-filter-options";

import type { LocatedRecord } from "~/lib/discovery/location-filtering";
import type { LocationFilter } from "~/lib/organizations/types";

export function LocationFilterChip({
  locationFilter,
  allOrganizations,
  onLocationChange,
  onShowAll,
  inline = false,
}: {
  /** Null shows every place; only meaningful together with `onShowAll`. */
  locationFilter: LocationFilter | null;
  allOrganizations: LocatedRecord[];
  onLocationChange: (value: LocationFilter) => void;
  /** Adds an "All places" option, for lists that can show every place at once. */
  onShowAll?: () => void;
  inline?: boolean;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      searchInputRef.current?.focus();
    }
  }, [open]);

  const close = useCallback(() => {
    setOpen(false);
    setSearch("");
  }, []);
  useDismissablePopover({ onClose: close, open, refs: [triggerRef, popoverRef] });
  const popoverPosition = useAnchoredPopover({
    // Inline (hero search bar): open against the whole search bar, not the chip.
    anchorSelector: inline ? "form" : undefined,
    open,
    popoverRef,
    triggerRef,
  });

  const neighborhoodsByCity = buildNeighborhoodsByCity(allOrganizations);
  const searchLower = search.toLowerCase();
  const matchingGroups = buildMatchingGroups({ neighborhoodsByCity, searchLower, t });

  const label = locationFilter ? getLocationLabel(locationFilter, t) : t("All places");

  function handleChipClick() {
    if (locationFilter?.type === "neighborhood") {
      onLocationChange({ type: "city", city: locationFilter.city });

      return;
    }

    setOpen((value) => !value);
  }

  function getChipSuffix() {
    if (locationFilter?.type === "neighborhood") {
      return "×";
    }

    return "▾";
  }

  return (
    <div className={styles.filterChipWrap}>
      <FilterChipTrigger
        ref={triggerRef}
        active={locationFilter?.type === "neighborhood"}
        icon={inline ? <Icon name="map-pin" /> : undefined}
        inline={inline}
        onClick={handleChipClick}
        prominent
        suffix={getChipSuffix()}
        title={label}
      >
        {inline ? getShortLocationLabel(label) : label}
      </FilterChipTrigger>
      {open ? (
        <>
          <button
            aria-label={t("Close")}
            className={styles.popoverBackdrop}
            onClick={close}
            type="button"
          />
          <div
            className={styles.popover}
            ref={popoverRef}
            role="listbox"
            style={popoverPosition ?? undefined}
          >
            <input
              ref={searchInputRef}
              type="search"
              className={styles.popoverSearch}
              placeholder={t("Search regions, cities, or neighborhoods...")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <div className={styles.popoverList}>
              {onShowAll && !searchLower ? (
                <button
                  type="button"
                  className={`${styles.popoverOption} ${styles.popoverOptionRegion}`}
                  onClick={() => {
                    onShowAll();
                    close();
                  }}
                >
                  {t("All places")}
                </button>
              ) : null}
              {matchingGroups.map(({ region, cities: regionCities }) => (
                <div key={region.key}>
                  <button
                    type="button"
                    className={`${styles.popoverOption} ${styles.popoverOptionRegion}`}
                    onClick={() => {
                      onLocationChange({ type: "region", region: region.key });
                      close();
                    }}
                  >
                    {t(region.label)}
                  </button>
                  {regionCities.map(({ city, neighborhoods }) => (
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
              ))}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
