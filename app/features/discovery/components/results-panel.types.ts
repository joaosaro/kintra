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
  isLoading: boolean;
  onMobileViewToggle: () => void;
  onOpenGuide?: () => void;
  onSortChange: (sort: "nearby" | "recent") => void;
  sort: "nearby" | "recent";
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
