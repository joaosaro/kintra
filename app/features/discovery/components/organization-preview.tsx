import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { CategoryMark } from "~/components/ui/category-mark";
import { LanguageBadge } from "~/components/ui/language-badge";
import { useLocalizedPath } from "~/lib/i18n-react";
import { getCategory } from "~/lib/organizations/fixtures";

import * as styles from "./organization-preview.css";

import type { OrganizationSummary } from "~/lib/organizations/types";

export function OrganizationPreview({
  organization,
  onClose,
}: {
  organization: OrganizationSummary;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const category = getCategory(organization.primaryCategory);

  return (
    <article className={styles.preview}>
      <button
        type="button"
        className={styles.close}
        aria-label={t("Close organization card")}
        onClick={onClose}
      >
        ×
      </button>
      {organization.logoUrl ? (
        <div className={styles.media}>
          <img src={organization.logoUrl} alt={`${organization.name} logo`} />
        </div>
      ) : (
        <div
          className={styles.mediaFallback}
          data-testid="preview-category-fallback"
          aria-hidden="true"
          style={{ background: category.tone }}
        >
          <CategoryMark category={organization.primaryCategory} />
        </div>
      )}
      <div className={styles.copy}>
        <p className={styles.category} style={{ color: category.text }}>
          {organization.categories.join(" / ")}
        </p>
        <h2>
          {organization.name} <LanguageBadge locale={organization.nameFallbackLocale} />
        </h2>
        <p className={styles.meta}>
          <Icon name="map-pin" />
          {organization.neighborhood}, {organization.city}
        </p>
        <p>
          {organization.shortDescription}{" "}
          <LanguageBadge locale={organization.shortDescriptionFallbackLocale} />
        </p>
        {organization.distanceLabel ? (
          <p className={styles.status}>
            {t("{{distance}} from the city center", { distance: organization.distanceLabel })}
          </p>
        ) : null}
        <div className={styles.actions}>
          <Link
            className={styles.primary}
            to={localizedPath(`/organizations/${organization.slug}`)}
          >
            {t("View profile")}
          </Link>
          <button type="button">
            <Icon name="bookmark" /> {t("Save")}
          </button>
        </div>
      </div>
    </article>
  );
}
