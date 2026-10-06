import "~/lib/i18n";

import { createMemoryRouter, RouterProvider } from "react-router";

import {
  mockDiscoveryPayload,
  mockFilters,
  mockOrganizations,
} from "../fixtures/mock-organizations";
import { DiscoveryShell } from "./discovery-shell";

import type { Meta, StoryObj } from "@storybook/react-vite";
import type { DiscoveryPayload } from "~/lib/discovery/types";

function shellRouter(
  discovery: DiscoveryPayload,
  {
    isAuthenticated = false,
    savedSlugs = [],
    path = "/en",
  }: { isAuthenticated?: boolean; savedSlugs?: string[]; path?: string } = {},
) {
  return createMemoryRouter(
    [
      {
        id: "root",
        path: "/:locale?",
        loader: () => ({
          pendingOwnershipClaimCount: null,
          pendingReviewCount: null,
          pendingTeamJoinRequestCount: null,
          user: null,
        }),
        element: (
          <DiscoveryShell
            discovery={discovery}
            isAuthenticated={isAuthenticated}
            savedSlugs={savedSlugs}
          />
        ),
      },
    ],
    { initialEntries: [path] },
  );
}

const meta = {
  title: "Layout/Discovery Shell",
  parameters: { layout: "fullscreen" },
} satisfies Meta;

export default meta;
type Story = StoryObj;

export const AnonymousUser: Story = {
  render: () => <RouterProvider router={shellRouter(mockDiscoveryPayload)} />,
};

export const AuthenticatedUser: Story = {
  render: () => (
    <RouterProvider
      router={shellRouter(mockDiscoveryPayload, {
        isAuthenticated: true,
        savedSlugs: ["cooperativa-campo-pequeno"],
      })}
    />
  ),
};

export const EmptyResults: Story = {
  render: () => {
    const emptyPayload: DiscoveryPayload = {
      filters: mockFilters,
      intent: "generic",
      organizations: [],
      results: [],
      focus: { type: "none" },
    };

    return <RouterProvider router={shellRouter(emptyPayload)} />;
  },
};

export const WithActiveFilters: Story = {
  render: () => {
    const filtered = mockOrganizations.filter((o) => o.primaryCategory === "food");
    const filteredPayload: DiscoveryPayload = {
      filters: { ...mockFilters, category: "food" },
      intent: "generic",
      organizations: filtered,
      results: filtered.map((org) => ({
        type: "space" as const,
        organization: org,
        umbrellaContext: null,
        rankReason: "filter_match" as const,
      })),
      focus: { type: "none" },
    };

    return <RouterProvider router={shellRouter(filteredPayload)} />;
  },
};

export const InitiativeMode: Story = {
  render: () => {
    const initiatives = mockOrganizations.filter((o) => o.organizationType === "initiative");
    const initiativePayload: DiscoveryPayload = {
      filters: { ...mockFilters, organizationType: "initiative" },
      intent: "generic",
      organizations: initiatives,
      results: initiatives.map((org) => ({
        type: "space" as const,
        organization: org,
        umbrellaContext: null,
        rankReason: "filter_match" as const,
      })),
      focus: { type: "none" },
    };

    return <RouterProvider router={shellRouter(initiativePayload)} />;
  },
};
