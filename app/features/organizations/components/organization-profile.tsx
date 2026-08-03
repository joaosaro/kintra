import { useEffect, useMemo, useState, type MouseEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useFetcher, useLocation } from "react-router";

import { Icon } from "~/components/icons";
import { CategoryMark } from "~/components/ui/category-mark";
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
  religiousAffiliationStatusLabels,
  supportText,
  type ProfileSectionId,
} from "./organization-profile-data";
import * as styles from "./organization-profile.css";
import { PublicPositionEditor } from "./public-position-editor";
import { ReligiousAffiliationEditor } from "./religious-affiliation-editor";
import { SupportEditor } from "./support-editor";

import type { OrganizationDetail } from "~/lib/organizations/types";
import type { SubmissionRecord } from "~/lib/submissions/types";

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
  locationEdit = null,
  organization,
}: {
  isAuthenticated?: boolean;
  isCurator?: boolean;
  isOwner?: boolean;
  isSaved?: boolean;
  locationEdit?: SubmissionRecord | null;
  organization: OrganizationDetail;
}) {
  const { t } = useTranslation();
  const localizedPath = useLocalizedPath();
  const location = useLocation();
  const isUmbrella = organization.isUmbrella;
  const mapOrganizations = useMemo(
    () =>
      isUmbrella && organization.childSpaces.length > 0 ? organization.childSpaces : [organization],
    [isUmbrella, organization],
  );
  const firstMappableOrganization = mapOrganizations.find((item) => item.location) ?? null;
  const category = getCategory(organization.primaryCategory);
  const [activeSection, setActiveSection] = useState<ProfileSectionId>(getHashSection);
  const [shareStatus, setShareStatus] = useState<ShareStatus>("idle");

  const saveFetcher = useFetcher<{ isSaved: boolean }>();
  const pendingSaveIntent = saveFetcher.formData?.get("intent");
  const optimisticSaved = pendingSaveIntent
    ? pendingSaveIntent === "save"
    : (saveFetcher.data?.isSaved ?? isSaved);
  const loginWithNext = `${localizedPath("/login")}?next=${encodeURIComponent(location.pathname)}`;
  const claimPath = localizedPath(`/organizations/${organization.slug}/claim`);
  const claimLoginPath = `${localizedPath("/login")}?next=${encodeURIComponent(claimPath)}`;
  const heroImages = organization.heroImageUrls;
  const canEditProfile = isCurator || isOwner;
  const activitiesText = activityText(organization);
  const helpText = supportText(organization);
  const isInitiative = organization.organizationType === "initiative";
  const canSave = organization.organizationType !== "umbrella_organization";
  const areaLabel = isInitiative
    ? organization.neighborhood
      ? t("{{area}} and wider Lisbon", { area: organization.neighborhood })
      : t("Lisbon-wide")
    : [organization.neighborhood, organization.city].filter(Boolean).join(", ");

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
          <p className={styles.description}>{organization.description}</p>
          <div className={styles.categoryList}>
            {organization.categories.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
          {isUmbrella ? (
            <section className={styles.childSpacesPanel} aria-label={t("Local spaces")}>
              <div>
                <h2>{t("Local spaces")}</h2>
                <p>
                  {t("Open a local profile for address, contact, joining details, and ownership.")}
                </p>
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
          ) : null}
          <div className={styles.actions}>
            {canSave ? (
              isAuthenticated ? (
                <saveFetcher.Form method="post">
                  <input type="hidden" name="intent" value={optimisticSaved ? "unsave" : "save"} />
                  <button
                    type="submit"
                    className={optimisticSaved ? styles.savedActive : undefined}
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
              )
            ) : null}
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
        {!isUmbrella ? (
          <div className={styles.profileContent}>
            <nav className={styles.tabs} aria-label={t("Profile sections")}>
              {profileSections.map((section) => (
                <a
                  aria-current={activeSection === section.id ? "location" : undefined}
                  href={`#${section.id}`}
                  key={section.id}
                  onClick={(event) => handleSectionClick(event, section.id)}
                >
                  <span>
                    {section.id === "map" && isUmbrella
                      ? t("Local spaces")
                      : section.id === "map" && isInitiative
                        ? t("Area")
                        : t(section.label)}
                  </span>
                </a>
              ))}
            </nav>
            <div className={styles.sections}>
              <section className={styles.section} id="about">
                <div className={styles.sectionHeader}>
                  <h2 className={styles.heading}>{t("About")}</h2>
                  {canEditProfile ? <AboutEditor organization={organization} /> : null}
                </div>
                <p className={styles.body}>{organization.description} </p>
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
                    <Info icon="target" title={t("Entity type")}>
                      {t(organizationTypeLabels[organization.organizationType])}
                    </Info>
                    {isInitiative ? (
                      <Info icon="world" title={t("Area of activity")}>
                        {areaLabel}
                      </Info>
                    ) : null}
                    {organization.entranceCriteria ? (
                      <Info icon="users" title={t("Entrance criteria")}>
                        {organization.entranceCriteria}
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
                {organization.publicPositionStatus || isCurator ? (
                  <div className={styles.publicPosition}>
                    <div className={styles.sectionHeader}>
                      <h3 className={styles.subheading}>{t("Political alignment disclosure")}</h3>
                      {isCurator ? <PublicPositionEditor organization={organization} /> : null}
                    </div>
                    {organization.publicPositionStatus ? (
                      <p className={styles.body}>
                        {t(publicPositionStatusLabels[organization.publicPositionStatus])}
                      </p>
                    ) : null}
                    {organization.publicPositionText ? (
                      <p className={styles.body}>{organization.publicPositionText}</p>
                    ) : null}
                  </div>
                ) : null}
                {organization.religiousAffiliationStatus || isCurator ? (
                  <div className={styles.publicPosition}>
                    <div className={styles.sectionHeader}>
                      <h3 className={styles.subheading}>{t("Religious affiliation disclosure")}</h3>
                      {isCurator ? (
                        <ReligiousAffiliationEditor organization={organization} />
                      ) : null}
                    </div>
                    {organization.religiousAffiliationStatus ? (
                      <p className={styles.body}>
                        {t(
                          religiousAffiliationStatusLabels[organization.religiousAffiliationStatus],
                        )}
                      </p>
                    ) : null}
                    {organization.religiousAffiliationText ? (
                      <p className={styles.body}>{organization.religiousAffiliationText}</p>
                    ) : null}
                  </div>
                ) : null}
              </section>
              <section className={styles.section} id="activities">
                <div className={styles.sectionHeader}>
                  <h2 className={styles.heading}>{t("Featured activities")}</h2>
                  {canEditProfile ? <ActivitiesEditor organization={organization} /> : null}
                </div>
                {activitiesText ? (
                  <p className={styles.textBlock}>{activitiesText}</p>
                ) : (
                  <p className={styles.body}>No activities shared on Kintrae yet.</p>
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
                  <h2 className={styles.heading}>
                    {isUmbrella ? t("Local spaces") : isInitiative ? t("Area") : t("Map")}
                  </h2>
                  {canEditProfile ? (
                    <LocationEditor locationEdit={locationEdit} organization={organization} />
                  ) : null}
                </div>
                {isUmbrella ? (
                  organization.childSpaces.length > 0 ? (
                    <>
                      <div className={styles.mapAddress}>
                        <Icon name="map-pin" />
                        <p>{t("Known local spaces under this umbrella.")}</p>
                      </div>
                      <div className={styles.mapSection}>
                        <DiscoveryMap
                          compact
                          organizations={mapOrganizations}
                          selectedOrganization={firstMappableOrganization}
                          focus={
                            firstMappableOrganization
                              ? { type: "space", slug: firstMappableOrganization.slug }
                              : { type: "none" }
                          }
                          onSelect={() => undefined}
                          mapCenter={
                            firstMappableOrganization?.location
                              ? [
                                  firstMappableOrganization.location.longitude,
                                  firstMappableOrganization.location.latitude,
                                ]
                              : undefined
                          }
                          mapZoom={12}
                        />
                      </div>
                    </>
                  ) : (
                    <p className={styles.body}>{t("No local spaces linked yet.")}</p>
                  )
                ) : isInitiative ? (
                  <div className={styles.areaPanel}>
                    <div>
                      <span className={styles.areaIcon}>
                        <Icon name="world" />
                      </span>
                      <h3>{t("Area of activity")}</h3>
                      <p>
                        {t(
                          "This initiative is not primarily discovered as a place to visit. Use its area, topic, and participation details to decide whether it is relevant.",
                        )}
                      </p>
                    </div>
                    <dl>
                      <div>
                        <dt>{t("Area")}</dt>
                        <dd>{areaLabel}</dd>
                      </div>
                      <div>
                        <dt>{t("Participation path")}</dt>
                        <dd>
                          {organization.entranceCriteria ??
                            t("Check the joining information and contact the organizers.")}
                        </dd>
                      </div>
                      {organization.location ? (
                        <div>
                          <dt>{t("Reference point")}</dt>
                          <dd>
                            {[organization.address, organization.postalCode]
                              .filter(Boolean)
                              .join(", ")}
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                  </div>
                ) : (
                  <>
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
                        focus={{ type: "space", slug: organization.slug }}
                        onSelect={() => undefined}
                        mapCenter={
                          organization.location
                            ? [organization.location.longitude, organization.location.latitude]
                            : undefined
                        }
                        mapZoom={15}
                      />
                    </div>
                  </>
                )}
              </section>
            </div>
          </div>
        ) : null}
      </div>
    </main>
  );
}
