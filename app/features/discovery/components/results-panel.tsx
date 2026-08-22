import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { CategoryMark } from "~/components/ui/category-mark";
import { useLocalizedPath } from "~/lib/i18n-react";
import { getCategory } from "~/lib/organizations/fixtures";
import { getCityLabel, getLocationLabel } from "~/lib/organizations/location-labels";

import { CategoryFilterChip } from "./category-filter-chip";
import { LocationFilterChip } from "./location-filter-chip";
import { MoreFiltersChip } from "./more-filters-chip";
import * as styles from "./results-panel.css";
import { SaveButton } from "./save-button";

import type {
  DiscoveryMapFocus,
  DiscoveryOrganizationLegalFormFilter,
  DiscoveryPublicPositionFilter,
  DiscoveryReligiousAffiliationFilter,
  DiscoveryResultItem,
} from "~/lib/discovery/types";
import type {
  CategoryKey,
  LocationFilter,
  OrganizationSummary,
  OrganizationType,
  UmbrellaStructureFilter,
} from "~/lib/organizations/types";

export function ResultsPanel({
  organizations,
  results,
  allOrganizations,
  query,
  category,
  organizationLegalForm,
  organizationType,
  umbrellaStructure,
  publicPositionStatus,
  religiousAffiliationStatus,
  locationFilter,
  onQueryChange,
  onCategoryChange,
  onOrganizationLegalFormChange,
  onOrganizationTypeChange,
  onUmbrellaStructureChange,
  onPublicPositionStatusChange,
  onReligiousAffiliationStatusChange,
  onLocationChange,
  onSelect,
  onFocus,
  focus,
  isAuthenticated,
  savedSlugs,
}: {
  organizations: OrganizationSummary[];
  results: DiscoveryResultItem[];
  allOrganizations: OrganizationSummary[];
  query: string;
  category: CategoryKey | "all";
  organizationLegalForm: DiscoveryOrganizationLegalFormFilter;
  organizationType: OrganizationType | "all";
  umbrellaStructure: UmbrellaStructureFilter;
  publicPositionStatus: DiscoveryPublicPositionFilter;
  religiousAffiliationStatus: DiscoveryReligiousAffiliationFilter;
  locationFilter: LocationFilter;
  onQueryChange: (value: string) => void;
  onCategoryChange: (value: CategoryKey | "all") => void;
  onOrganizationLegalFormChange: (value: DiscoveryOrganizationLegalFormFilter) => void;
  onOrganizationTypeChange: (value: OrganizationType | "all") => void;
  onUmbrellaStructureChange: (value: UmbrellaStructureFilter) => void;
  onPublicPositionStatusChange: (value: DiscoveryPublicPositionFilter) => void;
  onReligiousAffiliationStatusChange: (value: DiscoveryReligiousAffiliationFilter) => void;
  onLocationChange: (value: LocationFilter) => void;
  onSelect: (slug: string) => void;
  onFocus: (focus: DiscoveryMapFocus) => void;
  focus: DiscoveryMapFocus;
  isAuthenticated: boolean;
  savedSlugs: string[];
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const isInitiativeMode = organizationType === "initiative";
  const locationLabel = getLocationLabel(locationFilter, t);
  const spacesHeading =
    locationFilter.type === "neighborhood"
      ? t("Find local groups and spaces near {{location}}", { location: locationLabel })
      : t("Find local groups and spaces in {{location}}", { location: locationLabel });
  const trustLine =
    locationFilter.type === "neighborhood"
      ? t("Reviewed public records near {{location}}", { location: locationLabel })
      : t("Reviewed public records in {{location}}", { location: locationLabel });

  return (
    <aside className={styles.panel} aria-label={t("Organization results")}>
      <section className={styles.intro} aria-labelledby="discovery-intro-title">
        <div>
          <h1 id="discovery-intro-title">
            {isInitiativeMode
              ? t("Find initiatives by topic, area, and ways to participate")
              : spacesHeading}
          </h1>
          <p>
            {isInitiativeMode
              ? t(
                  "Initiatives may work across places, meet in changing venues, or serve a wider area.",
                )
              : t("Reviewed public records for associations, initiatives, and local spaces.")}
          </p>
        </div>
        <Link className={styles.introLink} to={localizedPath("/about")}>
          {t("How it works")}
        </Link>
      </section>
      <section className={styles.contributeCallout} aria-label={t("Help grow the map")}>
        <div className={styles.calloutMap} aria-hidden="true">
          <span className={styles.calloutPinOne} />
          <span className={styles.calloutPinTwo} />
          <span className={styles.calloutPinThree} />
          <span className={styles.calloutRoute} />
        </div>
        <div>
          <strong>{t("Know a missing group?")}</strong>
          <p>{t("Add it in a few minutes. No account required.")}</p>
        </div>
        <Link className={styles.calloutAction} to={localizedPath("/submissions/new")}>
          {t("Add a group")}
        </Link>
      </section>
      <div className={styles.modeSwitch} aria-label={t("Discovery mode")}>
        {(["space", "initiative", "all"] as const).map((mode) => (
          <button
            className={`${styles.modeButton} ${
              organizationType === mode ? styles.modeButtonActive : ""
            }`}
            key={mode}
            onClick={() => onOrganizationTypeChange(mode)}
            type="button"
          >
            {mode === "space" ? t("Spaces") : mode === "initiative" ? t("Initiatives") : t("All")}
          </button>
        ))}
      </div>
      <form className={styles.search} role="search" aria-label={t("Discover organizations")}>
        <input
          type="search"
          aria-label={t("Search organizations")}
          placeholder={
            isInitiativeMode
              ? t("Search by topic, group, activity, or area")
              : t("Search by name, neighborhood, or topic")
          }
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
        <MoreFiltersChip
          organizationLegalForm={organizationLegalForm}
          onOrganizationLegalFormChange={onOrganizationLegalFormChange}
          umbrellaStructure={umbrellaStructure}
          publicPositionStatus={publicPositionStatus}
          religiousAffiliationStatus={religiousAffiliationStatus}
          onUmbrellaStructureChange={onUmbrellaStructureChange}
          onPublicPositionStatusChange={onPublicPositionStatusChange}
          onReligiousAffiliationStatusChange={onReligiousAffiliationStatusChange}
        />
      </div>
      <p className={styles.trustLine}>
        {isInitiativeMode ? t("Reviewed initiatives with public participation paths") : trustLine}
      </p>
      <div className={styles.meta}>
        <strong>
          {t(organizations.length === 1 ? "{{count}} result" : "{{count}} results", {
            count: organizations.length,
          })}
        </strong>
        <span>
          {isInitiativeMode ? t("Use topics, area, or filters") : t("Use map, search, or filters")}
        </span>
      </div>
      <div className={styles.list}>
        {organizations.length === 0 ? (
          <div className={styles.empty}>
            <Icon name="search" />
            <p>
              {isInitiativeMode
                ? t("No initiatives found for this topic or area yet.")
                : t("No organizations found here yet.")}
            </p>
            <Link to={localizedPath("/submissions/new")} className={styles.emptyAction}>
              {t("Add your organization")}
            </Link>
          </div>
        ) : (
          results.map((item) => {
            if (item.type === "umbrella_group") {
              const color = getCategory(item.umbrella.primaryCategory);
              const isSelected =
                focus.type === "umbrella_group" && focus.umbrellaId === item.umbrella.id;

              return (
                <article
                  className={`${styles.umbrellaRow} ${isSelected ? styles.rowSelected : ""}`}
                  key={`umbrella-${item.umbrella.id}`}
                >
                  {item.umbrella.logoUrl ? (
                    <span className={styles.rowLogo}>
                      <img src={item.umbrella.logoUrl} alt={`${item.umbrella.name} logo`} />
                    </span>
                  ) : (
                    <span
                      className={styles.rowFallback}
                      data-testid="organization-category-fallback"
                      aria-hidden="true"
                      style={{ background: color.tone }}
                    >
                      <CategoryMark category={item.umbrella.primaryCategory} />
                    </span>
                  )}
                  <div className={styles.copy}>
                    <div className={styles.heading}>
                      <h2>{item.umbrella.name}</h2>
                    </div>
                    <p className={styles.categoryLine}>
                      <span className={styles.neighborhood}>
                        {t(
                          item.matchingCount === 1
                            ? "{{count}} local space"
                            : "{{count}} local spaces",
                          { count: item.matchingCount },
                        )}
                      </span>
                      <span className={styles.category} style={{ color: color.text }}>
                        {item.matchedAreas.join(" / ")}
                      </span>
                    </p>
                    <p className={styles.umbrellaDescription}>{item.umbrella.description}</p>
                    <div className={styles.umbrellaChildren}>
                      {item.organizations.map((organization) => (
                        <button
                          key={organization.slug}
                          type="button"
                          onClick={() => onSelect(organization.slug)}
                        >
                          <span>{organization.name}</span>
                          <small>
                            {[organization.neighborhood, organization.city]
                              .filter(Boolean)
                              .join(", ")}
                          </small>
                        </button>
                      ))}
                    </div>
                    <div className={styles.rowActions}>
                      <button
                        className={styles.mapActionButton}
                        type="button"
                        onClick={() =>
                          onFocus({
                            type: "umbrella_group",
                            umbrellaId: item.umbrella.id,
                            childSlugs: item.organizations.map((organization) => organization.slug),
                          })
                        }
                      >
                        <Icon name="map-pin" />
                        {t("Show local spaces")}
                      </button>
                      <Link
                        className={styles.profileLink}
                        to={localizedPath(`/organizations/${item.umbrella.slug}`)}
                      >
                        {t("View umbrella")}
                        <Icon name="arrow-right" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            }

            const organization = item.organization;
            const color = getCategory(organization.primaryCategory);
            const isInitiative = organization.organizationType === "initiative";
            const canSave = organization.organizationType !== "umbrella_organization";
            const isSelected =
              (isInitiativeMode || Boolean(organization.location)) &&
              focus.type === "space" &&
              focus.slug === organization.slug;
            const areaLabel = organization.neighborhood
              ? isInitiative
                ? t("{{area}} and wider {{city}}", {
                    area: organization.neighborhood,
                    city: getCityLabel(organization.city, t),
                  })
                : organization.neighborhood
              : organization.city;

            return (
              <article
                className={`${styles.row} ${isSelected ? styles.rowSelected : ""}`}
                key={organization.slug}
              >
                {organization.location || isInitiativeMode ? (
                  <button
                    className={styles.select}
                    type="button"
                    aria-label={
                      isInitiative
                        ? t("Preview {{name}}", { name: organization.name })
                        : t("Show {{name}} on map", {
                            name: organization.name,
                          })
                    }
                    aria-pressed={focus.type === "space" && focus.slug === organization.slug}
                    onClick={() => onSelect(organization.slug)}
                  />
                ) : null}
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
                    {organization.umbrella ? (
                      <p className={styles.umbrellaContext}>
                        {t("Part of {{name}}", { name: organization.umbrella.name })}
                      </p>
                    ) : null}
                  </div>
                  <p className={styles.categoryLine}>
                    {areaLabel ? <span className={styles.neighborhood}>{areaLabel}</span> : null}
                    <span className={styles.category} style={{ color: color.text }}>
                      {organization.categories.join(" / ")}
                    </span>
                  </p>
                  <div className={styles.rowActions}>
                    {isInitiative ? (
                      <span className={styles.mapAction}>
                        <Icon name="users" />
                        {t("How to participate")}
                      </span>
                    ) : organization.location ? (
                      <span className={styles.mapAction}>
                        <Icon name="map-pin" />
                        {t("Show on map")}
                      </span>
                    ) : null}
                    <Link
                      className={styles.profileLink}
                      to={localizedPath(`/organizations/${organization.slug}`)}
                    >
                      {t("View profile")}
                      <Icon name="arrow-right" />
                    </Link>
                  </div>
                </div>
                {canSave ? (
                  <SaveButton
                    slug={organization.slug}
                    name={organization.name}
                    isSaved={savedSlugs.includes(organization.slug)}
                    isAuthenticated={isAuthenticated}
                  />
                ) : null}
              </article>
            );
          })
        )}
      </div>
    </aside>
  );
}
