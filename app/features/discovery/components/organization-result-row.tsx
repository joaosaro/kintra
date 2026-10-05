import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { CategoryMark } from "~/components/ui/category-mark";
import { useLocalizedPath } from "~/lib/i18n-react";
import { getCategory } from "~/lib/organizations/fixtures";
import { getCityLabel } from "~/lib/organizations/location-labels";

import * as styles from "./organization-result-row.css";
import * as rowStyles from "./result-row.css";
import { SaveButton } from "./save-button";

import type { DiscoverySelection, DiscoveryViewer } from "./results-panel.types";
import type { TFunction } from "i18next";
import type { DiscoveryResultItem } from "~/lib/discovery/types";
import type { OrganizationSummary } from "~/lib/organizations/types";

type Translation = TFunction<"translation", undefined>;

type OrganizationResultRowProps = {
  isInitiativeMode: boolean;
  item: Extract<DiscoveryResultItem, { type: "space" }>;
  selection: DiscoverySelection;
  viewer: DiscoveryViewer;
};

function getOrganizationAreaLabel({
  isInitiative,
  organization,
  t,
}: {
  isInitiative: boolean;
  organization: OrganizationSummary;
  t: Translation;
}) {
  if (!organization.neighborhood) {
    return organization.city;
  }

  if (!isInitiative) {
    return organization.neighborhood;
  }

  return String(
    t("{{area}} and wider {{city}}", {
      area: organization.neighborhood,
      city: getCityLabel(organization.city, t),
    }),
  );
}

export function OrganizationResultRow({
  isInitiativeMode,
  item,
  selection,
  viewer,
}: OrganizationResultRowProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const organization = item.organization;
  const color = getCategory(organization.primaryCategory);
  const isInitiative = organization.organizationType === "initiative";
  const canSave = organization.organizationType !== "umbrella_organization";
  const isSelected =
    (isInitiativeMode || Boolean(organization.location)) &&
    selection.focus.type === "space" &&
    selection.focus.slug === organization.slug;
  const areaLabel = getOrganizationAreaLabel({ isInitiative, organization, t });
  const typeLabel =
    organization.organizationType === "space"
      ? t("Community space")
      : organization.organizationType === "initiative"
        ? t("Initiative")
        : t("Umbrella community");

  return (
    <article
      className={`${rowStyles.row} ${isSelected ? rowStyles.rowSelected : ""}`}
      key={organization.slug}
    >
      {organization.location || isInitiativeMode ? (
        <button
          className={rowStyles.select}
          type="button"
          aria-label={
            isInitiative
              ? t("Preview {{name}}", { name: organization.name })
              : t("Show {{name}} on map", {
                  name: organization.name,
                })
          }
          aria-pressed={
            selection.focus.type === "space" && selection.focus.slug === organization.slug
          }
          onClick={() => selection.onSelect(organization.slug)}
        />
      ) : null}
      {organization.logoUrl ? (
        <span className={rowStyles.rowLogo}>
          <img src={organization.logoUrl} alt={`${organization.name} logo`} />
        </span>
      ) : (
        <span
          className={rowStyles.rowFallback}
          data-testid="organization-category-fallback"
          aria-hidden="true"
          style={{ background: color.tone }}
        >
          <CategoryMark category={organization.primaryCategory} />
        </span>
      )}
      <div className={rowStyles.copy}>
        <div className={rowStyles.badges}>
          <span className={rowStyles.typeBadge}>{typeLabel}</span>
          {areaLabel ? (
            <span className={rowStyles.locationLine}>
              <Icon name="map-pin" />
              {areaLabel}
            </span>
          ) : null}
        </div>
        <div className={rowStyles.heading}>
          <h2>{organization.name}</h2>
          {organization.umbrella ? (
            <p className={styles.umbrellaContext}>
              {t("Part of {{name}}", { name: organization.umbrella.name })}
            </p>
          ) : null}
        </div>
        {organization.description && organization.description !== "-" ? (
          <p className={rowStyles.description}>{organization.description}</p>
        ) : null}
        <p className={rowStyles.categoryLine}>
          <span className={rowStyles.category} style={{ color: color.text }}>
            {organization.categories.join(" / ")}
          </span>
        </p>
        <div className={rowStyles.rowActions}>
          {isInitiative ? (
            <span className={rowStyles.mapAction}>
              <Icon name="world" />
              {t("See area")}
            </span>
          ) : organization.location ? (
            <span className={rowStyles.mapAction}>
              <Icon name="map-pin" />
              {t("Locate")}
            </span>
          ) : null}
          <Link
            className={rowStyles.profileLink}
            to={localizedPath(`/organizations/${organization.slug}`)}
          >
            {t("View community")}
            <Icon name="arrow-right" />
          </Link>
        </div>
      </div>
      {canSave ? (
        <SaveButton
          slug={organization.slug}
          name={organization.name}
          isSaved={viewer.savedSlugs.includes(organization.slug)}
          isAuthenticated={viewer.isAuthenticated}
        />
      ) : null}
    </article>
  );
}
