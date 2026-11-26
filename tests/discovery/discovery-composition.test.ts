import assert from "node:assert/strict";
import test from "node:test";

import { organizationMatchesFilters } from "../../app/features/discovery/components/discovery-filtering";
import { composeDiscoveryView, toSearchMatches } from "../../app/lib/discovery/discovery-view";
import {
  indexEntriesToSummaries,
  mergeDiscoveryCard,
  mergeResultItemCards,
} from "../../app/lib/discovery/index-summaries";
import {
  getLinkedUmbrellaFocus,
  getMappableUmbrellaIds,
  getUmbrellaMapSearch,
  resolveMapFocus,
} from "../../app/lib/discovery/map-focus";
import { paginateResults, parseDiscoveryPage } from "../../app/lib/discovery/pagination";
import { composeDiscoveryResults } from "../../app/lib/discovery/result-composition";
import {
  isServerSearchable,
  normalizeSearchRequestQuery,
} from "../../app/lib/discovery/search-query";

import type { DiscoveryIndexEntry, DiscoveryResultItem } from "../../app/lib/discovery/types";
import type { OrganizationSummary } from "../../app/lib/organizations/types";

function entry(overrides: Partial<DiscoveryIndexEntry> & Pick<DiscoveryIndexEntry, "id" | "name">) {
  return {
    slug: overrides.id,
    acronym: "",
    organizationType: "space",
    primaryCategory: "education",
    categories: ["education"],
    city: "Lisbon",
    neighborhood: "Arroios",
    location: { latitude: 38.72, longitude: -9.13 },
    isUmbrella: false,
    aliases: [],
    umbrellaId: null,
    umbrellaRelationshipLabel: null,
    umbrellaSortOrder: 0,
    organizationLegalForm: null,
    publicPositionStatus: null,
    religiousAffiliationStatus: null,
    listingScore: 0,
    connectionCount: 0,
    ...overrides,
  } satisfies DiscoveryIndexEntry;
}

const umbrella = entry({
  id: "cne",
  name: "CNE — Corpo Nacional de Escuta",
  acronym: "CNE",
  organizationType: "umbrella_organization",
  isUmbrella: true,
  aliases: ["Escuteiros"],
  location: null,
});
const members = [263, 12, 651].map((number) =>
  entry({
    id: `cne-${number}`,
    name: `Escuteiros CNE Agrupamento ${number}`,
    umbrellaId: "cne",
    umbrellaRelationshipLabel: "Agrupamento",
    umbrellaSortOrder: number,
  }),
);
const independent = entry({ id: "horta", name: "Horta do Monte", neighborhood: "Graça" });
const orphan = entry({ id: "orphan", name: "Grupo sem federação", umbrellaId: "unapproved" });

const summaries = indexEntriesToSummaries([umbrella, ...members, independent, orphan]);
const byId = new Map(summaries.map((summary) => [summary.id, summary]));

function ids(results: DiscoveryResultItem[]) {
  return results.map((item) => item.organization.id);
}

/** Members of `umbrellaId`, ranked in the order given. */
function family(umbrellaId: string, count: number, topScore: number) {
  return Array.from({ length: count }, (_, index) =>
    entry({
      id: `${umbrellaId}${index + 1}`,
      name: `${umbrellaId} ${index + 1}`,
      umbrellaId,
      listingScore: topScore - index,
    }),
  );
}

function parent(id: string, listingScore = 0) {
  return entry({
    id,
    name: `Rede ${id}`,
    organizationType: "umbrella_organization",
    isUmbrella: true,
    location: null,
    listingScore,
  });
}

function independents(count: number, topScore: number) {
  return Array.from({ length: count }, (_, index) =>
    entry({ id: `i${index + 1}`, name: `Solo ${index + 1}`, listingScore: topScore - index }),
  );
}

function browse(entries: DiscoveryIndexEntry[]) {
  return composeDiscoveryResults({ organizations: indexEntriesToSummaries(entries), query: "" })
    .results;
}

function names(results: DiscoveryResultItem[]) {
  return results.map((item) => item.organization.name);
}

