import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
import { Button, ButtonLink } from "~/components/ui/button";
import { CategoryMark } from "~/components/ui/category-mark";
import { useLocalizedPath } from "~/lib/i18n-react";
import { getCategory } from "~/lib/organizations/fixtures";

import * as styles from "./organization-profile.css";
import { UmbrellaSpacesPanel } from "./umbrella-spaces-panel";

import type { ProfileHeroProps } from "./organization-profile.types";

export function ProfileHero({
  areaLabel,
  isAuthenticated,
  isUmbrella,
  organization,
}: ProfileHeroProps) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const category = getCategory(organization.primaryCategory);
  const isInitiative = organization.organizationType === "initiative";
  const claimPath = localizedPath(`/organizations/${organization.slug}/claim`);
  const claimLoginPath = `${localizedPath("/login")}?next=${encodeURIComponent(claimPath)}`;
  const heroImages = organization.heroImageUrls;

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
          <div className={styles.titleRow}>
            <h1 className={styles.title}>{organization.name}</h1>
            {organization.ownerUserId ? (
              <Button aria-label={t("Verified owner")} type="button" variant="quiet">
                <span aria-hidden="true">✓</span>
                {t("Owner")}
              </Button>
            ) : isUmbrella ? (
              <Button
                aria-label={t("Umbrella profile managed by Kintrae")}
                type="button"
                variant="quiet"
              >
                <span>{t("Kintrae managed")}</span>
              </Button>
            ) : (
              <ButtonLink
                aria-label={
                  isAuthenticated
                    ? t("Managed by Kintrae. Claim this organization.")
                    : t("Managed by Kintrae. Sign in to claim this organization.")
                }
                to={isAuthenticated ? claimPath : claimLoginPath}
                variant="quiet"
              >
                <span>{isAuthenticated ? t("Kintrae managed") : t("Sign in to claim")}</span>
              </ButtonLink>
            )}
          </div>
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
          <span key={item}>{item}</span>
        ))}
      </div>
      {isUmbrella ? <UmbrellaSpacesPanel organization={organization} /> : null}
      {heroImages.length > 0 ? (
        <div className={heroImages.length > 1 ? styles.heroImageGrid : styles.heroImageSingle}>
          {heroImages.map((imageUrl, index) => (
            <img
              key={imageUrl}
              className={styles.heroImage}
              src={imageUrl}
              alt={heroImages.length > 1 ? `${organization.name} ${index + 1}` : organization.name}
            />
          ))}
        </div>
      ) : (
        <div
          className={styles.heroFallback}
          aria-hidden="true"
          style={{ background: category.tone }}
        >
          <CategoryMark category={organization.primaryCategory} />
        </div>
      )}
    </section>
  );
}
