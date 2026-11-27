import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { CategoryMark } from "~/components/ui/category-mark";
import { useCategories } from "~/lib/categories/use-categories";
import { useLocalizedPath } from "~/lib/i18n-react";
import { getCityLabel } from "~/lib/organizations/location-labels";

import { ConnectionCount } from "./connection-count";
import * as styles from "./organization-card.css";
import { SaveButton } from "./save-button";

import type { DiscoverySelection, DiscoveryViewer } from "./results-panel.types";
import type { TFunction } from "i18next";
import type { DiscoveryResultItem } from "~/lib/discovery/types";
import type { OrganizationSummary } from "~/lib/organizations/types";

type Translation = TFunction<"translation", undefined>;

type OrganizationCardProps = {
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

export function OrganizationCard({
  isInitiativeMode,
  item,
  selection,
  viewer,
}: OrganizationCardProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const organization = item.organization;
  const categories = useCategories();
  const color = categories.get(organization.primaryCategory);
  const isInitiative = organization.organizationType === "initiative";
  const canSave = organization.organizationType !== "umbrella_organization";
  const isSelected =
    (isInitiativeMode || Boolean(organization.location)) &&
    selection.focus.type === "space" &&
    selection.focus.slug === organization.slug;
  // The umbrella's own card can show where its members are.
  const canShowMembers =
    organization.isUmbrella && selection.mappableUmbrellaIds.has(organization.id);
  const showsMembers =
    selection.focus.type === "umbrella" && selection.focus.umbrellaId === organization.id;
  const areaLabel = getOrganizationAreaLabel({ isInitiative, organization, t });
  const typeLabel =
    organization.organizationType === "space"
      ? t("Has a space")
      : organization.organizationType === "initiative"
        ? t("No fixed space")
        : t("Umbrella community");
  const categoryLabel = organization.categories[0]
    ? categories.label(organization.categories[0])
    : "";
  const cardRef = useRef<HTMLElement>(null);

  // Selecting a dot on the map brings its card into view in the list. "nearest"
  // is a no-op when the card is already visible (e.g. it was clicked).
  useEffect(() => {
    if (isSelected) {
      cardRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [isSelected]);

  return (
    <article
      ref={cardRef}
      className={`${styles.card} ${isSelected ? styles.cardSelected : ""}`}
      key={organization.slug}
    >
      {organization.location || isInitiativeMode ? (
        <button
          className={styles.select}
          type="button"
          aria-label={
            isInitiative
              ? t("Preview {{name}}", { name: organization.name })
              : t("Show {{name}} on map", { name: organization.name })
          }
          aria-pressed={
            selection.focus.type === "space" && selection.focus.slug === organization.slug
          }
          onClick={() => selection.onSelect(organization.slug)}
        />
      ) : null}

      {organization.logoUrl ? (
        <span className={styles.thumbLogo}>
          <img src={organization.logoUrl} alt={`${organization.name} logo`} />
        </span>
      ) : (
        <span
          className={styles.thumbFallback}
          data-testid="organization-category-fallback"
          aria-hidden="true"
          style={{ background: color.tone }}
        >
          <CategoryMark category={color} />
        </span>
      )}

      <div className={styles.body}>
        <div className={styles.meta}>
          <span className={styles.typeBadge}>{typeLabel}</span>
          {areaLabel ? (
            <span className={styles.location}>
              <Icon name="map-pin" />
              {areaLabel}
            </span>
          ) : null}
          <ConnectionCount count={organization.connectionCount ?? 0} />
        </div>

        <h2 className={styles.title}>{organization.name}</h2>
        {organization.umbrella ? (
          <p className={styles.umbrella}>
            <Link
              className={styles.umbrellaLink}
              prefetch="intent"
              to={localizedPath(`/organizations/${organization.umbrella.slug}`)}
            >
              {t("Part of {{name}}", { name: organization.umbrella.name })}
            </Link>
          </p>
        ) : null}

        <div className={styles.footer}>
          {categoryLabel ? <span className={styles.tag}>{categoryLabel}</span> : null}
          {canShowMembers ? (
            <button
              className={styles.membersButton}
              type="button"
              aria-pressed={showsMembers}
              onClick={() =>
                selection.onFocus(
                  showsMembers
                    ? { type: "none" }
                    : {
                        type: "umbrella",
                        umbrellaId: organization.id,
                        umbrellaName: organization.name,
                        childSlugs: [],
                      },
                )
              }
            >
              <Icon name="map-pin" />
              {t("Show on map")}
              <span className={styles.visuallyHidden}> {organization.name}</span>
            </button>
          ) : null}
          <Link
            className={styles.profileLink}
            prefetch="intent"
            to={localizedPath(`/organizations/${organization.slug}`)}
          >
            {t("View community")}
            <span className={styles.visuallyHidden}> {organization.name}</span>
            <Icon name="arrow-right" />
          </Link>
        </div>
      </div>

      {canSave ? (
        <span className={styles.saveSlot}>
          <SaveButton
            slug={organization.slug}
            name={organization.name}
            isSaved={viewer.savedSlugs.includes(organization.slug)}
            isAuthenticated={viewer.isAuthenticated}
          />
        </span>
      ) : null}
    </article>
  );
}
