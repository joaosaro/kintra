import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { Button, ButtonLink, IconButton } from "~/components/ui/button";
import { CommunityIllustration } from "~/components/ui/community-illustration";
import { useCategories } from "~/lib/categories/use-categories";
import { useLocalizedPath } from "~/lib/i18n-react";

import * as styles from "./organization-preview.css";

import type { OrganizationSummary } from "~/lib/organizations/types";

export function OrganizationPreview({
  organization,
  onClose,
  variant = "overlay",
  hideSave = false,
}: {
  organization: OrganizationSummary;
  onClose: () => void;
  hideSave?: boolean;
  /** "popup" is the compact card anchored to the map dot. */
  variant?: "overlay" | "popup";
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const categories = useCategories();
  const category = categories.get(organization.primaryCategory);
  const isPopup = variant === "popup";

  return (
    <article className={isPopup ? styles.popupCard : styles.preview}>
      <div className={styles.closeSlot}>
        <IconButton type="button" aria-label={t("Close organization card")} onClick={onClose}>
          ×
        </IconButton>
      </div>
      {organization.logoUrl ? (
        <div className={styles.media}>
          <img src={organization.logoUrl} alt={`${organization.name} logo`} />
        </div>
      ) : (
        <div
          className={styles.mediaFallback}
          data-testid="preview-category-fallback"
          aria-hidden="true"
        >
          <CommunityIllustration colors={category} seed={organization.slug} />
        </div>
      )}
      <div className={styles.copy}>
        <p className={styles.category} style={{ color: category.text }}>
          {organization.categories.map((item) => categories.label(item)).join(" / ")}
        </p>
        <h2>{organization.name}</h2>
        <p className={styles.meta}>
          <Icon name="map-pin" />
          {[organization.neighborhood, organization.city].filter(Boolean).join(", ")}
        </p>
        {isPopup ? null : <p className={styles.description}>{organization.description}</p>}
        {!isPopup && organization.distanceLabel ? (
          <p className={styles.status}>
            {t("{{distance}} from the city center", { distance: organization.distanceLabel })}
          </p>
        ) : null}
        <div className={styles.actions}>
          <ButtonLink
            size="sm"
            variant="primary"
            to={localizedPath(`/organizations/${organization.slug}`)}
          >
            {t("View profile")}
          </ButtonLink>
          {hideSave ? null : (
            <Button size="sm" type="button">
              <Icon name="bookmark" /> {t("Save")}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
