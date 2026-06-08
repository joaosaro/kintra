# Public Discovery Design Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the approved Kintra POC discovery and organization-profile designs in the production React Router application with responsive, accessible components and a real Leaflet map surface.

**Architecture:** Keep route modules thin and compose focused feature modules under `app/features/discovery` and `app/features/organizations`. Use a small fixture-backed repository interface so the public UI can ship and be verified before the separate Supabase schema plan replaces the data source. Load Leaflet only in the browser, render bundled Natural Earth geometry plus application-owned organization markers, and keep all styling in colocated vanilla-extract files.

**Tech Stack:** React Router 7.17 Framework Mode with SSR, React 19, TypeScript, vanilla-extract, Leaflet 1.9.4, Natural Earth geometry through `world-atlas`, `topojson-client`, Vitest, Testing Library, and jsdom.

---

## Scope

This plan includes:

- The map-first Lisbon discovery page
- Search and category filtering over fixture data
- Synchronized result selection and map marker selection
- Responsive desktop, tablet, and mobile layouts
- Public organization profile pages
- Shared visual tokens, category glyphs, controls, and header
- Leaflet with bundled Natural Earth geometry and no external tile provider
- Route, component, map lifecycle, and accessibility tests

This plan intentionally excludes:

- Supabase database migrations and RLS
- Authentication
- Persisted saved organizations
- Community submissions and moderation
- Newsletter delivery
- Organization self-service

Those are independent subsystems and require separate implementation plans.

## Design Direction

**Visual thesis:** A calm civic atlas with warm paper surfaces, restrained category color, editorial typography, and the map as the dominant workspace.

**Content plan:** Persistent Kintra header, map/list discovery workspace, contextual organization preview, detailed organization profile, practical information, activities, participation options, and nearby recommendations.

**Interaction thesis:**

1. Result and marker selection share one selected organization state.
2. The organization preview enters with a short opacity-and-translate transition and never obscures essential map controls.
3. Mobile uses a full map followed by a readable results surface; profile actions become full-width without horizontal overflow.

## File Structure

```text
app/
  components/
    icons.tsx
    ui/
      category-mark.css.ts
      category-mark.tsx
      controls.css.ts
      controls.tsx
      site-header.css.ts
      site-header.tsx
  features/
    discovery/
      components/
        discovery-map.css.ts
        discovery-map.tsx
        discovery-shell.css.ts
        discovery-shell.tsx
        organization-preview.css.ts
        organization-preview.tsx
        results-panel.css.ts
        results-panel.tsx
      hooks/
        use-leaflet-map.test.ts
        use-leaflet-map.ts
      discovery.test.tsx
    organizations/
      components/
        organization-profile.css.ts
        organization-profile.tsx
      organization-profile.test.tsx
  lib/
    organizations/
      fixtures.ts
      organizations.test.ts
      organizations.ts
      types.ts
  routes/
    home.css.ts
    home.tsx
    organizations.$slug.css.ts
    organizations.$slug.tsx
  styles/
    global.css.ts
    theme.css.ts
  test/
    setup.ts
vitest.config.ts
```

The large POC files `app/components/kintra-ui.tsx` and `app/app.css` are reference material only. Do not copy them into the production repository.

### Task 1: Add Test and Map Dependencies

**Files:**
- Modify: `package.json`
- Modify: `package-lock.json`
- Create: `vitest.config.ts`
- Create: `app/test/setup.ts`

- [ ] **Step 1: Install runtime and test dependencies**

Run:

```bash
npm install leaflet@1.9.4 topojson-client world-atlas
npm install --save-dev @types/leaflet @types/topojson-client @testing-library/jest-dom @testing-library/react jsdom vite-tsconfig-paths vitest
```

Expected: `package.json` contains Leaflet and geography packages under
`dependencies`, and testing packages under `devDependencies`.

- [ ] **Step 2: Add test scripts**

Add to `package.json`:

