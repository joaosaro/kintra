import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { CategoryMark } from "~/components/ui/category-mark";
import { LanguageBadge } from "~/components/ui/language-badge";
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
  OrganizationType,
} from "~/lib/organizations/types";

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
                {organization.location ? (
                  <button
                    className={styles.select}
                    type="button"
                    aria-label={t("Show {{name}} on map", {
                      name: organization.name,
                    })}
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
                    <h2>
                      {organization.name} <LanguageBadge locale={organization.nameFallbackLocale} />
                    </h2>
                    <span>{organization.neighborhood}</span>
                  </div>
                  <p className={styles.category} style={{ color: color.text }}>
                    {organization.categories.join(" / ")}
                  </p>
                  <p>
                    {organization.shortDescription}{" "}
                    <LanguageBadge locale={organization.shortDescriptionFallbackLocale} />
                  </p>
                  <div className={styles.rowActions}>
                    {organization.location ? (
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
