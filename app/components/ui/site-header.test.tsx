import { fireEvent, render, screen, within } from "@testing-library/react";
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
      "/en/login?next=%2F",
    );
    expect(
      screen.getByRole("link", {
        name: "Contribute",
      }),
    ).toHaveAttribute(
      "href",
      "/en/login?next=%2Fen%2Fsubmissions%2Fnew",
    );
    expect(
      screen.queryByRole("link", { name: "For organizations" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("Add a community group or initiative"),
    ).not.toBeInTheDocument();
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
    ).toHaveAttribute("href", "/en/profile");
    expect(
      screen.getByRole("link", { name: "My submissions" }),
    ).toHaveAttribute("href", "/en/submissions");
    expect(
      screen.getByRole("link", {
        name: "Contribute",
      }),
    ).toHaveAttribute("href", "/en/submissions/new");
    expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
  });

  it("opens and closes the mobile navigation drawer", async () => {
    const Stub = createRoutesStub([
      {
        id: "root",
        path: "/",
        loader: () => ({ user: null }),
        Component: () => <SiteHeader mode="discovery" />,
      },
    ]);

    render(<Stub initialEntries={["/"]} />);

    const menu = await screen.findByRole("button", { name: "Menu" });
    expect(menu).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(menu);

    expect(menu).toHaveAttribute("aria-expanded", "true");
    const drawer = screen.getByRole("dialog", {
      name: "Mobile navigation",
    });
    expect(drawer).toBeVisible();
    expect(within(drawer).getByRole("link", { name: "Map" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(menu).toHaveAttribute("aria-expanded", "false");
  });

  it("shows authenticated account actions in the mobile drawer", async () => {
    const Stub = createRoutesStub([
      {
        id: "root",
        path: "/submissions",
        loader: () => ({
          user: {
            avatarUrl: null,
            email: "joao@example.com",
            id: "user-1",
            name: "Joao Saro",
            role: "admin",
          },
        }),
        Component: () => <SiteHeader mode="profile" />,
      },
    ]);

    render(<Stub initialEntries={["/submissions"]} />);
    fireEvent.click(await screen.findByRole("button", { name: "Menu" }));

    const drawer = screen.getByRole("dialog", { name: "Mobile navigation" });
    expect(within(drawer).getByRole("link", { name: "View profile" })).toBeVisible();
    expect(
      within(drawer).getByRole("link", { name: "My submissions" }),
    ).toHaveAttribute("aria-current", "page");
    expect(within(drawer).getByRole("button", { name: "Sign out" })).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Close menu" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
