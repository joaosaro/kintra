import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { ButtonLink } from "~/components/ui/button";
import { CategoryMark } from "~/components/ui/category-mark";
import { ConnectionCount } from "~/features/discovery/components/connection-count";
import { readStoredLocationFilter } from "~/features/discovery/components/discovery-filtering";
import { LocationFilterChip } from "~/features/discovery/components/location-filter-chip";
import * as cardStyles from "~/features/discovery/components/organization-card.css";
import { useCategories } from "~/lib/categories/use-categories";
import { organizationMatchesLocationFilter } from "~/lib/discovery/location-filtering";
import { getUmbrellaMapSearch } from "~/lib/discovery/map-focus";
import { useLocalizedPath } from "~/lib/i18n-react";
import { getPlace, groupByLocation } from "~/lib/organizations/group-by-location";
import {
  getCityLabel,
  getLocationLabel,
  getShortLocationLabel,
} from "~/lib/organizations/location-labels";

import * as styles from "./organization-profile.css";

import type { UmbrellaSpacesPanelProps } from "./organization-profile.types";
import type { LocationFilter, OrganizationSummary } from "~/lib/organizations/types";

function ChildSpaceList({ spaces }: { spaces: OrganizationSummary[] }) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const categories = useCategories();

  return (
    <div className={styles.childSpacesList}>
      {spaces.map((space) => {
        const spaceCategory = categories.get(space.primaryCategory);
        const categoryLabel = space.categories[0] ? categories.label(space.categories[0]) : "";

        return (
          <Link
            key={space.slug}
            to={localizedPath(`/organizations/${space.slug}`)}
            className={`${cardStyles.card} ${styles.childSpaceCard}`}
          >
            {space.logoUrl ? (
              <span className={cardStyles.thumbLogo}>
                <img src={space.logoUrl} alt={`${space.name} logo`} />
              </span>
            ) : (
              <span
                className={cardStyles.thumbFallback}
                style={{ background: spaceCategory.tone }}
                aria-hidden="true"
              >
                <CategoryMark category={spaceCategory} />
              </span>
            )}
            <span className={cardStyles.body}>
              <span className={cardStyles.meta}>
                <span className={cardStyles.typeBadge}>
                  {space.organizationType === "initiative" ? t("No fixed space") : t("Has a space")}
                </span>
                <ConnectionCount count={space.connectionCount ?? 0} />
              </span>
              <strong className={`${cardStyles.title} ${styles.childSpaceName}`}>
                {space.name}
              </strong>
              {categoryLabel ? (
                <span className={cardStyles.footer}>
                  <span className={cardStyles.tag}>{categoryLabel}</span>
                </span>
              ) : null}
            </span>
          </Link>
        );
      })}
    </div>
  );
}

export function UmbrellaSpacesPanel({ organization }: UmbrellaSpacesPanelProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const membersMapSearch = getUmbrellaMapSearch(organization.slug, organization.childSpaces);
  const [locationFilter, setLocationFilter] = useState<LocationFilter | null>(null);
  const places = useMemo(() => organization.childSpaces.map(getPlace), [organization.childSpaces]);
  const cityCount = new Set(places.map((place) => place.city)).size;
  const regions = groupByLocation(
    locationFilter
      ? organization.childSpaces.filter((_, index) =>
          organizationMatchesLocationFilter(places[index], locationFilter),
        )
      : organization.childSpaces,
  );

  // Start on the place picked on the landing page, kept in this browser only.
  useEffect(() => {
    const restoreTimer = window.setTimeout(() => {
      setLocationFilter(readStoredLocationFilter(window.localStorage));
    }, 0);

    return () => window.clearTimeout(restoreTimer);
  }, []);

  return (
    <section className={styles.childSpacesPanel} aria-label={t("Local spaces")}>
      <div>
        <h2>{t("Local spaces")}</h2>
        <p>
          {t("Open a local profile for address, contact, joining details, and who manages it.")}
        </p>
      </div>
      {membersMapSearch ? (
        <div>
          <ButtonLink size="sm" to={`${localizedPath("/")}${membersMapSearch}`}>
            <Icon name="map-pin" />
            {t("Show members on map")}
          </ButtonLink>
        </div>
      ) : null}
      {cityCount > 1 ? (
        <div className={styles.childSpacesFilter}>
          <LocationFilterChip
            locationFilter={locationFilter}
            allOrganizations={places}
            onLocationChange={setLocationFilter}
            onShowAll={() => setLocationFilter(null)}
          />
        </div>
      ) : null}
      {organization.childSpaces.length > 0 && regions.length === 0 ? (
        <p className={styles.body}>
          {t("No local spaces in this place.")}{" "}
          <button
            type="button"
            className={styles.childSpacesShowAll}
            onClick={() => setLocationFilter(null)}
          >
            {t("Show all places")}
          </button>
        </p>
      ) : null}
      {regions.map(({ region, cities }) => (
        <section key={region ?? "other"} className={styles.childSpacesRegion}>
          <h3>
            {region
              ? getShortLocationLabel(getLocationLabel({ type: "region", region }, t))
              : t("Other places")}
          </h3>
          {cities.map(({ city, spaces, neighborhoods }) => (
            <div key={city} className={styles.childSpacesCity}>
              <h4>{getCityLabel(city, t)}</h4>
              {spaces.length > 0 ? <ChildSpaceList spaces={spaces} /> : null}
              {neighborhoods.map((group) => (
                <div key={group.neighborhood} className={styles.childSpacesNeighborhood}>
                  <h5>{group.neighborhood}</h5>
                  <ChildSpaceList spaces={group.spaces} />
                </div>
              ))}
            </div>
          ))}
        </section>
      ))}
      {organization.childSpaces.length === 0 ? (
        <p className={styles.body}>{t("No local spaces linked yet.")}</p>
      ) : null}
    </section>
  );
}
