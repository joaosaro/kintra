import { useMemo } from "react";
import { useTranslation } from "react-i18next";

import { ButtonLink } from "~/components/ui/button";
import { DiscoveryMap } from "~/features/discovery/components/discovery-map";
import { useLocalizedPath } from "~/lib/i18n-react";
import { getCity } from "~/lib/organizations/cities";

import * as styles from "./community-ideas.css";

import type { CommunityIdeaSummary } from "~/lib/community-ideas/types";
import type { OrganizationSummary } from "~/lib/organizations/types";

type Props = {
  ideas: CommunityIdeaSummary[];
  onSelect: (slug: string) => void;
  selectedSlug: string | null;
  shouldMountMap: boolean;
};

function getOffset(seed: string) {
  const score = [...seed].reduce((total, character) => total + character.charCodeAt(0), 0);
  const angle = ((score % 360) * Math.PI) / 180;
  const distance = 0.008 + (score % 7) * 0.0015;

  return [Math.cos(angle) * distance, Math.sin(angle) * distance] as const;
}

function ideaToMapItem(idea: CommunityIdeaSummary): OrganizationSummary {
  const city = getCity(idea.city);
  const [longitudeOffset, latitudeOffset] = getOffset(`${idea.neighborhood}-${idea.slug}`);

  return {
    acronym: "",
    categories: [idea.category],
    city: idea.city,
    description: idea.summary,
    id: idea.id,
    isUmbrella: false,
    location: {
      latitude: city.center[1] + latitudeOffset,
      longitude: city.center[0] + longitudeOffset,
    },
    logoUrl: null,
    name: idea.title,
    neighborhood: idea.neighborhood,
    organizationLegalForm: null,
    organizationType: "initiative",
    primaryCategory: idea.category,
    publicPositionStatus: null,
    religiousAffiliationStatus: null,
    slug: idea.slug,
    umbrella: null,
    updatedAt: idea.updatedAt,
  };
}

export function CommunityIdeasMap({ ideas, onSelect, selectedSlug, shouldMountMap }: Props) {
  const localizedPath = useLocalizedPath();
  const { t } = useTranslation();
  const mapItems = useMemo(() => ideas.map(ideaToMapItem), [ideas]);
  const selected = selectedSlug
    ? (mapItems.find((item) => item.slug === selectedSlug) ?? null)
    : null;

  if (!shouldMountMap) {
    return null;
  }

  return (
    <div className={styles.mapPane}>
      <p className={styles.mapDisclaimer}>{t("Idea locations are approximate")}</p>
      <DiscoveryMap
        autoFitBounds
        compact
        focus={selected ? { type: "space", slug: selected.slug } : { type: "none" }}
        mapCenter={[-9.1604, 38.7436]}
        mapZoom={10}
        onSelect={onSelect}
        organizations={mapItems}
        selectedOrganization={selected}
      />
      {selected ? (
        <div className={styles.ideaMapSelection}>
          <div>
            <span>{t("Selected idea")}</span>
            <strong>{selected.name}</strong>
          </div>
          <ButtonLink size="sm" to={localizedPath("/ideas/" + selected.slug)} variant="primary">
            {t("Open idea")}
          </ButtonLink>
        </div>
      ) : null}
    </div>
  );
}