test("builds summaries with umbrella context from the index", () => {
  const member = byId.get("cne-263")!;

  assert.equal(member.description, "");
  assert.equal(member.logoUrl, null);
  assert.equal(member.umbrella?.name, "CNE — Corpo Nacional de Escuta");
  assert.deepEqual(member.umbrella?.aliases, ["Escuteiros"]);
  assert.equal(member.umbrella?.relationshipLabel, "Agrupamento");
  assert.equal(member.umbrella?.sortOrder, 263);
  assert.equal(byId.get("horta")!.umbrella, null);
});

test("treats members of an umbrella missing from the index as independent", () => {
  assert.equal(byId.get("orphan")!.umbrella, null);
});

test("merges a loaded card's description and logos", () => {
  const card = {
    ...byId.get("cne-263")!,
    description: "Escutismo em Campolide",
    logoUrl: "https://example.org/logo.png",
    umbrella: { ...byId.get("cne-263")!.umbrella!, logoUrl: "https://example.org/cne.png" },
  } satisfies OrganizationSummary;
  const merged = mergeDiscoveryCard(byId.get("cne-263")!, card);

  assert.equal(merged.description, "Escutismo em Campolide");
  assert.equal(merged.logoUrl, "https://example.org/logo.png");
  assert.equal(merged.umbrella?.logoUrl, "https://example.org/cne.png");
  assert.equal(merged.umbrella?.sortOrder, 263);
  assert.equal(mergeDiscoveryCard(byId.get("horta")!, undefined), byId.get("horta"));
});

test("lists every member and umbrella as its own result", () => {
  const { results } = composeDiscoveryResults({ organizations: summaries, query: "" });

  assert.deepEqual(ids(results).sort(), summaries.map((summary) => summary.id).sort());
});

test("browsing keeps three cards between members of one umbrella", () => {
  const results = browse([parent("a"), ...family("a", 3, 100), ...independents(7, 50)]);

  assert.deepEqual(ids(results), [
    ...["a1", "i1", "i2", "i3"],
    ...["a2", "i4", "i5", "i6"],
    ...["a3", "i7", "a"],
  ]);
});

test("an umbrella's own entry is spaced like its members", () => {
  const results = browse([parent("a", 200), ...family("a", 1, 100), ...independents(3, 50)]);

  assert.deepEqual(ids(results), ["a", "i1", "i2", "i3", "a1"]);
});

test("when no umbrella can wait, the one shown longest ago goes next", () => {
  const results = browse([parent("a"), parent("b"), ...family("a", 4, 100), ...family("b", 3, 50)]);

  // The two umbrella entries rank last; neither umbrella is ever listed twice in a row early on.
  assert.deepEqual(ids(results), ["a1", "b1", "a2", "b2", "a3", "b3", "a4", "b", "a"]);
});

test("one umbrella on its own keeps its ranking", () => {
  const results = browse([parent("a"), ...family("a", 4, 100)]);

  assert.deepEqual(ids(results), ["a1", "a2", "a3", "a4", "a"]);
});

test("searches keep relevance order without spacing", () => {
  const { results } = composeDiscoveryResults({
    organizations: indexEntriesToSummaries([
      parent("a"),
      ...family("a", 3, 100),
      entry({ id: "other", name: "a outra" }),
    ]),
    query: "a",
  });

  assert.deepEqual(
    ids(results).filter((id) => /^a\d$/.test(id)),
    ["a1", "a2", "a3"],
  );
  assert.equal(ids(results).indexOf("a2"), ids(results).indexOf("a1") + 1);
});

test("an umbrella search lists the umbrella, then its members, then the rest", () => {
  const { intent, results } = composeDiscoveryResults({
    organizations: indexEntriesToSummaries([
      umbrella,
      ...members,
      entry({ id: "other", name: "CNE", listingScore: 500 }),
    ]),
    query: "CNE",
  });

  assert.equal(intent, "umbrella");
  assert.equal(ids(results)[0], "cne");
  assert.deepEqual(ids(results).slice(1, 4).sort(), ["cne-12", "cne-263", "cne-651"]);
  assert.equal(ids(results)[4], "other");
});

