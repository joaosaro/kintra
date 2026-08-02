import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { CategoryMark } from "~/components/ui/category-mark";
import { useLocalizedPath } from "~/lib/i18n-react";
import { getCategory } from "~/lib/organizations/fixtures";

import { CategoryFilterChip } from "./category-filter-chip";
import { LocationFilterChip } from "./location-filter-chip";
import { OrganizationLegalFormFilterChip } from "./organization-legal-form-filter-chip";
import { OrganizationTypeFilterChip } from "./organization-type-filter-chip";
import * as styles from "./results-panel.css";
import { SaveButton } from "./save-button";

import type {
  CategoryKey,
  LocationFilter,
  OrganizationLegalForm,
  OrganizationSummary,
  OrganizationUmbrellaSummary,
  OrganizationType,
} from "~/lib/organizations/types";

type OrganizationResultItem =
  | { type: "organization"; organization: OrganizationSummary }
  | {
      type: "umbrella";
      umbrella: OrganizationUmbrellaSummary;
      organizations: OrganizationSummary[];
    };

function getResultItems(organizations: OrganizationSummary[]): OrganizationResultItem[] {
  const grouped = new Map<string, OrganizationSummary[]>();
  const groupedUmbrellaIds = new Set<string>();
  const groupedSlugs = new Set<string>();
  const resultItems: OrganizationResultItem[] = [];

  for (const organization of organizations) {
    if (!organization.umbrella) {
      continue;
    }

    const siblings = grouped.get(organization.umbrella.id) ?? [];
    siblings.push(organization);
    grouped.set(organization.umbrella.id, siblings);
  }

  for (const siblings of grouped.values()) {
    if (siblings.length < 3) {
      continue;
    }

    siblings.sort((a, b) => {
      const sortDelta = (a.umbrella?.sortOrder ?? 0) - (b.umbrella?.sortOrder ?? 0);

      return sortDelta || a.name.localeCompare(b.name);
    });

    for (const organization of siblings) {
      groupedSlugs.add(organization.slug);
    }
    groupedUmbrellaIds.add(siblings[0].umbrella!.id);

    resultItems.push({
      type: "umbrella",
      umbrella: siblings[0].umbrella!,
      organizations: siblings,
    });
  }

  for (const organization of organizations) {
    if (groupedSlugs.has(organization.slug)) {
      continue;
    }

    if (organization.isUmbrella && groupedUmbrellaIds.has(organization.id)) {
      continue;
    }

    resultItems.push({ type: "organization", organization });
  }

  return resultItems.sort((a, b) => {
    const aName = a.type === "umbrella" ? a.umbrella.name : a.organization.name;
    const bName = b.type === "umbrella" ? b.umbrella.name : b.organization.name;

    return aName.localeCompare(bName);
  });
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
  const isInitiativeMode = organizationType === "initiative";
  const resultItems = getResultItems(organizations);

  return (
    <aside className={styles.panel} aria-label={t("Organization results")}>
      <section className={styles.intro} aria-labelledby="discovery-intro-title">
        <div>
          <h1 id="discovery-intro-title">
            {isInitiativeMode
              ? t("Find initiatives by topic, area, and ways to participate")
              : t("Find local groups and spaces in Lisbon")}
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
        <OrganizationLegalFormFilterChip
          organizationLegalForm={organizationLegalForm}
          onOrganizationLegalFormChange={onOrganizationLegalFormChange}
        />
        <OrganizationTypeFilterChip
          organizationType={organizationType}
          onOrganizationTypeChange={onOrganizationTypeChange}
        />
      </div>
      <p className={styles.trustLine}>
        {isInitiativeMode
          ? t("Reviewed initiatives with public participation paths")
          : t("Reviewed public records in Lisbon")}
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
          resultItems.map((item) => {
            if (item.type === "umbrella") {
              const color = getCategory(item.umbrella.primaryCategory);
              const cities = [
                ...new Set(item.organizations.map((organization) => organization.city)),
              ]
                .filter(Boolean)
                .slice(0, 3);

              return (
                <article className={styles.umbrellaRow} key={`umbrella-${item.umbrella.id}`}>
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
                          item.organizations.length === 1
                            ? "{{count}} local space"
                            : "{{count}} local spaces",
                          { count: item.organizations.length },
                        )}
                      </span>
                      <span className={styles.category} style={{ color: color.text }}>
                        {cities.join(" / ")}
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
                      <span className={styles.mapAction}>
                        <Icon name="map-pin" />
                        {t("Show local spaces")}
                      </span>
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
            const isSelected =
              (isInitiativeMode || Boolean(organization.location)) &&
              selectedSlug === organization.slug;
            const areaLabel = organization.neighborhood
              ? isInitiative
                ? t("{{area}} and wider Lisbon", { area: organization.neighborhood })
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
                    aria-pressed={selectedSlug === organization.slug}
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
