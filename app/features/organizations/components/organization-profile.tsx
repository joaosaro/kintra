import { useEffect, useMemo, useState, type MouseEvent, type ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Link, useFetcher, useLocation } from "react-router";

import { Icon } from "~/components/icons";
import { CategoryMark } from "~/components/ui/category-mark";
import { Field, Select, TextArea, TextInput } from "~/components/ui/field";
import { SiteHeader } from "~/components/ui/site-header";
import { DiscoveryMap } from "~/features/discovery/components/discovery-map";
import { useLocalizedPath } from "~/lib/i18n-react";
import { cities } from "~/lib/organizations/cities";
import { categories, getCategory } from "~/lib/organizations/fixtures";
import {
  organizationLegalForms,
  organizationTypes,
  publicPositionStatuses,
  type CategoryKey,
  type PublicPositionStatus,
} from "~/lib/organizations/types";

import { Info } from "./organization-info";
import * as styles from "./organization-profile.css";

import type { OrganizationDetail } from "~/lib/organizations/types";

const organizationLegalFormLabels = {
  association: "Association",
  cooperative: "Cooperative",
  informal: "Informal",
} as const;

const organizationTypeLabels = {
  initiative: "Initiative",
  space: "Space",
} as const;

const publicPositionStatusLabels = {
  has_stated_public_position: "Has stated public position",
  no_stated_public_position: "No stated public position",
  unknown: "Public position unknown",
} as const;

const profileSections = [
  { id: "about", label: "About" },
  { id: "activities", label: "Activities" },
  { id: "support", label: "How to help" },
  { id: "map", label: "Map" },
] as const;

type ProfileSectionId = (typeof profileSections)[number]["id"];
type ShareStatus = "idle" | "copied" | "error";
type InlineEditIntent =
  | "edit:about"
  | "edit:activities"
  | "edit:location"
  | "edit:contact"
  | "edit:public-position"
  | "edit:support";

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

