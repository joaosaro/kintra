import { DiscoveryMap } from "./discovery-map";

import type { DiscoveryMapFocus } from "~/lib/discovery/types";
import type { OrganizationSummary } from "~/lib/organizations/types";

type DiscoveryMapPaneProps = {
  autoFitMapToResults: boolean;
  expanded?: boolean;
  focus: DiscoveryMapFocus;
  mapCenter: [number, number];
  mapZoom: number;
  onCloseSelection: () => void;
  onToggleExpanded?: () => void;
  onSelect: (slug: string) => void;
  organizations: OrganizationSummary[];
  selectedOrganization: OrganizationSummary | null;
  shouldMountMap: boolean;
};

export function DiscoveryMapPane({
  autoFitMapToResults,
  expanded,
  focus,
  mapCenter,
  mapZoom,
  onCloseSelection,
  onSelect,
  onToggleExpanded,
  organizations,
  selectedOrganization,
  shouldMountMap,
}: DiscoveryMapPaneProps) {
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
      expanded={expanded}
      onToggleExpanded={onToggleExpanded}
      mapCenter={mapCenter}
      mapZoom={mapZoom}
      autoFitBounds={autoFitMapToResults}
    />
  );
}