```json
{
  "scripts": {
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

- [ ] **Step 3: Configure Vitest**

Create `vitest.config.ts`:

```ts
import { vanillaExtractPlugin } from "@vanilla-extract/vite-plugin";
import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [vanillaExtractPlugin(), tsconfigPaths()],
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: ["./app/test/setup.ts"],
  },
});
```

- [ ] **Step 4: Add the shared test setup**

Create `app/test/setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
```

- [ ] **Step 5: Run the empty suite**

Run:

```bash
npm test
```

Expected: PASS with no test files found or an empty successful suite, depending
on the installed Vitest version.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json vitest.config.ts app/test/setup.ts
git commit -m "test: add frontend test foundation"
```

### Task 2: Establish Product Types and Fixture Repository

**Files:**
- Create: `app/lib/organizations/types.ts`
- Create: `app/lib/organizations/fixtures.ts`
- Create: `app/lib/organizations/organizations.ts`
- Create: `app/lib/organizations/organizations.test.ts`

- [ ] **Step 1: Write repository behavior tests**

Create `app/lib/organizations/organizations.test.ts`:

```ts
import { describe, expect, it } from "vitest";

import {
  getOrganizationBySlug,
  listOrganizations,
} from "./organizations";

describe("organization repository", () => {
  it("returns only organizations matching search and category", async () => {
    const result = await listOrganizations({
      category: "food",
      query: "rizoma",
    });

    expect(result.map((item) => item.slug)).toEqual(["rizoma-cooperative"]);
  });

  it("returns an organization by public slug", async () => {
    const result = await getOrganizationBySlug("rizoma-cooperative");

    expect(result?.name).toBe("Rizoma Cooperative");
    expect(result?.location.latitude).toBeTypeOf("number");
    expect(result?.location.longitude).toBeTypeOf("number");
  });

  it("returns null for an unknown slug", async () => {
    await expect(getOrganizationBySlug("missing")).resolves.toBeNull();
  });
});
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```bash
npm test -- app/lib/organizations/organizations.test.ts
```

Expected: FAIL because the repository modules do not exist.

- [ ] **Step 3: Define the public UI types**

Create `app/lib/organizations/types.ts` with:

```ts
export type CategoryKey =
  | "food"
  | "culture"
  | "environment"
  | "housing"
  | "education"
  | "mobility"
  | "health"
  | "other";

export type OrganizationSummary = {
  slug: string;
  name: string;
  primaryCategory: CategoryKey;
  categories: string[];
  neighborhood: string;
  city: string;
  shortDescription: string;
  distanceLabel: string;
  location: {
    latitude: number;
    longitude: number;
  };
};

export type OrganizationDetail = OrganizationSummary & {
  acronym: string;
  description: string;
  activityLabel: string;
  hoursLabel: string;
  address: string;
  postalCode: string;
  websiteUrl: string;
  email: string;
  phone: string;
  tags: string[];
  quote: string;
  activities: Array<{
    id: string;
    dateLabel: string;
    timeLabel: string;
    title: string;
    description: string;
    imageTone: "brunch" | "jars" | "clothes";
  }>;
  supportOptions: Array<{
    id: string;
    title: string;
    description: string;
    category: CategoryKey;
  }>;
  recommendations: OrganizationSummary[];
};

