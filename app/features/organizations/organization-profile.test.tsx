import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { organizationFixtures } from "~/lib/organizations/fixtures";
import { OrganizationProfile } from "./components/organization-profile";

vi.mock("~/features/discovery/components/discovery-map", () => ({
  DiscoveryMap: () => <div aria-label="Map of Lisbon" />,
}));

describe("OrganizationProfile", () => {
  it("renders practical information and participation options", () => {
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => (
          <OrganizationProfile organization={organizationFixtures[0]} />
        ),
      },
    ]);
    render(<Stub initialEntries={["/"]} />);

    expect(
      screen.getByRole("heading", { name: "Rizoma Cooperative" }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "Practical information" }),
    ).toBeVisible();
    expect(screen.getByRole("heading", { name: "How to help" })).toBeVisible();
  });
});
