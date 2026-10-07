import type { DiscoveryFilterActions } from "../hooks/use-discovery-filters";
import type {
  DiscoveryFilters,
  DiscoveryMapFocus,
  DiscoveryResultItem,
} from "~/lib/discovery/types";
import type { OrganizationSummary } from "~/lib/organizations/types";

export type ResultsPanelProps = {
  resultSet: {
    allOrganizations: OrganizationSummary[];
    organizations: OrganizationSummary[];
    results: DiscoveryResultItem[];
  };
  filters: DiscoveryFilters;
  filterActions: DiscoveryFilterActions;
  /** Drop the intro and filters when a landing hero already owns them. */
  hideControls?: boolean;
  isLoading: boolean;
  onMobileViewToggle: () => void;
  onOpenGuide?: () => void;
  view: "list" | "map";
  selection: {
    focus: DiscoveryMapFocus;
    onFocus: (focus: DiscoveryMapFocus) => void;
    onSelect: (slug: string) => void;
  };
  viewer: {
    isAuthenticated: boolean;
    savedSlugs: string[];
  };
};

export type DiscoverySelection = ResultsPanelProps["selection"];
export type DiscoveryViewer = ResultsPanelProps["viewer"];
