import { fireEvent, render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it, vi } from "vitest";

import type { OrganizationSummary } from "~/lib/organizations/types";
import { DiscoveryShell } from "./components/discovery-shell";

vi.mock("./components/discovery-map", () => ({
  DiscoveryMap: ({
    selectedOrganization,
  }: {
    selectedOrganization: { name: string } | null;
  }) => (
    <section aria-label="Map of Lisbon" data-testid="map-selection">
      {selectedOrganization?.name}
    </section>
  ),
}));

const mockOrganizations: OrganizationSummary[] = [
  {
    slug: "rizoma-cooperative",
    name: "Rizoma Cooperative",
    primaryCategory: "food",
    categories: ["Food", "Community"],
    neighborhood: "Arroios",
    city: "Lisbon",
    shortDescription: "Community kitchen and cooperative grocery.",
    location: { latitude: 38.7303, longitude: -9.1328 },
  },
  {
    slug: "bike-workshop",
    name: "Bike Workshop",
    primaryCategory: "mobility",
    categories: ["Mobility"],
    neighborhood: "Anjos",
    city: "Lisbon",
    shortDescription: "Promoting sustainable urban mobility.",
    location: { latitude: 38.7266, longitude: -9.1354 },
  },
];

describe("DiscoveryShell", () => {
  it("filters results and synchronizes selection", () => {
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <DiscoveryShell organizations={mockOrganizations} isAuthenticated={false} />,
      },
    ]);

    render(<Stub initialEntries={["/"]} />);
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "Rizoma" },
    });

    expect(screen.getByRole("link", { name: "Rizoma Cooperative" })).toBeVisible();
    expect(
      screen.queryByRole("link", { name: "Bike Workshop" }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Select Rizoma Cooperative" }),
    );
    expect(screen.getByTestId("map-selection")).toHaveTextContent(
      "Rizoma Cooperative",
    );
  });

  it("provides named search, map, and results regions", () => {
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <DiscoveryShell organizations={mockOrganizations} isAuthenticated={false} />
        ),
      },
    ]);

    render(<Stub initialEntries={["/"]} />);

    expect(
      screen.getByRole("search", { name: "Discover organizations" }),
    ).toBeVisible();
    expect(
      screen.getByRole("region", { name: "Map of Lisbon" }),
    ).toBeVisible();
    expect(
      screen.getByRole("complementary", { name: "Organization results" }),
    ).toBeVisible();
  });
});