export type OrganizationFilters = {
  query?: string;
  category?: CategoryKey | "all";
};
```

- [ ] **Step 4: Add Lisbon fixtures with real coordinates**

Create `app/lib/organizations/fixtures.ts`.

Add the six POC organizations with these Lisbon coordinates:

```ts
const lisbonCoordinates = {
  "rizoma-cooperative": { latitude: 38.7303, longitude: -9.1328 },
  "machine-cultural-association": { latitude: 38.7349, longitude: -9.1087 },
  "tide-of-change": { latitude: 38.7038, longitude: -9.1782 },
  "penha-collective": { latitude: 38.7284, longitude: -9.1261 },
  "hope-garden": { latitude: 38.7167, longitude: -9.1652 },
  "bike-workshop": { latitude: 38.7266, longitude: -9.1354 },
} as const;
```

Preserve the names, descriptions, contact details, activities, support
options, and recommendations from `kintra-poc/app/lib/kintra-data.ts`. Export:

```ts
export const categories = [
  { key: "food", label: "Food", tone: "#c4dfb5", text: "#3e7c38" },
  { key: "culture", label: "Art and Culture", tone: "#f5b29e", text: "#b94f34" },
  { key: "environment", label: "Environment", tone: "#a9cfdd", text: "#246d80" },
  { key: "housing", label: "Housing", tone: "#f4cd67", text: "#805900" },
  { key: "education", label: "Education", tone: "#c9abe9", text: "#664299" },
  { key: "mobility", label: "Mobility", tone: "#bfd9b7", text: "#3d7042" },
  { key: "health", label: "Health", tone: "#ea82a5", text: "#9d294f" },
  { key: "other", label: "Other", tone: "#c9bdcd", text: "#625867" },
] as const;
```

Use `38.7223, -9.1393` as the Lisbon map center and assign each organization a
nearby distinct coordinate suitable for marker interaction.

- [ ] **Step 5: Implement the async repository boundary**

Create `app/lib/organizations/organizations.ts`:

```ts
import { organizationFixtures } from "./fixtures";
import type {
  OrganizationDetail,
  OrganizationFilters,
  OrganizationSummary,
} from "./types";

export async function listOrganizations(
  filters: OrganizationFilters = {},
): Promise<OrganizationSummary[]> {
  const query = filters.query?.trim().toLocaleLowerCase() ?? "";
  const category = filters.category ?? "all";

  return organizationFixtures.filter((organization) => {
    const matchesCategory =
      category === "all" || organization.primaryCategory === category;
    const searchable = [
      organization.name,
      organization.neighborhood,
      organization.shortDescription,
      ...organization.categories,
    ]
      .join(" ")
      .toLocaleLowerCase();

    return matchesCategory && (!query || searchable.includes(query));
  });
}

export async function getOrganizationBySlug(
  slug: string,
): Promise<OrganizationDetail | null> {
  return (
    organizationFixtures.find((organization) => organization.slug === slug) ??
    null
  );
}
```

- [ ] **Step 6: Run the repository test**

Run:

```bash
npm test -- app/lib/organizations/organizations.test.ts
```

Expected: PASS, 3 tests.

- [ ] **Step 7: Commit**

```bash
git add app/lib/organizations
git commit -m "feat: add organization fixture repository"
```

### Task 3: Build the Shared Visual System

**Files:**
- Create: `app/styles/theme.css.ts`
- Modify: `app/styles/global.css.ts`
- Create: `app/components/icons.tsx`
- Create: `app/components/ui/category-mark.tsx`
- Create: `app/components/ui/category-mark.css.ts`
- Create: `app/components/ui/controls.tsx`
- Create: `app/components/ui/controls.css.ts`
- Create: `app/components/ui/site-header.tsx`
- Create: `app/components/ui/site-header.css.ts`
- Create: `app/components/ui/site-header.test.tsx`

- [ ] **Step 1: Write the header accessibility test**

Create `app/components/ui/site-header.test.tsx`:

```tsx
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
    expect(screen.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Account" })).toBeVisible();
  });
});
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```bash
npm test -- app/components/ui/site-header.test.tsx
```

Expected: FAIL because `SiteHeader` does not exist.

- [ ] **Step 3: Add theme contracts**

Create `app/styles/theme.css.ts` using `createGlobalTheme`:

```ts
import { createGlobalTheme } from "@vanilla-extract/css";

export const vars = createGlobalTheme(":root", {
  color: {
    ink: "#111827",
    muted: "#667085",
    paper: "#fffdfa",
    soft: "#f6f4ef",
    line: "rgba(17, 24, 39, 0.12)",
    lineStrong: "rgba(17, 24, 39, 0.18)",
    positive: "#3e7c38",
  },
  radius: {
    control: "8px",
    round: "999px",
  },
  shadow: {
    floating: "0 18px 50px rgba(17, 24, 39, 0.12)",
  },
  space: {
    xs: "4px",
    sm: "8px",
    md: "16px",
    lg: "24px",
    xl: "40px",
  },
});
```

