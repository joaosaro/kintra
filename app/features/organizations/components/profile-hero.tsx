import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { CategoryMark } from "~/components/ui/category-mark";
import { CommunityIllustration } from "~/components/ui/community-illustration";
import { useLocalizedPath } from "~/lib/i18n-react";
import { getCategory, getCategoryLabel } from "~/lib/organizations/fixtures";

import * as styles from "./organization-profile.css";
import { UmbrellaSpacesPanel } from "./umbrella-spaces-panel";

import type { ProfileHeroProps } from "./organization-profile.types";

export function ProfileHero({ areaLabel, isUmbrella, organization }: ProfileHeroProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const category = getCategory(organization.primaryCategory);
  const isInitiative = organization.organizationType === "initiative";
  // The second photo is shown at the end of the profile, in OrganizationProfile.
  const [heroImage] = organization.heroImageUrls;

  return (
    <section className={styles.hero}>
      <div className={styles.identity}>
        {organization.logoUrl ? (
          <img
            className={styles.logo}
            src={organization.logoUrl}
            alt={`${organization.name} logo`}
          />
        ) : (
          <div
            className={styles.logoFallback}
            aria-hidden="true"
            style={{ background: category.tone }}
          >
            <CategoryMark category={organization.primaryCategory} />
          </div>
        )}
        <div>
          <h1 className={styles.title}>{organization.name}</h1>
          <p className={styles.meta}>
            <Icon name={isInitiative ? "world" : "map-pin"} />
            {areaLabel}
            {organization.distanceLabel ? (
              <>
                {" "}
                /{" "}
                {t("{{distance}} from you", {
                  distance: organization.distanceLabel,
                })}
              </>
            ) : null}
          </p>
          {organization.umbrella ? (
            <p className={styles.umbrellaLine}>
              <Icon name="users" />
              <Link to={localizedPath(`/organizations/${organization.umbrella.slug}`)}>
                {t("Part of {{name}}", { name: organization.umbrella.name })}
              </Link>
            </p>
          ) : null}
        </div>
      </div>
      <div className={styles.categoryList}>
        {organization.categories.map((item) => (
          <span key={item}>{t(getCategoryLabel(item))}</span>
        ))}
      </div>
      {isUmbrella ? <UmbrellaSpacesPanel organization={organization} /> : null}
      {heroImage ? (
        <img className={styles.heroImage} src={heroImage} alt={organization.name} />
      ) : (
        <div className={styles.heroFallback} aria-hidden="true">
          <CommunityIllustration category={organization.primaryCategory} seed={organization.slug} />
        </div>
      )}
    </section>
  );
}
