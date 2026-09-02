import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { Button } from "~/components/ui/button";
import { CategoryMark } from "~/components/ui/category-mark";
import { useLocalizedPath } from "~/lib/i18n-react";
import { getCategory } from "~/lib/organizations/fixtures";

import * as rowStyles from "./result-row.css";
import * as styles from "./umbrella-result-row.css";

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
      className={`${styles.umbrellaRow} ${isSelected ? rowStyles.rowSelected : ""}`}
      key={`umbrella-${item.umbrella.id}`}
    >
      {item.umbrella.logoUrl ? (
        <span className={rowStyles.rowLogo}>
          <img src={item.umbrella.logoUrl} alt={`${item.umbrella.name} logo`} />
        </span>
      ) : (
        <span
          className={rowStyles.rowFallback}
          data-testid="organization-category-fallback"
          aria-hidden="true"
          style={{ background: color.tone }}
        >
          <CategoryMark category={item.umbrella.primaryCategory} />
        </span>
      )}
      <div className={rowStyles.copy}>
        <div className={rowStyles.heading}>
          <h2>{item.umbrella.name}</h2>
        </div>
        <p className={rowStyles.categoryLine}>
          <span className={rowStyles.neighborhood}>
            {t(item.matchingCount === 1 ? "{{count}} local space" : "{{count}} local spaces", {
              count: item.matchingCount,
            })}
          </span>
          <span className={rowStyles.category} style={{ color: color.text }}>
            {item.matchedAreas.join(" / ")}
          </span>
        </p>
        <p className={styles.umbrellaDescription}>{item.umbrella.description}</p>
        <div className={styles.umbrellaChildren}>
          {item.organizations.map((organization) => (
            <Button
              key={organization.slug}
              type="button"
              onClick={() => selection.onSelect(organization.slug)}
            >
              <span>{organization.name}</span>
              <small>
                {[organization.neighborhood, organization.city].filter(Boolean).join(", ")}
              </small>
            </Button>
          ))}
        </div>
        <div className={rowStyles.rowActions}>
          <button
            className={rowStyles.mapActionButton}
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
            className={rowStyles.profileLink}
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
