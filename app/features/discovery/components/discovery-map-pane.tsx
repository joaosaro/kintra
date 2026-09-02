import { DiscoveryMap } from "./discovery-map";
import { InitiativeDiscoveryPane } from "./initiative-discovery-pane";

import type { DiscoveryMapFocus } from "~/lib/discovery/types";
import type { OrganizationSummary } from "~/lib/organizations/types";

type DiscoveryMapPaneProps = {
  autoFitMapToResults: boolean;
  focus: DiscoveryMapFocus;
  isInitiativeMode: boolean;
  mapCenter: [number, number];
  mapZoom: number;
  onCloseSelection: () => void;
  onSelect: (slug: string) => void;
  organizations: OrganizationSummary[];
  selectedOrganization: OrganizationSummary | null;
  shouldMountMap: boolean;
};

export function DiscoveryMapPane({
  autoFitMapToResults,
  focus,
  isInitiativeMode,
  mapCenter,
  mapZoom,
  onCloseSelection,
  onSelect,
  organizations,
  selectedOrganization,
  shouldMountMap,
}: DiscoveryMapPaneProps) {
  if (isInitiativeMode) {
    return (
      <InitiativeDiscoveryPane
        organizations={organizations}
        selectedOrganization={selectedOrganization}
        onSelect={onSelect}
      />
    );
  }

  if (!shouldMountMap) {
    return null;
  }

  return (
    <DiscoveryMap
      organizations={organizations}
      selectedOrganization={selectedOrganization}
      focus={focus}
      onSelect={onSelect}
      onCloseSelection={onCloseSelection}
      mapCenter={mapCenter}
      mapZoom={mapZoom}
      autoFitBounds={autoFitMapToResults}
    />
  );
}
