import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { Link, useFetcher, useLocation } from "react-router";

import { Icon } from "~/components/icons";
import { SiteHeader } from "~/components/ui/site-header";
import { DiscoveryMap } from "~/features/discovery/components/discovery-map";
import { useLocalizedPath } from "~/lib/i18n-react";

import { Info } from "./organization-info";
import * as styles from "./organization-profile.css";

import type { OrganizationDetail } from "~/lib/organizations/types";

export function OrganizationProfile({
  isAuthenticated = false,
  isCurator = false,
  isSaved = false,
  organization,
}: {
  isAuthenticated?: boolean;
  isCurator?: boolean;
  isSaved?: boolean;
  organization: OrganizationDetail;
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const location = useLocation();
  const mapOrganizations = useMemo(() => [organization], [organization]);

  const saveFetcher = useFetcher<{ isSaved: boolean }>();
  const optimisticSaved = saveFetcher.data?.isSaved ?? isSaved;
  const loginWithNext = `${localizedPath("/login")}?next=${encodeURIComponent(location.pathname)}`;

  return (
    <main className={styles.page}>
      <SiteHeader mode="profile" />
      <div className={styles.layout}>
        <div className={styles.main}>
          <div className={styles.topBar}>
            <Link className={styles.back} to={localizedPath("/")}>
              <Icon name="arrow-left" />
              {t("Back to results")}
            </Link>
            {isCurator && (
              <Link
                className={styles.editLink}
                to={localizedPath(`/organizations/${organization.slug}/edit`)}
              >
                Edit
              </Link>
            )}
          </div>
          <section className={styles.hero}>
            <div className={styles.heroCopy}>
              <div className={styles.identity}>
                {organization.logoUrl && (
                  <img
                    className={styles.logo}
                    src={organization.logoUrl}
                    alt={`${organization.name} logo`}
                  />
                )}
                <div>
                  <p className={styles.category}>
                    {organization.categories.join(" / ")}
                  </p>
                  <h1 className={styles.title}>{organization.name}</h1>
                </div>
              </div>
              <p className={styles.meta}>
                <Icon name="map-pin" />
                {organization.neighborhood}, {organization.city}
                {organization.distanceLabel && (
                  <>
                    {" "}
                    /{" "}
                    {t("{{distance}} from you", {
                      distance: organization.distanceLabel,
                    })}
                  </>
                )}
              </p>
              <p className={styles.description}>{organization.description}</p>
              {(organization.activityLabel || organization.hoursLabel) && (
                <p className={styles.status}>
                  {organization.activityLabel && (
                    <strong>{organization.activityLabel}</strong>
                  )}
                  {organization.activityLabel &&
                    organization.hoursLabel &&
                    " / "}
                  {organization.hoursLabel}
                </p>
              )}
              <div className={styles.actions}>
                <a className={styles.primary} href="#about">
                  {t("View full profile")}
                </a>
                {isAuthenticated ? (
                  <saveFetcher.Form method="post">
                    <input
                      type="hidden"
                      name="intent"
                      value={optimisticSaved ? "unsave" : "save"}
                    />
                    <button
                      type="submit"
                      className={
                        optimisticSaved ? styles.savedActive : undefined
                      }
                    >
                      <Icon name="bookmark" />
                      {optimisticSaved ? t("Saved") : t("Save")}
                    </button>
                  </saveFetcher.Form>
                ) : (
                  <a href={loginWithNext}>
                    <Icon name="bookmark" />
                    {t("Save")}
                  </a>
                )}
                <button type="button">
                  <Icon name="share" />
                  {t("Share")}
                </button>
              </div>
            </div>
            <div
              className={styles.venue}
              role="img"
              aria-label={t("Community venue interior")}
            />
          </section>
          <nav className={styles.tabs} aria-label={t("Profile sections")}>
            <a href="#about">{t("About")}</a>
            <a href="#activities">{t("Activities")}</a>
            <a href="#support">{t("How to help")}</a>
          </nav>
          <section
            className={`${styles.section} ${styles.aboutGrid}`}
            id="about"
          >
            <div>
              <h2 className={styles.heading}>{t("About")}</h2>
              <p className={styles.body}>
                {organization.description}{" "}
                {t(
                  "Kintra highlights the people, practices, and neighborhood relationships that make this place part of Lisbon's community life.",
                )}
              </p>
              <div className={styles.tags}>
                {organization.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </div>
            <div>
              <h2 className={styles.heading}>{t("Practical information")}</h2>
              <div className={styles.info}>
                <Info icon="clock" title={t("Hours")}>
                  {organization.hoursLabel}
                </Info>
                <Info icon="map-pin" title={t("Address")}>
                  {organization.address}
                  <br />
                  {organization.postalCode}
                </Info>
                <Info icon="world" title={t("Website")}>
                  <a href={organization.websiteUrl}>
                    {organization.websiteUrl.replace("https://", "")}
                  </a>
                </Info>
                <Info icon="mail" title={t("Email")}>
                  {organization.email}
                </Info>
                <Info icon="phone" title={t("Phone")}>
                  {organization.phone}
                </Info>
              </div>
            </div>
          </section>
          {organization.publicPositionStatus === "has_stated_public_position" &&
            organization.publicPositionText && (
              <section className={styles.section}>
                <h2 className={styles.heading}>
                  {t("Stated public position")}
                </h2>
                <p className={styles.body}>{organization.publicPositionText}</p>
              </section>
            )}
          {organization.activities.length > 0 && (
            <section className={styles.section} id="activities">
              <h2 className={styles.heading}>{t("Featured activities")}</h2>
              <div className={styles.activities}>
                {organization.activities.map((activity) => (
                  <article className={styles.activity} key={activity.id}>
                    <div className={styles.activityImage} />
                    <div>
                      <time>
                        {activity.dateLabel} / {activity.timeLabel}
                      </time>
                      <h3>{activity.title}</h3>
                      <p>{activity.description}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
        <aside className={styles.side}>
          <div className={styles.sideMap}>
            <DiscoveryMap
              compact
              organizations={mapOrganizations}
              selectedOrganization={organization}
              onSelect={() => undefined}
            />
          </div>
          <section className={styles.sideCard} id="support">
            <p>{organization.acronym.toUpperCase()}</p>
            <blockquote className={styles.quote}>
              {organization.quote}
            </blockquote>
            <h2 className={styles.heading}>{t("How to help")}</h2>
            <div className={styles.support}>
              {organization.supportOptions.map((option) => (
                <a href="#about" key={option.id}>
                  <span>
                    <strong>{option.title}</strong>
                    {option.description}
                  </span>
                  <Icon name="arrow-right" />
                </a>
              ))}
            </div>
          </section>
          {organization.recommendations.length > 0 && (
            <section className={styles.sideCard}>
              <h2 className={styles.heading}>{t("You may also like")}</h2>
              <div className={styles.support}>
                {organization.recommendations.map((item) => (
                  <Link
                    to={localizedPath(`/organizations/${item.slug}`)}
                    key={item.slug}
                  >
                    <span>
                      <strong>{item.name}</strong>
                      {item.categoryLabel} / {item.neighborhood}
                    </span>
                    {item.distanceLabel}
                  </Link>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </main>
  );
}