function InlineEditSection({
  buttonLabel,
  children,
  intent,
  title,
}: {
  buttonLabel?: string;
  children: ReactNode;
  intent: InlineEditIntent;
  title: string;
}) {
  const { t } = useTranslation();
  const fetcher = useFetcher<{ error?: string; ok?: boolean }>();
  const [isEditing, setIsEditing] = useState(false);
  const isSubmitting = fetcher.state !== "idle";

  useEffect(() => {
    if (!fetcher.data?.ok) return;

    const timeoutId = window.setTimeout(() => {
      setIsEditing(false);
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [fetcher.data]);

  if (!isEditing) {
    return (
      <button className={styles.inlineEditButton} type="button" onClick={() => setIsEditing(true)}>
        {buttonLabel ?? t("Edit")}
      </button>
    );
  }

  return (
    <fetcher.Form method="post" className={styles.inlineForm}>
      <input type="hidden" name="intent" value={intent} />
      <div className={styles.inlineFormHeader}>
        <h3>{title}</h3>
        <button
          aria-label={t("Close")}
          className={styles.inlineIconButton}
          type="button"
          onClick={() => setIsEditing(false)}
        >
          <Icon name="x" />
        </button>
      </div>
      <div className={styles.inlineFields}>{children}</div>
      {fetcher.data?.error && <p className={styles.inlineError}>{t("Could not save changes.")}</p>}
      <div className={styles.inlineActions}>
        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? t("Saving...") : t("Save changes")}
        </button>
        <button type="button" onClick={() => setIsEditing(false)} disabled={isSubmitting}>
          {t("Cancel")}
        </button>
      </div>
    </fetcher.Form>
  );
}

function AboutEditor({ organization }: { organization: OrganizationDetail }) {
  const { t } = useTranslation();
  const additionalCategories = organization.categories
    .filter((category) => category !== organization.primaryCategory)
    .join(", ");

  return (
    <InlineEditSection intent="edit:about" title={t("About")}>
      <Field label={t("Name")}>
        <TextInput name="name" defaultValue={organization.name} />
      </Field>
      <Field label={t("Description")}>
        <TextArea name="description" rows={5} defaultValue={organization.description} />
      </Field>
      <Field label={t("Entrance criteria")} hint={t("Optional")}>
        <TextArea
          name="entranceCriteria"
          rows={3}
          defaultValue={organization.entranceCriteria ?? ""}
        />
      </Field>
      <div className={styles.inlineColumns}>
        <Field label={t("Legal form")}>
          <Select
            name="organizationLegalForm"
            defaultValue={organization.organizationLegalForm ?? ""}
          >
            {organizationLegalForms.map((legalForm) => (
              <option key={legalForm} value={legalForm}>
                {t(organizationLegalFormLabels[legalForm])}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t("Entity type")}>
          <Select name="organizationType" defaultValue={organization.organizationType ?? ""}>
            <option value="">{t("Regular organization")}</option>
            {organizationTypes.map((organizationType) => (
              <option key={organizationType} value={organizationType}>
                {t(organizationTypeLabels[organizationType])}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <div className={styles.inlineColumns}>
        <Field label={t("Category")}>
          <Select name="categories" defaultValue={organization.primaryCategory}>
            {categories.map((category) => (
              <option key={category.key} value={category.key}>
                {t(category.label)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t("Additional categories")} hint={t("Optional")}>
          <TextInput name="categoriesAdditional" defaultValue={additionalCategories} />
        </Field>
      </div>
    </InlineEditSection>
  );
}

function LocationEditor({ organization }: { organization: OrganizationDetail }) {
  const { t } = useTranslation();

  return (
    <InlineEditSection intent="edit:location" title={t("Location")}>
      <div className={styles.inlineColumns}>
        <Field label={t("City")}>
          <Select name="city" defaultValue={organization.city}>
            {cities.map((city) => (
              <option key={city.key} value={city.key}>
                {city.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label={t("Neighborhood")}>
          <TextInput name="neighborhood" defaultValue={organization.neighborhood} />
        </Field>
      </div>
      <Field label={t("Address")}>
        <TextInput name="address" defaultValue={organization.address} />
      </Field>
      <div className={styles.inlineColumns}>
        <Field label={t("Latitude")}>
          <TextInput
            name="latitude"
            inputMode="decimal"
            defaultValue={organization.location?.latitude ?? ""}
          />
        </Field>
        <Field label={t("Longitude")}>
          <TextInput
            name="longitude"
            inputMode="decimal"
            defaultValue={organization.location?.longitude ?? ""}
          />
        </Field>
      </div>
    </InlineEditSection>
  );
}

function ContactEditor({ organization }: { organization: OrganizationDetail }) {
  const { t } = useTranslation();

  return (
    <InlineEditSection buttonLabel={t("Edit contact")} intent="edit:contact" title={t("Contact")}>
      <Field label={t("Website")}>
        <TextInput name="websiteUrl" type="url" defaultValue={organization.websiteUrl} />
      </Field>
      <Field label={t("Email")} hint={t("Optional")}>
        <TextInput name="contactEmail" type="email" defaultValue={organization.email} />
      </Field>
    </InlineEditSection>
  );
}

function PublicPositionEditor({ organization }: { organization: OrganizationDetail }) {
  const { t } = useTranslation();

  return (
    <InlineEditSection
      buttonLabel={t("Edit public position")}
      intent="edit:public-position"
      title={t("Public position")}
    >
      <Field label={t("Status")}>
        <div className={styles.inlineRadioGroup}>
          {publicPositionStatuses.map((status) => (
            <label key={status}>
              <input
                type="radio"
                name="publicPositionStatus"
                value={status}
                defaultChecked={organization.publicPositionStatus === status}
              />
              {t(publicPositionStatusLabels[status as PublicPositionStatus])}
            </label>
          ))}
        </div>
      </Field>
      <Field label={t("Stated public position")} hint={t("Optional")}>
        <TextArea
          name="publicPositionText"
          rows={4}
          defaultValue={organization.publicPositionText ?? ""}
        />
      </Field>
    </InlineEditSection>
  );
}

function ActivitiesEditor({ organization }: { organization: OrganizationDetail }) {
  const { t } = useTranslation();
  const rows = [0, 1, 2].map((index) => organization.activities[index] ?? null);

  return (
    <InlineEditSection
      buttonLabel={t("Edit activities")}
      intent="edit:activities"
      title={t("Featured activities")}
    >
      <div className={styles.inlineItemList}>
        {rows.map((activity, index) => (
          <fieldset className={styles.inlineItem} key={activity?.id ?? index}>
            <legend>{t("Activity {{number}}", { number: index + 1 })}</legend>
            <input type="hidden" name={`activityId${index}`} value={activity?.id ?? ""} />
            <input
              type="hidden"
              name={`activityImageTone${index}`}
              value={activity?.imageTone ?? ""}
            />
            <div className={styles.inlineColumns}>
              <Field label={t("Date label")}>
                <TextInput name={`activityDateLabel${index}`} defaultValue={activity?.dateLabel} />
              </Field>
              <Field label={t("Time label")}>
                <TextInput name={`activityTimeLabel${index}`} defaultValue={activity?.timeLabel} />
              </Field>
            </div>
            <Field label={t("Title")}>
              <TextInput name={`activityTitle${index}`} defaultValue={activity?.title} />
            </Field>
            <Field label={t("Description")}>
              <TextArea
                name={`activityDescription${index}`}
                rows={3}
                defaultValue={activity?.description}
              />
            </Field>
          </fieldset>
        ))}
      </div>
    </InlineEditSection>
  );
}

function SupportEditor({ organization }: { organization: OrganizationDetail }) {
  const { t } = useTranslation();
  const rows = [0, 1, 2].map((index) => organization.supportOptions[index] ?? null);

  return (
    <InlineEditSection
      buttonLabel={t("Edit how to help")}
      intent="edit:support"
      title={t("How to help")}
    >
      <Field label={t("Quote")} hint={t("Optional")}>
        <TextArea name="quote" rows={3} defaultValue={organization.quote} />
      </Field>
      <div className={styles.inlineItemList}>
        {rows.map((option, index) => (
          <fieldset className={styles.inlineItem} key={option?.id ?? index}>
            <legend>{t("Support option {{number}}", { number: index + 1 })}</legend>
            <input type="hidden" name={`supportId${index}`} value={option?.id ?? ""} />
            <Field label={t("Title")}>
              <TextInput name={`supportTitle${index}`} defaultValue={option?.title} />
            </Field>
            <Field label={t("Description")}>
              <TextArea
                name={`supportDescription${index}`}
                rows={3}
                defaultValue={option?.description}
              />
            </Field>
            <Field label={t("Category")}>
              <Select
                name={`supportCategory${index}`}
                defaultValue={(option?.category ?? organization.primaryCategory) as CategoryKey}
              >
                {categories.map((category) => (
                  <option key={category.key} value={category.key}>
                    {t(category.label)}
                  </option>
                ))}
              </Select>
            </Field>
          </fieldset>
        ))}
      </div>
    </InlineEditSection>
  );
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
    if (shareStatus === "idle") return;

    const timeoutId = window.setTimeout(() => setShareStatus("idle"), 2500);
    return () => window.clearTimeout(timeoutId);
  }, [shareStatus]);

  useEffect(() => {
    const sections = profileSections
      .map(({ id }) => document.getElementById(id))
      .filter((section): section is HTMLElement => section !== null);

    if (sections.length === 0) return;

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
      if (frameId !== 0) return;
      frameId = window.requestAnimationFrame(updateActiveSection);
    };

    updateActiveSection();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (frameId !== 0) window.cancelAnimationFrame(frameId);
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
          {(isCurator || isOwner) && (
            <Link
              className={styles.editLink}
              to={localizedPath(`/organizations/${organization.slug}/edit`)}
            >
              {isOwner ? t("Manage organization") : t("Edit")}
            </Link>
          )}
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
            </div>
          </div>
          <p className={styles.description}>{organization.description}</p>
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
                {canEditProfile && <AboutEditor organization={organization} />}
              </div>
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
              {organization.publicPositionStatus === "has_stated_public_position" &&
                organization.publicPositionText && (
                  <div className={styles.publicPosition}>
                    <h3>{t("Stated public position")}</h3>
                    <p className={styles.body}>{organization.publicPositionText}</p>
                  </div>
                )}
              <div className={styles.infoSection}>
                <div className={styles.sectionHeader}>
                  <h3 className={styles.subheading}>{t("Practical information")}</h3>
                  {canEditProfile && <LocationEditor organization={organization} />}
                </div>
                <div className={styles.info}>
                  {organization.organizationLegalForm && (
                    <Info icon="users" title={t("Legal form")}>
                      {t(organizationLegalFormLabels[organization.organizationLegalForm])}
                    </Info>
                  )}
                  {organization.organizationType && (
                    <Info icon="target" title={t("Entity type")}>
                      {t(organizationTypeLabels[organization.organizationType])}
                    </Info>
                  )}
                  {organization.entranceCriteria && (
                    <Info icon="users" title={t("Entrance criteria")}>
                      {organization.entranceCriteria}
                    </Info>
                  )}
                  <Info icon="spark" title={t("Public position")}>
                    {t(publicPositionStatusLabels[organization.publicPositionStatus])}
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
              {canEditProfile && (
                <div className={styles.inlineContactEdit}>
                  <ContactEditor organization={organization} />
                  {isCurator && <PublicPositionEditor organization={organization} />}
                </div>
              )}
            </section>
            <section className={styles.section} id="activities">
              <div className={styles.sectionHeader}>
                <h2 className={styles.heading}>{t("Featured activities")}</h2>
                {canEditProfile && <ActivitiesEditor organization={organization} />}
              </div>
              {organization.activities.length > 0 ? (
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
              ) : (
                <p className={styles.body}>No activities shared on Kintra yet.</p>
              )}
            </section>
            <section className={styles.section} id="support">
              {organization.quote && (
                <blockquote className={styles.quote}>{organization.quote}</blockquote>
              )}
              <div className={styles.sectionHeader}>
                <h2 className={styles.heading}>{t("How to help")}</h2>
                {canEditProfile && <SupportEditor organization={organization} />}
              </div>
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
            <section className={styles.section} id="map">
              <h2 className={styles.heading}>{t("Map")}</h2>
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
