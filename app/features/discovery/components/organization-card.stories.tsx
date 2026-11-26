import "~/lib/i18n";

import { createMemoryRouter, RouterProvider } from "react-router";

import { OrganizationCard } from "./organization-card";
import { mockOrganizations } from "../fixtures/mock-organizations";

import type { DiscoverySelection, DiscoveryViewer } from "./results-panel.types";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { OrganizationSummary } from "~/lib/organizations/types";

const anonViewer: DiscoveryViewer = { isAuthenticated: false, savedSlugs: [] };
const baseSelection: DiscoverySelection = {
  focus: { type: "none" },
  mappableUmbrellaIds: new Set<string>(),
  onFocus: () => {},
  onSelect: () => {},
};

function toItem(org: OrganizationSummary) {
  return {
    type: "space" as const,
    organization: org,
    umbrellaContext: null,
    rankReason: "filter_match" as const,
    isExplicitUmbrellaMatch: false,
  };
}

function CardStory({
  org = mockOrganizations[0],
  selected = false,
  viewer = anonViewer,
  isInitiativeMode = false,
}: {
  org?: OrganizationSummary;
  selected?: boolean;
  viewer?: DiscoveryViewer;
  isInitiativeMode?: boolean;
}) {
  const selection: DiscoverySelection = selected
    ? { ...baseSelection, focus: { type: "space", slug: org.slug } }
    : baseSelection;

  const router = createMemoryRouter(
    [
      {
        path: "/:locale?",
        element: (
          <div style={{ width: 460, maxWidth: "92vw" }}>
            <OrganizationCard
              item={toItem(org)}
              selection={selection}
              viewer={viewer}
              isInitiativeMode={isInitiativeMode}
            />
          </div>
        ),
      },
    ],
    { initialEntries: ["/en"] },
  );

  return <RouterProvider router={router} />;
}

const meta = {
  title: "Discovery/Organization Card",
  parameters: {
    layout: "padded",
    backgrounds: { default: "paper", values: [{ name: "paper", value: "#FDFDFC" }] },
  },
} satisfies Meta;

export default meta;

type Story = StoryObj;

export const Default: Story = {
  render: () => <CardStory org={mockOrganizations[0]} />,
};

export const Selected: Story = {
  render: () => <CardStory org={mockOrganizations[1]} selected />,
};

export const Saved: Story = {
  render: () => (
    <CardStory
      org={mockOrganizations[2]}
      viewer={{ isAuthenticated: true, savedSlugs: [mockOrganizations[2].slug] }}
    />
  ),
};

export const Initiative: Story = {
  render: () => <CardStory org={mockOrganizations[3]} isInitiativeMode />,
};

export const List: Story = {
  render: () => {
    const router = createMemoryRouter(
      [
        {
          path: "/:locale?",
          element: (
            <div
              style={{
                width: 460,
                maxWidth: "92vw",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              {mockOrganizations.map((org) => (
                <OrganizationCard
                  key={org.id}
                  item={toItem(org)}
                  selection={baseSelection}
                  viewer={anonViewer}
                  isInitiativeMode={false}
                />
              ))}
            </div>
          ),
        },
      ],
      { initialEntries: ["/en"] },
    );

    return <RouterProvider router={router} />;
  },
};
