import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useFetcher, useLocation } from "react-router";

import { Icon } from "~/components/icons";
import { CategoryMark } from "~/components/ui/category-mark";
import { LanguageBadge } from "~/components/ui/language-badge";
import { SiteHeader } from "~/components/ui/site-header";
import { DiscoveryMap } from "~/features/discovery/components/discovery-map";
import { useLocalizedPath } from "~/lib/i18n-react";
import { getCategory } from "~/lib/organizations/fixtures";

import { AboutEditor } from "./about-editor";
import { ActivitiesEditor } from "./activities-editor";
import { ContactEditor } from "./contact-editor";
import { LocationEditor } from "./location-editor";
import { Info } from "./organization-info";
import {
  activityText,
  organizationLegalFormLabels,
  organizationTypeLabels,
  profileSections,
  publicPositionStatusLabels,
  supportText,
  type ProfileSectionId,
} from "./organization-profile-data";
import * as styles from "./organization-profile.css";
import { PublicPositionEditor } from "./public-position-editor";
import { SupportEditor } from "./support-editor";

import type { OrganizationDetail } from "~/lib/organizations/types";

type ShareStatus = "idle" | "copied" | "error";

function isProfileSectionId(value: string): value is ProfileSectionId {
  return profileSections.some((section) => section.id === value);
}

function getHashSection(): ProfileSectionId {
  if (typeof window === "undefined") {
    return "about";
  }

  const sectionId = window.location.hash.slice(1);

  return isProfileSectionId(sectionId) ? sectionId : "about";
}

