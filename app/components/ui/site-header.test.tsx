import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import { SiteHeader } from "./site-header";

describe("SiteHeader", () => {
  it("exposes navigation and account controls", () => {
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <SiteHeader mode="discovery" />,
      },
    ]);

    render(<Stub initialEntries={["/"]} />);

    expect(screen.getByRole("link", { name: "Kintra home" })).toBeVisible();
    expect(
      screen.getByRole("navigation", { name: "Main navigation" }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/login?next=%2F",
    );
  });

  it("links signed-in users to their profile and preserves sign out", async () => {
    const Stub = createRoutesStub([
      {
        id: "root",
        path: "/",
        loader: () => ({
          user: {
            avatarUrl: null,
            email: "joao@example.com",
            id: "user-1",
            name: "Joao Saro",
            role: "admin",
          },
        }),
        Component: () => <SiteHeader mode="discovery" />,
      },
    ]);

    render(<Stub initialEntries={["/"]} />);

    expect(
      await screen.findByRole("link", { name: "View profile" }),
    ).toHaveAttribute("href", "/profile");
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
  });
});
