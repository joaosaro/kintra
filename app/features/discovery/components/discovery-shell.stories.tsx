import "~/lib/i18n";

import { createMemoryRouter, RouterProvider } from "react-router";

import { vars } from "~/styles/theme.css";

import { DiscoveryShell } from "./discovery-shell";
import { mockDiscoveryPayload, mockFilters, mockOrganizations } from "../fixtures/mock-organizations";

import type { Meta, StoryObj } from "@storybook/react-vite";
import type { CSSProperties } from "react";
import type { DiscoveryPayload } from "~/lib/discovery/types";

function shellRouter(
  discovery: DiscoveryPayload,
  {
    isAuthenticated = false,
    savedSlugs = [],
    path = "/en",
    enableLandingHero = false,
  }: {
    isAuthenticated?: boolean;
    savedSlugs?: string[];
    path?: string;
    enableLandingHero?: boolean;
  } = {},
) {
  return createMemoryRouter(
    [
      {
        id: "root",
        path: "/:locale?",
        loader: () => ({ pendingOwnershipClaimCount: null, pendingReviewCount: null, user: null }),
        element: (
          <DiscoveryShell
            discovery={discovery}
            enableLandingHero={enableLandingHero}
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

/** Home landing: hero + search + category chips above the (wider) list + map. */
export const LandingHome: Story = {
  render: () => (
    <RouterProvider router={shellRouter(mockDiscoveryPayload, { enableLandingHero: true })} />
  ),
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

/**
 * Sober Cobalt skin — a muted navy + restrained steel-blue, desaturated
 * throughout. Applied by overriding the design-system CSS custom properties ON
 * THIS STORY ONLY (theme.css.ts is untouched). This previews how the real
 * layout would look under the palette before committing to it.
 */
const soberCobalt = {
  ink: "#1C2A42",
  muted: "#6B7589",
  paper: "#F3F5F8",
  white: "#FBFCFD",
  soft: "#E8ECF2",
  line: "rgba(28,42,66,0.12)",
  lineStrong: "rgba(28,42,66,0.18)",
  accent: "#3C5E92",
  accentStrong: "#2C476E",
  accentSoft: "#E6EBF3",
  overlap: "#17233A",
};

// "var(--x)" -> "--x", so we can set the real token values inline for the subtree.
const cssVarName = (ref: string) => ref.slice(4, -1);

const cobaltSkin: Record<string, string> = {
  [cssVarName(vars.color.ink)]: soberCobalt.ink,
  [cssVarName(vars.color.muted)]: soberCobalt.muted,
  [cssVarName(vars.color.paper)]: soberCobalt.paper,
  [cssVarName(vars.color.white)]: soberCobalt.white,
  [cssVarName(vars.color.soft)]: soberCobalt.soft,
  [cssVarName(vars.color.line)]: soberCobalt.line,
  [cssVarName(vars.color.lineStrong)]: soberCobalt.lineStrong,
  [cssVarName(vars.color.accent)]: soberCobalt.accent,
  [cssVarName(vars.color.accentStrong)]: soberCobalt.accentStrong,
  [cssVarName(vars.color.accentSoft)]: soberCobalt.accentSoft,
  [cssVarName(vars.color.overlap)]: soberCobalt.overlap,
  background: soberCobalt.paper,
  minHeight: "100vh",
};

export const CobaltSober: Story = {
  parameters: {
    backgrounds: { default: "cobalt", values: [{ name: "cobalt", value: soberCobalt.paper }] },
  },
  render: () => (
    <div style={cobaltSkin as CSSProperties}>
      <RouterProvider router={shellRouter(mockDiscoveryPayload)} />
    </div>
  ),
};