Import `theme.css.ts` from `global.css.ts` and replace the scaffold background
with the POC's warm paper treatment. Add global focus-visible styles and a
`prefers-reduced-motion` rule.

- [ ] **Step 4: Extract icon and category primitives**

Move the POC SVG paths into `app/components/icons.tsx` as one typed `Icon`
component. Implement `CategoryMark` with category colors exposed through CSS
variables and an explicit accessible label when used outside text.

- [ ] **Step 5: Implement shared controls and header**

Build:

- `ControlButton`
- `SearchField`
- `BookmarkButton`
- `PrimaryButtonLink`
- `SiteHeader`

The discovery header shows logo, tagline, About, For organizations, Saved, and
account controls. The profile header shows city/search controls plus Map and
Explore links. At `900px`, hide secondary links and preserve logo, Saved, and
Account.

- [ ] **Step 6: Run the header test**

Run:

```bash
npm test -- app/components/ui/site-header.test.tsx
```

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add app/styles app/components
git commit -m "feat: add Kintra visual system"
```

### Task 4: Implement the Browser-Only Leaflet Map

**Files:**
- Create: `app/features/discovery/hooks/use-leaflet-map.ts`
- Create: `app/features/discovery/hooks/use-leaflet-map.test.ts`
- Create: `app/features/discovery/components/discovery-map.tsx`
- Create: `app/features/discovery/components/discovery-map.css.ts`

- [ ] **Step 1: Write the map lifecycle test**

Create `app/features/discovery/hooks/use-leaflet-map.test.ts` with a hoisted
Leaflet module mock that verifies:

```ts
it("does not report readiness before Leaflet registers click handling", async () => {
  const { resolveLeaflet, mapOn } = renderLeafletHarness({
    selectedSlug: "rizoma-cooperative",
  });

  expect(screen.getByRole("status")).toHaveTextContent("loading");
  resolveLeaflet();

  await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("ready"));
  expect(mapOn).toHaveBeenCalledWith("click", expect.any(Function));
});

it("updates marker selection without recreating the map", async () => {
  const harness = renderLeafletHarness({
    selectedSlug: "rizoma-cooperative",
  });
  harness.resolveLeaflet();
  await waitFor(() => expect(harness.createMap).toHaveBeenCalledTimes(1));

  harness.rerenderWithSelection("bike-workshop");

  expect(harness.createMap).toHaveBeenCalledTimes(1);
  expect(harness.markerFor("bike-workshop").setStyle).toHaveBeenCalledWith(
    expect.objectContaining({ weight: 4 }),
  );
});
```

Follow the tested AtlasGuess invariant: the map is not interactive until the
click handler has been attached.

The test file must define `renderLeafletHarness`, `resolveLeaflet`,
`rerenderWithSelection`, and `markerFor` in the same file using a hoisted
`vi.mock("leaflet")`. Copy the mock shape from
`atlasguess/src/features/game/components/MapView.test.tsx`, retaining only
`map`, `geoJSON`, `circleMarker`, `latLngBounds`, and their methods used by this
hook.

- [ ] **Step 2: Run the test and verify RED**

Run:

```bash
npm test -- app/features/discovery/hooks/use-leaflet-map.test.ts
```

Expected: FAIL because the hook does not exist.

- [ ] **Step 3: Implement `useLeafletMap`**

The hook accepts:

```ts
type UseLeafletMapOptions = {
  organizations: OrganizationSummary[];
  selectedSlug: string | null;
  onSelect: (slug: string) => void;
  center: [number, number];
  zoom: number;
};
```

Implementation requirements:

- Dynamically import `leaflet`, `topojson-client`, and
  `world-atlas/countries-110m.json`
- Create the map once
- Render Natural Earth land and boundary GeoJSON without tiles
- Create application-owned circle markers using category colors
- Call `onSelect` with the marker's organization slug
- Update selected marker style without recreating the map
- Fit Lisbon marker bounds after initialization
- Remove the map and listeners on unmount
- Expose `{ mapElementRef, isReady }`

- [ ] **Step 4: Implement `DiscoveryMap`**

The component renders:

```tsx
<section aria-label="Map of Lisbon">
  <div ref={mapElementRef} />
  {!isReady && <p role="status">Loading map...</p>}
  <button type="button">Search this area</button>
  {selectedOrganization && <OrganizationPreview />}