test("spacing does not move Kintrae up from last when browsing", () => {
  const results = browse([
    parent("a"),
    ...family("a", 4, 100),
    entry({ id: "site", name: "Kintrae", listingScore: 500 }),
    ...independents(2, 50),
  ]);

  assert.equal(ids(results).at(-1), "site");
});

test("search ranks order description-only matches without outranking name matches", () => {
  const descriptionMatches = [
    entry({ id: "a", name: "Associação A" }),
    entry({ id: "b", name: "Bairro B" }),
    entry({ id: "c", name: "Coletivo C" }),
  ];
  const organizations = indexEntriesToSummaries(descriptionMatches);

  // "hortas" only appears in B and C descriptions (server ranks); no names match.
  const ranked = composeDiscoveryResults({
    organizations,
    query: "hortas",
    searchRanks: new Map([
      ["b", 0.4],
      ["c", 2.5],
    ]),
  });
  assert.deepEqual(names(ranked.results), ["Coletivo C", "Bairro B", "Associação A"]);

  // A name match still wins over the strongest description match.
  const withNameMatch = composeDiscoveryResults({
    organizations: indexEntriesToSummaries([
      ...descriptionMatches,
      entry({ id: "d", name: "Hortas de Lisboa" }),
    ]),
    query: "hortas",
    searchRanks: new Map([
      ["c", 10],
      ["d", 0.1],
    ]),
  });
  assert.equal(names(withNameMatch.results)[0], "Hortas de Lisboa");
});

test("filters text by server matches when matching ids are given", () => {
  const filters = {
    category: "all",
    locationFilter: { type: "city", city: "Lisbon" },
    normalizedQuery: "hortas",
    organizationLegalForm: "all",
    organizationType: "all",
    publicPositionStatus: "all",
    religiousAffiliationStatus: "all",
    umbrellaStructure: "all",
  } as const;
  const matchingIds = new Set(["horta"]);

  assert.equal(
    organizationMatchesFilters({ ...filters, matchingIds, organization: byId.get("horta")! }),
    true,
  );
  assert.equal(
    organizationMatchesFilters({ ...filters, matchingIds, organization: byId.get("cne-12")! }),
    false,
  );
  // Without server matches, the client text matcher still applies.
  assert.equal(organizationMatchesFilters({ ...filters, organization: byId.get("horta")! }), false);
  // An empty query ignores matching ids.
  assert.equal(
    organizationMatchesFilters({
      ...filters,
      matchingIds,
      normalizedQuery: "",
      organization: byId.get("cne-12")!,
    }),
    true,
  );
});

test("paginates cumulatively and asks for the cards each row needs", () => {
  const { results } = composeDiscoveryResults({ organizations: summaries, query: "" });

  assert.deepEqual(paginateResults(results, 1, 2), {
    items: results.slice(0, 2),
    cardIds: ids(results).slice(0, 2),
    hasMore: true,
    total: summaries.length,
  });
  assert.deepEqual(paginateResults(results, 2, 2).items, results.slice(0, 4));
  assert.equal(paginateResults(results, 3, 2).items.length, summaries.length);
  assert.equal(paginateResults(results, 3, 2).hasMore, false);
});

test("parses page params defensively", () => {
  assert.equal(parseDiscoveryPage("3"), 3);

  for (const value of [null, "", "0", "-2", "abc", "1.5"]) {
    assert.equal(parseDiscoveryPage(value), 1, String(value));
  }

  assert.equal(parseDiscoveryPage("9999"), 200);
});

test("merges cards into result rows", () => {
  const { results } = composeDiscoveryResults({ organizations: summaries, query: "" });
  const first = results[0]!;
  const id = first.organization.id;
  const cards = new Map([
    [id, { ...byId.get(id)!, description: "Descrição", logoUrl: "logo.png" }],
  ]);
  const [merged, untouched] = results.map((item) => mergeResultItemCards(item, cards));

  assert.equal(merged!.organization.description, "Descrição");
  assert.equal(merged!.organization.logoUrl, "logo.png");
  // Rows without a loaded card are unchanged.
  assert.equal(untouched, results[1]);
});

