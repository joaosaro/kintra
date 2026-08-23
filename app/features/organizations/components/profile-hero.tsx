import { useTranslation } from "react-i18next";
import { Link } from "react-router";

import { Icon } from "~/components/icons";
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
          <img className={styles.logo} src={organization.logoUrl} alt={`${organization.name} logo`} />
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
              <button
                aria-label={t("Verified owner")}
                className={styles.ownerBadge}
                data-tooltip={t(
                  "This profile is managed by a verified organization representative.",
                )}
                type="button"
              >
                <span aria-hidden="true">✓</span>
                {t("Owner")}
              </button>
            ) : isUmbrella ? (
              <button
                aria-label={t("Umbrella profile managed by Kintrae")}
                className={styles.kintraeBadge}
                data-tooltip={t(
                  "This umbrella profile is curated by Kintrae. Local spaces keep their own ownership.",
                )}
                type="button"
              >
                <img alt="" aria-hidden="true" src="/favicon.svg" />
                <span>{t("Kintrae managed")}</span>
              </button>
            ) : (
              <Link
                aria-label={
                  isAuthenticated
                    ? t("Managed by Kintrae. Claim this organization.")
                    : t("Managed by Kintrae. Sign in to claim this organization.")
                }
                className={styles.kintraeBadge}
                data-tooltip={
                  isAuthenticated
                    ? t(
                        "This profile is maintained by Kintrae's community. Organization representatives can claim it.",
                      )
                    : t(
                        "This profile is maintained by Kintrae's community. Sign in to claim it as an organization representative.",
                      )
                }
                to={isAuthenticated ? claimPath : claimLoginPath}
              >
                <img alt="" aria-hidden="true" src="/favicon.svg" />
                <span>{isAuthenticated ? t("Kintrae managed") : t("Sign in to claim")}</span>
              </Link>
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
        <div className={styles.heroFallback} aria-hidden="true" style={{ background: category.tone }}>
          <CategoryMark category={organization.primaryCategory} />
        </div>
      )}
    </section>
  );
}