</section>
```

Import `leaflet/dist/leaflet.css` only from this browser-rendered component.
Use vanilla-extract for height, overlay placement, loading treatment, and
responsive preview constraints.

At `1280px`, cap the preview width and reserve enough right space for controls.
At `620px`, place the preview inside the viewport with a maximum height and
scrolling content. Do not allow text to compress below `260px`.

- [ ] **Step 5: Run the hook tests**

Run:

```bash
npm test -- app/features/discovery/hooks/use-leaflet-map.test.ts
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add app/features/discovery
git commit -m "feat: add Leaflet discovery map"
```

### Task 5: Build the Discovery Workspace

**Files:**
- Create: `app/features/discovery/components/results-panel.tsx`
- Create: `app/features/discovery/components/results-panel.css.ts`
- Create: `app/features/discovery/components/organization-preview.tsx`
- Create: `app/features/discovery/components/organization-preview.css.ts`
- Create: `app/features/discovery/components/discovery-shell.tsx`
- Create: `app/features/discovery/components/discovery-shell.css.ts`
- Create: `app/features/discovery/discovery.test.tsx`
- Modify: `app/routes/home.tsx`
- Modify: `app/routes/home.css.ts`

- [ ] **Step 1: Write the discovery behavior test**

Create `app/features/discovery/discovery.test.tsx`:

```tsx
import { fireEvent, render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it, vi } from "vitest";

import { DiscoveryShell } from "./components/discovery-shell";
import { organizationFixtures } from "~/lib/organizations/fixtures";

vi.mock("./components/discovery-map", () => ({
  DiscoveryMap: ({
    selectedOrganization,
  }: {
    selectedOrganization: { name: string } | null;
  }) => <div data-testid="map-selection">{selectedOrganization?.name}</div>,
}));

describe("DiscoveryShell", () => {
  it("filters results and synchronizes selection", () => {
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <DiscoveryShell organizations={organizationFixtures} />,
      },
    ]);

    render(<Stub initialEntries={["/"]} />);

    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "Rizoma" },
    });

    expect(screen.getByRole("link", { name: "Rizoma Cooperative" })).toBeVisible();
    expect(screen.queryByRole("link", { name: "Bike Workshop" })).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", { name: "Select Rizoma Cooperative" }),
    );
    expect(screen.getByTestId("map-selection")).toHaveTextContent("Rizoma Cooperative");
  });
});
```

Keep result selection separate from profile navigation: the organization name
link navigates, while each row includes a button named
`Select ${organization.name}` that updates map selection.

- [ ] **Step 2: Run the test and verify RED**

Run:

```bash
npm test -- app/features/discovery/discovery.test.tsx
```

Expected: FAIL because `DiscoveryShell` does not exist.

- [ ] **Step 3: Build the results panel**

Implement the POC's:

- City control
- Category control
- Search input
- Result count and sort label
- Category mark
- Organization name, neighborhood, categories, and description
- Bookmark control as a non-persisted disabled or explanatory action

Use controlled search and category values. Filter the loader-provided
organizations in the client for this phase. Keep the repository interface
async so the later Supabase plan can move filtering server-side.

- [ ] **Step 4: Build the preview and shell**

`DiscoveryShell` owns:

```ts
const [query, setQuery] = useState("");
const [category, setCategory] = useState<CategoryKey | "all">("all");
const [selectedSlug, setSelectedSlug] = useState(
  organizations[0]?.slug ?? null,
);
```

Derive filtered results with `useMemo`. If the selected organization is
filtered out, select the first remaining result or `null`.

Desktop layout:

- Header: `92px`
- Results: `minmax(360px, 40vw)`
- Map: remaining width
- Footer content should not reduce the primary map viewport

Mobile layout:

- Header
- Map first, minimum `calc(100svh - header height)`
- Preview constrained inside the map
- Search controls and results below
- No horizontal page overflow

- [ ] **Step 5: Replace the scaffold home route**

Implement the loader:

```ts
export async function loader() {
  return {
    organizations: await listOrganizations(),
  };
}
```

Render `<DiscoveryShell organizations={loaderData.organizations} />` and update
metadata to:

```ts
[
  { title: "Kintra - Local communities and initiatives" },
  {
    name: "description",
    content:
      "Explore associations, cooperatives, collectives, and community spaces in Lisbon.",
  },
]
```

- [ ] **Step 6: Run discovery tests**

Run:

```bash
npm test -- app/features/discovery/discovery.test.tsx
```

Expected: PASS.

- [ ] **Step 7: Commit**

```bash
git add app/features/discovery app/routes/home.tsx app/routes/home.css.ts
git commit -m "feat: build public discovery workspace"
```

### Task 6: Build the Organization Profile Route

**Files:**
- Modify: `app/routes.ts`
- Create: `app/routes/organizations.$slug.tsx`
- Create: `app/routes/organizations.$slug.css.ts`
- Create: `app/features/organizations/components/organization-profile.tsx`
- Create: `app/features/organizations/components/organization-profile.css.ts`
- Create: `app/features/organizations/organization-profile.test.tsx`

- [ ] **Step 1: Write profile route tests**

Create `app/features/organizations/organization-profile.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import { OrganizationProfile } from "./components/organization-profile";
import { organizationFixtures } from "~/lib/organizations/fixtures";

