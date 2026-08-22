import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { CategoryMark } from "~/components/ui/category-mark";
import { useLocalizedPath } from "~/lib/i18n-react";
import { getCategory } from "~/lib/organizations/fixtures";

import * as styles from "./organization-profile.css";

import type { UmbrellaSpacesPanelProps } from "./organization-profile.types";

export function UmbrellaSpacesPanel({ organization }: UmbrellaSpacesPanelProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();

  return (
    <section className={styles.childSpacesPanel} aria-label={t("Local spaces")}>
      <div>
        <h2>{t("Local spaces")}</h2>
        <p>{t("Open a local profile for address, contact, joining details, and ownership.")}</p>
      </div>
      <div className={styles.childSpacesList}>
        {organization.childSpaces.map((space) => {
          const spaceCategory = getCategory(space.primaryCategory);

          return (
            <Link
              key={space.slug}
              to={localizedPath(`/organizations/${space.slug}`)}
              className={styles.childSpaceLink}
            >
              {space.logoUrl ? (
                <span className={styles.childSpaceLogo}>
                  <img src={space.logoUrl} alt={`${space.name} logo`} />
                </span>
              ) : (
                <span
                  className={styles.childSpaceFallback}
                  style={{ background: spaceCategory.tone }}
                  aria-hidden="true"
                >
                  <CategoryMark category={space.primaryCategory} />
                </span>
              )}
              <span>
                <strong>{space.name}</strong>
                <small>{[space.neighborhood, space.city].filter(Boolean).join(", ")}</small>
              </span>
            </Link>
          );
        })}
      </div>
      {organization.childSpaces.length === 0 ? (
        <p className={styles.body}>{t("No local spaces linked yet.")}</p>
      ) : null}
    </section>
  );
}
