import type { DiscoveryFilterActions } from "../hooks/use-discovery-filters";
import type {
  DiscoveryFilters,
  DiscoveryMapFocus,
  DiscoveryResultItem,
} from "~/lib/discovery/types";
import type { OrganizationSummary } from "~/lib/organizations/types";

export type ResultsPanelProps = {
  resultSet: {
    /** Every directory entry, for filter options; empty until the index loads. */
    allOrganizations: OrganizationSummary[];
    directorySize: number;
    /** Entries matching the filters, before umbrella grouping. */
    organizationsCount: number;
    pagination: DiscoveryPagination;
    /** Visible result rows (the current "Show more" pages). */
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

export type DiscoveryPagination = {
  hasMore: boolean;
  /** `?page=N+1`, so "Show more" also works without JavaScript. */
  nextPageHref: string;
  /** Extends the list in place; when absent the link navigates. */
  onShowMore?: () => void;
};

export type DiscoverySelection = ResultsPanelProps["selection"];
export type DiscoveryViewer = ResultsPanelProps["viewer"];