describe("OrganizationProfile", () => {
  it("renders practical information and participation options", () => {
    render(<OrganizationProfile organization={organizationFixtures[0]} />);

    expect(
      screen.getByRole("heading", { name: "Rizoma Cooperative" }),
    ).toBeVisible();
    expect(screen.getByRole("heading", { name: "Practical information" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "How to help" })).toBeVisible();
  });
});
```

Add a route-level test that calls the loader with an unknown slug and expects a
404 `Response`.

- [ ] **Step 2: Run the tests and verify RED**

Run:

```bash
npm test -- app/features/organizations/organization-profile.test.tsx
```

Expected: FAIL because the profile component does not exist.

- [ ] **Step 3: Add the route**

Update `app/routes.ts`:

```ts
import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("organizations/:slug", "routes/organizations.$slug.tsx"),
] satisfies RouteConfig;
```

Implement the loader:

```ts
export async function loader({ params }: Route.LoaderArgs) {
  const organization = await getOrganizationBySlug(params.slug);

  if (!organization) {
    throw new Response("Organization not found", { status: 404 });
  }

  return { organization };
}
```

Generate title and description from loader data.

- [ ] **Step 4: Build the profile composition**

Implement these approved POC sections:

- Back to results
- Category, title, neighborhood, distance, description, and activity state
- Large venue visual
- Save and Share controls as non-persisted UI
- About and tag list
- Practical information
- Compact Leaflet map
- Featured activities
- Community quote and member summary
- How to help
- Nearby recommendations

Do not include empty POC tabs such as Reviews, Photos, Resources, or Community
unless the page has matching sections. Use only working anchor links.

At desktop widths, use a primary content column and secondary map/support
column. At `1180px`, move the side content below the primary column. At
`620px`, all actions become full width and the page must satisfy:

```ts
document.documentElement.scrollWidth === window.innerWidth
```

- [ ] **Step 5: Run profile tests**

Run:

```bash
npm test -- app/features/organizations/organization-profile.test.tsx
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add app/routes.ts app/routes/organizations.$slug.tsx app/routes/organizations.$slug.css.ts app/features/organizations
git commit -m "feat: add organization profile experience"
```

### Task 7: Add Motion, Accessibility, and Responsive Regression Coverage

**Files:**
- Modify: `app/features/discovery/components/discovery-shell.css.ts`
- Modify: `app/features/discovery/components/organization-preview.css.ts`
- Modify: `app/features/organizations/components/organization-profile.css.ts`
- Modify: `app/styles/global.css.ts`
- Create: `app/features/discovery/responsive.test.tsx`

- [ ] **Step 1: Write accessibility and semantics checks**

Create `app/features/discovery/responsive.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import { describe, expect, it } from "vitest";