test("composes the same view on server and client from filters and search", () => {
  const filters = {
    query: "",
    category: "all",
    organizationLegalForm: "all",
    organizationType: "all",
    umbrellaStructure: "all",
    publicPositionStatus: "all",
    religiousAffiliationStatus: "all",
    locationFilter: { type: "city", city: "Lisbon" },
  } as const;

  const all = composeDiscoveryView({ filters, organizations: summaries, search: null });
  assert.equal(all.organizations.length, summaries.length);
  assert.equal(all.results.length, summaries.length);

  const searched = composeDiscoveryView({
    filters: { ...filters, query: "monte" },
    organizations: summaries,
    search: toSearchMatches([{ id: "horta", rank: 1, viaUmbrella: false }]),
  });
  assert.deepEqual(names(searched.results), ["Horta do Monte"]);
});

test("sends only searchable queries to the server, normalized", () => {
  assert.equal(isServerSearchable("a"), false);
  assert.equal(isServerSearchable("ab"), true);
  assert.equal(isServerSearchable("!!!"), true);
  assert.equal(isServerSearchable("  "), false);
  assert.equal(normalizeSearchRequestQuery("  Associação   CULTURAL "), "associacao cultural");
});

test("umbrella map focus takes its members from the filtered entries", () => {
  const focus = getLinkedUmbrellaFocus("cne", summaries);

  assert.deepEqual(focus, {
    type: "umbrella",
    umbrellaId: "cne",
    umbrellaName: "CNE — Corpo Nacional de Escuta",
    childSlugs: [],
  });

  const visible = summaries.filter((summary) => summary.slug !== "cne-12");
  const resolved = resolveMapFocus(focus, visible);

  assert.deepEqual(resolved.type === "umbrella" && [...resolved.childSlugs].sort(), [
    "cne-263",
    "cne-651",
  ]);
});

test("a map link that names no umbrella focuses nothing", () => {
  for (const slug of [null, "horta", "unknown"]) {
    assert.deepEqual(getLinkedUmbrellaFocus(slug, summaries), { type: "none" });
  }
});

test("map focus clears when its umbrella or space is filtered out", () => {
  const visible = summaries.filter((summary) => !summary.slug.startsWith("cne-"));

  assert.deepEqual(resolveMapFocus(getLinkedUmbrellaFocus("cne", summaries), visible), {
    type: "none",
  });
  assert.deepEqual(resolveMapFocus({ type: "space", slug: "cne-12" }, visible), { type: "none" });
  assert.deepEqual(resolveMapFocus({ type: "space", slug: "horta" }, visible), {
    type: "space",
    slug: "horta",
  });
});

test("only umbrellas with a mapped member can show members on the map", () => {
  assert.deepEqual([...getMappableUmbrellaIds(summaries)], ["cne"]);
  assert.equal(
    getMappableUmbrellaIds(summaries.map((summary) => ({ ...summary, location: null }))).size,
    0,
  );
});

test("the members map link picks the region with the most mapped members", () => {
  const children = indexEntriesToSummaries([
    entry({ id: "a", name: "A", city: "Coimbra" }),
    entry({ id: "b", name: "B", city: "Coimbra" }),
    entry({ id: "c", name: "C", city: "Lisbon" }),
    entry({ id: "d", name: "D", city: "Lisbon", location: null }),
    entry({ id: "e", name: "E", city: "Lisbon", location: null }),
  ]);

  assert.equal(getUmbrellaMapSearch("rede", children), "?region=coimbra-region&mapUmbrella=rede");
  assert.equal(getUmbrellaMapSearch("rede", children.slice(3)), null);
});

