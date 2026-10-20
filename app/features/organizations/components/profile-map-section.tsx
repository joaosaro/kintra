import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { Icon } from "~/components/icons";
import { DiscoveryMap } from "~/features/discovery/components/discovery-map";
import { useInitiativeBoundary } from "~/features/discovery/hooks/use-initiative-boundary";
import { useLocationAreaBoundary } from "~/features/discovery/hooks/use-location-area-boundary";
import {
  getInitiativeBoundaryRequest,
  getInitiativeAreaScopeLabel,
} from "~/lib/organizations/initiative-areas";
import { getLocationArea } from "~/lib/organizations/location-privacy";

import * as styles from "./organization-profile.css";

import type { ProfileMapSectionProps } from "./organization-profile.types";

export function ProfileMapSection({
  areaLabel,
  isInitiative,
  isUmbrella,
  organization,
}: ProfileMapSectionProps) {
  const { t } = useTranslation();
  const mapOrganizations = useMemo(
    () =>
      isUmbrella && organization.childSpaces.length > 0 ? organization.childSpaces : [organization],
    [isUmbrella, organization],
  );
  const firstMappableOrganization = mapOrganizations.find((item) => item.location) ?? null;
  const initiativeBoundaryRequest = isInitiative
    ? getInitiativeBoundaryRequest(organization)
    : null;
  // A neighborhood-based initiative shows a circle around its neighborhood, as
  // the main map does, not the whole city.
  const neighborhoodArea =
    isInitiative && organization.neighborhood.trim()
      ? getLocationArea(organization.city, organization.neighborhood)
      : null;
  const neighborhoodCenter = neighborhoodArea
    ? organization.location
      ? ([organization.location.longitude, organization.location.latitude] as [number, number])
      : ([neighborhoodArea.center[0], neighborhoodArea.center[1]] as [number, number])
    : null;
  const neighborhoodBoundary = useLocationAreaBoundary(
    neighborhoodArea && neighborhoodCenter
      ? {
          location: { longitude: neighborhoodCenter[0], latitude: neighborhoodCenter[1] },
          // Pinned areas draw as a circle rather than the neighborhood's shape.
          locationArea: {
            key: neighborhoodArea.key,
            level: "neighborhood",
            pinned: true,
            radiusMeters: neighborhoodArea.radiusMeters,
          },
        }
      : null,
  );
  const cityBoundary = useInitiativeBoundary({
    queries: neighborhoodArea ? [] : (initiativeBoundaryRequest?.queries ?? []),
  });
  const initiativeBoundary = neighborhoodArea ? neighborhoodBoundary : cityBoundary;

  return (
    <section className={styles.section} id="map">
      <div className={styles.sectionHeader}>
        <h2 className={styles.heading}>
          {isUmbrella ? t("Local spaces") : isInitiative ? t("Area") : t("Map")}
        </h2>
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
                "This community has no fixed space: find it by its area and ways to participate rather than a street address.",
              )}
            </p>
          </div>
          <dl>
            <div>
              <dt>{t("Scope")}</dt>
              <dd>{getInitiativeAreaScopeLabel(organization, t)}</dd>
            </div>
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
                  {[organization.address, organization.postalCode].filter(Boolean).join(", ")}
                </dd>
              </div>
            ) : null}
          </dl>
          {initiativeBoundaryRequest ? (
            <div className={styles.initiativeAreaMapSection}>
              <DiscoveryMap
                compact
                initiativeBoundary={initiativeBoundary}
                initiativeReferencePoints={
                  initiativeBoundaryRequest ? [initiativeBoundaryRequest.referencePoint] : []
                }
                organizations={[]}
                selectedOrganization={null}
                focus={{ type: "none" }}
                onSelect={() => undefined}
                mapCenter={neighborhoodCenter ?? initiativeBoundaryRequest.mapCenter}
                mapZoom={neighborhoodArea ? 13 : initiativeBoundaryRequest.mapZoom}
                autoFitBounds={false}
              />
            </div>
          ) : null}
        </div>
      ) : (
        <>
          <div className={styles.mapAddress}>
            <Icon name="map-pin" />
            {organization.locationArea ? (
              <p>
                {organization.locationArea.level === "neighborhood"
                  ? `${organization.neighborhood}, ${organization.city}`
                  : organization.city}
                <br />
                <span className={styles.mapAddressNote}>{t("Exact address not shared")}</span>
              </p>
            ) : (
              <p>
                {organization.address}
                <br />
                {organization.postalCode}
              </p>
            )}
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
              mapZoom={
                organization.locationArea?.level === "city"
                  ? 11
                  : organization.locationArea
                    ? 13
                    : 15
              }
            />
          </div>
        </>
      )}
    </section>
  );
}