import { DiscoveryShell } from "./components/discovery-shell";
import { organizationFixtures } from "~/lib/organizations/fixtures";

describe("discovery accessibility", () => {
  it("provides named search, filters, map, and results regions", () => {
    const Stub = createRoutesStub([
      {
        path: "/",
        Component: () => <DiscoveryShell organizations={organizationFixtures} />,
      },
    ]);

    render(<Stub initialEntries={["/"]} />);

    expect(screen.getByRole("search")).toHaveAccessibleName("Discover organizations");
    expect(screen.getByRole("region", { name: "Map of Lisbon" })).toBeVisible();
    expect(screen.getByRole("region", { name: "Organization results" })).toBeVisible();
  });
});
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```bash
npm test -- app/features/discovery/responsive.test.tsx
```

Expected: FAIL until landmark names are complete.

- [ ] **Step 3: Add restrained motion**

Implement:

- Staggered result entry using a CSS custom property for index
- Preview opacity and `translateY(8px)` entrance
- Marker hover/selection scale handled by Leaflet path options or marker element
- `prefers-reduced-motion: reduce` disables all nonessential transitions

Do not animate map panning on initial load when reduced motion is enabled.

- [ ] **Step 4: Fix known POC responsive defects**

Verify in styles:

- Preview copy cannot collapse into a narrow unreadable column at `1280px`
- Mobile profile uses `min-width: 0` on every grid child
- Long organization names wrap
- Tabs or section navigation scroll inside their own container
- Buttons never exceed their parent width
- No fixed width creates the observed `404px` document on a `390px` viewport

- [ ] **Step 5: Run the accessibility test**

Run:

```bash
npm test -- app/features/discovery/responsive.test.tsx
```

Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add app/features app/styles/global.css.ts
git commit -m "fix: harden discovery accessibility and responsiveness"
```

### Task 8: Full Verification

**Files:**
- Modify only files required by failures discovered during verification

- [ ] **Step 1: Run the full automated suite**

Run:

```bash
npm test
npm run typecheck
npm run build
```

Expected:

- All Vitest tests pass
- React Router type generation and TypeScript pass
- Client and SSR production builds complete successfully

- [ ] **Step 2: Start the production build**

Run:

```bash
PORT=4173 npm start
```

Expected: React Router server listens on `http://localhost:4173`.

- [ ] **Step 3: Verify desktop discovery**

Use the in-app browser at `1280x720`:

- `/` returns HTTP 200
- Header, results, map, controls, and preview are visible
- Preview text is not compressed or clipped
- Search filters the visible list
- Selecting a result updates the preview and selected marker
- Profile links navigate correctly
- Browser console has no errors

- [ ] **Step 4: Verify mobile discovery**

Use a `390x844` viewport:

- No horizontal overflow
- Header retains Kintra, Saved, and Account
- Map occupies the initial working surface
- Preview is readable and scrollable if needed
- Search controls and results follow the map
- All controls have at least a practical touch target

- [ ] **Step 5: Verify desktop and mobile profile**

Check `/organizations/rizoma-cooperative` at `1280x720` and `390x844`:

- Organization metadata is server-rendered
- All working section links target real content
- Practical information, activities, support, and recommendations render
- Compact map loads without recreating on ordinary state changes
- No horizontal overflow at `390px`

- [ ] **Step 6: Verify not-found behavior**

Open `/organizations/missing`.

Expected: HTTP 404 with the root error boundary's user-facing not-found state.

- [ ] **Step 7: Review the final diff**

Run:

```bash
git diff --check
git status --short
```

Expected: no whitespace errors and only intended public-discovery files changed.

- [ ] **Step 8: Commit verification fixes**

```bash
git add app package.json package-lock.json vitest.config.ts
git commit -m "feat: complete public discovery design"
```

## Follow-Up Plans

After this public design slice is stable, write separate plans for:

1. Supabase/PostGIS schema, seed data, RLS, and repository replacement
2. Authentication and saved organizations
3. Community submissions and staff moderation
4. Image storage and organization media management