export function OrganizationProfile({
  isAuthenticated = false,
  isCurator = false,
  isOwner = false,
  isSaved = false,
  organization,
}: {
  isAuthenticated?: boolean;
  isCurator?: boolean;
  isOwner?: boolean;
  isSaved?: boolean;
  organization: OrganizationDetail;
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const location = useLocation();
  const mapOrganizations = useMemo(() => [organization], [organization]);
  const category = getCategory(organization.primaryCategory);
  const [activeSection, setActiveSection] = useState<ProfileSectionId>(getHashSection);
  const [shareStatus, setShareStatus] = useState<ShareStatus>("idle");

  const saveFetcher = useFetcher<{ isSaved: boolean }>();
  const optimisticSaved = saveFetcher.data?.isSaved ?? isSaved;
  const loginWithNext = `${localizedPath("/login")}?next=${encodeURIComponent(location.pathname)}`;
  const claimPath = localizedPath(`/organizations/${organization.slug}/claim`);
  const claimLoginPath = `${localizedPath("/login")}?next=${encodeURIComponent(claimPath)}`;
  const heroImages = organization.heroImageUrls;
  const canEditProfile = isCurator || isOwner;
  const activitiesText = activityText(organization);
  const helpText = supportText(organization);

  useEffect(() => {
    const updateFromHash = () => setActiveSection(getHashSection());
    window.addEventListener("hashchange", updateFromHash);
    window.addEventListener("popstate", updateFromHash);

    return () => {
      window.removeEventListener("hashchange", updateFromHash);
      window.removeEventListener("popstate", updateFromHash);
    };
  }, []);

  useEffect(() => {
    if (shareStatus === "idle") {
      return;
    }

    const timeoutId = window.setTimeout(() => setShareStatus("idle"), 2500);

    return () => window.clearTimeout(timeoutId);
  }, [shareStatus]);

  useEffect(() => {
    const sections = profileSections
      .map(({ id }) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);

    if (sections.length === 0) {
      return;
    }

    let frameId = 0;
    const updateActiveSection = () => {
      frameId = 0;

      const activationLine = 140;
      const currentSection =
        [...sections]
          .reverse()
          .find((section) => section.getBoundingClientRect().top <= activationLine) ?? sections[0];

      if (currentSection && isProfileSectionId(currentSection.id)) {
        setActiveSection(currentSection.id);
      }
    };

    const scheduleUpdate = () => {
      if (frameId !== 0) {
        return;
      }
      frameId = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (frameId !== 0) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, []);

  function handleSectionClick(event: MouseEvent<HTMLAnchorElement>, sectionId: ProfileSectionId) {
    const section = document.getElementById(sectionId);

    if (!section) {
      return;
    }

    event.preventDefault();
    setActiveSection(sectionId);
    window.history.pushState(null, "", `#${sectionId}`);
    section.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  }

  async function handleShare() {
    const shareUrl = new URL(window.location.href);
    shareUrl.hash = "";
    const shareData = {
      text: organization.description,
      title: organization.name,
      url: shareUrl.toString(),
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);

        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }

    try {
      await navigator.clipboard.writeText(shareData.url);
      setShareStatus("copied");
    } catch {
      setShareStatus("error");
    }
  }

  return (
    <main className={styles.page}>
      <SiteHeader mode="profile" />
      <div className={styles.main}>
        <div className={styles.topBar}>
          <Link className={styles.back} to={localizedPath("/")}>
            <Icon name="arrow-left" />
            {t("Back to results")}
          </Link>
          {isCurator || isOwner ? (
            <Link
              className={styles.editLink}
              to={localizedPath(`/organizations/${organization.slug}/edit`)}
            >
              {isOwner ? t("Manage organization") : t("Edit")}
            </Link>
          ) : null}
        </div>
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
                <h1 className={styles.title}>
                  {organization.name} <LanguageBadge locale={organization.nameFallbackLocale} />
                </h1>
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
                ) : (
                  <Link
                    aria-label={
                      isAuthenticated
                        ? t("Managed by Kintra. Claim this organization.")
                        : t("Managed by Kintra. Sign in to claim this organization.")
                    }
                    className={styles.kintraBadge}
                    data-tooltip={
                      isAuthenticated
                        ? t(
                            "This profile is maintained by Kintra's community. Organization representatives can claim it.",
                          )
                        : t(
                            "This profile is maintained by Kintra's community. Sign in to claim it as an organization representative.",
                          )
                    }
                    to={isAuthenticated ? claimPath : claimLoginPath}
                  >
                    <img alt="" aria-hidden="true" src="/favicon.svg" />
                    <span>{isAuthenticated ? t("Kintra managed") : t("Sign in to claim")}</span>
                  </Link>
                )}
              </div>
              <p className={styles.meta}>
                <Icon name="map-pin" />
                {organization.neighborhood}, {organization.city}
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
            </div>
          </div>
          <p className={styles.description}>
            {organization.description}{" "}
            <LanguageBadge locale={organization.descriptionFallbackLocale} />
          </p>
          <div className={styles.categoryList}>
            {organization.categories.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
          <div className={styles.actions}>
            {isAuthenticated ? (
              <saveFetcher.Form method="post">
                <input type="hidden" name="intent" value={optimisticSaved ? "unsave" : "save"} />
                <button type="submit" className={optimisticSaved ? styles.savedActive : undefined}>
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
            <button type="button" onClick={handleShare}>
              <Icon name="share" />
              {shareStatus === "copied"
                ? t("Link copied")
                : shareStatus === "error"
                  ? t("Could not copy link")
                  : t("Share")}
            </button>
            <span className={styles.shareStatus} aria-live="polite">
              {shareStatus === "copied"
                ? t("Link copied")
                : shareStatus === "error"
                  ? t("Could not copy link")
                  : ""}
            </span>
          </div>
          {heroImages.length > 0 ? (
            <div className={heroImages.length > 1 ? styles.heroImageGrid : styles.heroImageSingle}>
              {heroImages.map((imageUrl, index) => (
                <img
                  key={imageUrl}
                  className={styles.heroImage}
                  src={imageUrl}
                  alt={
                    heroImages.length > 1 ? `${organization.name} ${index + 1}` : organization.name
                  }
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
        <div className={styles.profileContent}>
          <nav className={styles.tabs} aria-label={t("Profile sections")}>
            {profileSections.map((section) => (
              <a
                aria-current={activeSection === section.id ? "location" : undefined}
                href={`#${section.id}`}
                key={section.id}
                onClick={(event) => handleSectionClick(event, section.id)}
              >
                <span>{t(section.label)}</span>
              </a>
            ))}
          </nav>
          <div className={styles.sections}>
            <section className={styles.section} id="about">
              <div className={styles.sectionHeader}>
                <h2 className={styles.heading}>{t("About")}</h2>
                {canEditProfile ? <AboutEditor organization={organization} /> : null}
              </div>
              <p className={styles.body}>
                {organization.description}{" "}
                <LanguageBadge locale={organization.descriptionFallbackLocale} />{" "}
                {t(
                  "Kintra highlights the people, practices, and neighborhood relationships that make this place part of Lisbon's community life.",
                )}
              </p>
              <div className={styles.tags}>
                {organization.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              <div className={styles.infoSection}>
                <div className={styles.sectionHeader}>
                  <h3 className={styles.subheading}>{t("Practical information")}</h3>
                </div>
                <div className={styles.info}>
                  {organization.organizationLegalForm ? (
                    <Info icon="users" title={t("Legal form")}>
                      {t(organizationLegalFormLabels[organization.organizationLegalForm])}
                    </Info>
                  ) : null}
                  {organization.organizationType ? (
                    <Info icon="target" title={t("Entity type")}>
                      {t(organizationTypeLabels[organization.organizationType])}
                    </Info>
                  ) : null}
                  {organization.entranceCriteria ? (
                    <Info icon="users" title={t("Entrance criteria")}>
                      {organization.entranceCriteria}{" "}
                      <LanguageBadge locale={organization.entranceCriteriaFallbackLocale} />
                    </Info>
                  ) : null}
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
                {canEditProfile ? (
                  <div className={styles.inlineContactEdit}>
                    <ContactEditor organization={organization} />
                  </div>
                ) : null}
              </div>
              <div className={styles.publicPosition}>
                <div className={styles.sectionHeader}>
                  <h3 className={styles.subheading}>{t("Political alignment disclosure")}</h3>
                  {isCurator ? <PublicPositionEditor organization={organization} /> : null}
                </div>
                <p className={styles.body}>
                  {t(publicPositionStatusLabels[organization.publicPositionStatus])}
                </p>
                {organization.publicPositionText ? (
                  <p className={styles.body}>
                    {organization.publicPositionText}{" "}
                    <LanguageBadge locale={organization.publicPositionTextFallbackLocale} />
                  </p>
                ) : null}
              </div>
            </section>
            <section className={styles.section} id="activities">
              <div className={styles.sectionHeader}>
                <h2 className={styles.heading}>{t("Featured activities")}</h2>
                {canEditProfile ? <ActivitiesEditor organization={organization} /> : null}
              </div>
              {activitiesText ? (
                <p className={styles.textBlock}>{activitiesText}</p>
              ) : (
                <p className={styles.body}>No activities shared on Kintra yet.</p>
              )}
            </section>
            <section className={styles.section} id="support">
              <div className={styles.sectionHeader}>
                <h2 className={styles.heading}>{t("How to join")}</h2>
                {canEditProfile ? <SupportEditor organization={organization} /> : null}
              </div>
              {helpText ? <p className={styles.textBlock}>{helpText}</p> : null}
            </section>
            <section className={styles.section} id="map">
              <div className={styles.sectionHeader}>
                <h2 className={styles.heading}>{t("Map")}</h2>
                {canEditProfile ? <LocationEditor organization={organization} /> : null}
              </div>
              <div className={styles.mapAddress}>
                <Icon name="map-pin" />
                <p>
                  {organization.address}
                  <br />
                  {organization.postalCode}
                </p>
              </div>
              <div className={styles.mapSection}>
                <DiscoveryMap
                  compact
                  organizations={mapOrganizations}
                  selectedOrganization={organization}
                  onSelect={() => undefined}
                  mapCenter={
                    organization.location
                      ? [organization.location.longitude, organization.location.latitude]
                      : undefined
                  }
                  mapZoom={15}
                />
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