test("browse order puts owners first, then how to join, then recency and completeness", () => {
  // Scores from the public view: owner 16, how to join 8, recent 4, extras 1 each.
  const { results } = composeDiscoveryResults({
    organizations: indexEntriesToSummaries([
      entry({ id: "complete", name: "Associação Completa", listingScore: 8 + 4 + 3 }),
      entry({ id: "owned", name: "Zona Gerida", listingScore: 16 }),
      entry({ id: "join", name: "Junta-te", listingScore: 8 }),
      entry({ id: "recent", name: "Recente", listingScore: 4 + 3 }),
      entry({ id: "empty", name: "Baldio", listingScore: 0 }),
    ]),
    query: "",
  });

  assert.deepEqual(names(results), [
    "Zona Gerida",
    "Associação Completa",
    "Junta-te",
    "Recente",
    "Baldio",
  ]);
});

test("more connected people break ties the capped listing score leaves", () => {
  const { results } = composeDiscoveryResults({
    organizations: indexEntriesToSummaries([
      entry({ id: "few", name: "Alfama Viva", listingScore: 32, connectionCount: 8 }),
      entry({ id: "many", name: "Zona Cheia", listingScore: 32, connectionCount: 40 }),
      entry({ id: "higher", name: "Bairro Gerido", listingScore: 256 }),
    ]),
    query: "",
  });

  assert.deepEqual(names(results), ["Bairro Gerido", "Zona Cheia", "Alfama Viva"]);
});

test("Kintrae listings stay out of the top three when browsing", () => {
  const { results } = composeDiscoveryResults({
    organizations: indexEntriesToSummaries([
      entry({ id: "site", name: "Kintrae Lab", listingScore: 500, connectionCount: 50 }),
      entry({ id: "a", name: "Alfama Viva", listingScore: 3 }),
      entry({ id: "b", name: "Bairro Alto", listingScore: 2 }),
      entry({ id: "c", name: "Campo de Ourique", listingScore: 1 }),
      entry({ id: "d", name: "Damaia Unida" }),
    ]),
    query: "",
  });

  assert.deepEqual(names(results).slice(0, 3), ["Alfama Viva", "Bairro Alto", "Campo de Ourique"]);
});

test("a Kintrae search match waits for three communities", () => {
  const organizations = indexEntriesToSummaries([
    entry({ id: "site", name: "Lab Kintrae", listingScore: 500 }),
    entry({ id: "a", name: "Lab Comunitário" }),
    entry({ id: "b", name: "Lab de Bairro" }),
    entry({ id: "c", name: "Lab Aberto" }),
    entry({ id: "d", name: "Lab Zero" }),
  ]);
  const { results } = composeDiscoveryResults({ organizations, query: "lab" });

  assert.equal(names(results).indexOf("Lab Kintrae"), 3);
});

test("Kintrae follows the last community when there are fewer than three", () => {
  const { results } = composeDiscoveryResults({
    organizations: indexEntriesToSummaries([
      entry({ id: "site", name: "Kintrae Lab", listingScore: 500 }),
      entry({ id: "a", name: "Alfama Viva" }),
    ]),
    query: "",
  });

  assert.deepEqual(names(results), ["Alfama Viva", "Kintrae Lab"]);
});

test("only an exact search of three or more characters can put Kintrae on top", () => {
  const organizations = indexEntriesToSummaries([
    entry({ id: "site", name: "Kintrae Lab", listingScore: 500 }),
    entry({ id: "a", name: "Kinder Arroios" }),
    entry({ id: "b", name: "Kinema Bairro" }),
    entry({ id: "c", name: "Kinésio Lisboa" }),
  ]);

  assert.equal(
    names(composeDiscoveryResults({ organizations, query: "kin" }).results)[3],
    "Kintrae Lab",
  );
  assert.equal(
    names(composeDiscoveryResults({ organizations, query: "Kintrae Lab" }).results)[0],
    "Kintrae Lab",
  );
});

test("listing score never outranks a better search match", () => {
  const { results } = composeDiscoveryResults({
    organizations: indexEntriesToSummaries([
      entry({ id: "owned", name: "Bairro Gerido", listingScore: 31 }),
      entry({ id: "match", name: "Hortas de Lisboa", listingScore: 0 }),
    ]),
    query: "hortas",
    searchRanks: new Map([
      ["owned", 0.1],
      ["match", 0.1],
    ]),
  });

  assert.equal(names(results)[0], "Hortas de Lisboa");
});
