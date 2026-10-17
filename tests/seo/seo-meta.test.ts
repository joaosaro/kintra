import assert from "node:assert/strict";
import test from "node:test";

import { buildOrganizationJsonLd } from "../../app/lib/organizations/structured-data";
import { organizationTestFixtures } from "../../app/lib/organizations/test-fixtures";
import {
  buildSeoMeta,
  getCanonicalPath,
  getSiteUrlFromMatches,
  truncateDescription,
} from "../../app/lib/seo";

const site = { siteUrl: "https://kintrae.org", pathname: "/pt/organizations/horta" };

function find(meta: ReturnType<typeof buildSeoMeta>, key: string, value: string) {
  return meta.filter((entry) => (entry as Record<string, unknown>)[key] === value);
}

test("descriptions are trimmed on a word boundary", () => {
  const long = "Uma horta comunitária ".repeat(20);
  const result = truncateDescription(long);

  assert.ok(result.length <= 160);
  assert.ok(result.endsWith("…"));
  assert.ok(!result.includes("  "));
  assert.equal(truncateDescription("  Curta   descrição "), "Curta descrição");
});

test("canonical URLs drop filters but keep later pages", () => {
  assert.equal(getCanonicalPath("/pt", "?category=food&page=1"), "/pt");
  assert.equal(getCanonicalPath("/pt", "?category=food&page=3"), "/pt?page=3");
  assert.equal(getCanonicalPath("/pt", "?page=abc"), "/pt");
});

test("public pages get canonical, alternates, and share cards", () => {
  const meta = buildSeoMeta(site, { locale: "pt", title: "Horta - Kintrae", description: "Horta" });

  assert.deepEqual(
    find(meta, "rel", "canonical").map((entry) => (entry as { href: string }).href),
    ["https://kintrae.org/pt/organizations/horta"],
  );
  assert.deepEqual(
    find(meta, "rel", "alternate").map((entry) => (entry as { hrefLang: string }).hrefLang),
    ["pt", "en", "x-default"],
  );
  assert.ok(
    find(meta, "property", "og:image").some(
      (entry) => (entry as { content: string }).content === "https://kintrae.org/og/default.png",
    ),
  );
  assert.equal(find(meta, "property", "og:locale:alternate").length, 1);
  assert.equal(find(meta, "name", "robots").length, 0);
});

test("noindex pages skip canonical and alternates", () => {
  const meta = buildSeoMeta(site, { locale: "en", title: "Edit", noindex: true });

  assert.equal(find(meta, "name", "robots").length, 1);
  assert.equal(find(meta, "rel", "canonical").length, 0);
  assert.equal(find(meta, "rel", "alternate").length, 0);
});

test("the site URL comes from the root loader data", () => {
  assert.equal(
    getSiteUrlFromMatches([{ id: "root", loaderData: { siteUrl: "https://kintrae.org/" } }]),
    "https://kintrae.org",
  );
  assert.equal(getSiteUrlFromMatches([undefined]), "");
});

test("organization data hides the street address for area-only listings", () => {
  const [organization] = organizationTestFixtures;
  const options = {
    pageUrl: "https://kintrae.org/pt/organizations/x",
    siteUrl: "https://kintrae.org",
  };
  const areaOnly = buildOrganizationJsonLd(
    {
      ...organization,
      address: "Rua X 1",
      location: { latitude: 38.7, longitude: -9.1 },
      locationArea: { key: "Lisboa|Arroios", level: "neighborhood", radiusMeters: 500 },
    },
    options,
  );
  const exact = buildOrganizationJsonLd(
    {
      ...organization,
      address: "Rua X 1",
      location: { latitude: 38.7, longitude: -9.1 },
      locationArea: null,
    },
    options,
  );

  assert.equal("streetAddress" in areaOnly.address, false);
  assert.equal("geo" in areaOnly, false);
  assert.equal((exact.address as { streetAddress?: string }).streetAddress, "Rua X 1");
  assert.ok("geo" in exact);
});
