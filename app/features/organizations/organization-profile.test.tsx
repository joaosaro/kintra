import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { organizationTestFixtures } from "~/lib/organizations/test-fixtures";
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
          <OrganizationProfile organization={organizationTestFixtures[0]} />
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

  it("renders an organization logo beside the organization identity", () => {
    const organization = {
      ...organizationTestFixtures[0],
      logoUrl: "https://example.test/rizoma-logo.png",
    };
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <OrganizationProfile organization={organization} />,
      },
    ]);
    render(<Stub initialEntries={["/"]} />);

    expect(
      screen.getByRole("img", { name: "Rizoma Cooperative logo" }),
    ).toHaveAttribute("src", organization.logoUrl);
  });
});
