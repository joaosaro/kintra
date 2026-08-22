import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { DiscoveryMap } from "~/features/discovery/components/discovery-map";

import { LocationEditor } from "./location-editor";
import * as styles from "./organization-profile.css";

import type { ProfileMapSectionProps } from "./organization-profile.types";

export function ProfileMapSection({
  areaLabel,
  canEditProfile,
  isInitiative,
  isUmbrella,
  locationEdit,
  organization,
}: ProfileMapSectionProps) {
  const { t } = useTranslation();
  const mapOrganizations = useMemo(
    () =>
      isUmbrella && organization.childSpaces.length > 0 ? organization.childSpaces : [organization],
    [isUmbrella, organization],
  );
  const firstMappableOrganization = mapOrganizations.find((item) => item.location) ?? null;

  return (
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
                <dd>{[organization.address, organization.postalCode].filter(Boolean).join(", ")}</dd>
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
  );
}
