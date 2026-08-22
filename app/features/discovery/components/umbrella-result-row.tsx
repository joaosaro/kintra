import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { CategoryMark } from "~/components/ui/category-mark";
import { useLocalizedPath } from "~/lib/i18n-react";
import { getCategory } from "~/lib/organizations/fixtures";

import * as styles from "./results-panel.css";

import type { DiscoverySelection } from "./results-panel.types";
import type { DiscoveryResultItem } from "~/lib/discovery/types";

type UmbrellaResultRowProps = {
  item: Extract<DiscoveryResultItem, { type: "umbrella_group" }>;
  selection: DiscoverySelection;
};

export function UmbrellaResultRow({ item, selection }: UmbrellaResultRowProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const color = getCategory(item.umbrella.primaryCategory);
  const isSelected =
    selection.focus.type === "umbrella_group" && selection.focus.umbrellaId === item.umbrella.id;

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
            {t(item.matchingCount === 1 ? "{{count}} local space" : "{{count}} local spaces", {
              count: item.matchingCount,
            })}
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
              onClick={() => selection.onSelect(organization.slug)}
            >
              <span>{organization.name}</span>
              <small>
                {[organization.neighborhood, organization.city].filter(Boolean).join(", ")}
              </small>
            </button>
          ))}
        </div>
        <div className={styles.rowActions}>
          <button
            className={styles.mapActionButton}
            type="button"
            onClick={() =>
              selection.onFocus({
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
