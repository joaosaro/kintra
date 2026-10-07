import { isFamilyToken, normalizedDiscoveryText, scoutFamilyTerms } from "./search-intent";

const maxQueryTokens = 8;

const scoutFamilyTsQuery = `(${scoutFamilyTerms.map((term) => `${term}:*`).join(" | ")})`;

function isUsefulToken(token: string) {
  return token.length > 1 || /\d/.test(token);
}

/**
 * Builds a `to_tsquery('simple', …)` string for the `search_directory` RPC.
 *
 * Only `[a-z0-9]` survives normalization, so visitor text can never inject
 * tsquery operators. Every token matches as a prefix, and scout-family tokens
 * expand to the whole family. Returns an empty string when nothing is
 * searchable.
 */
export function buildDirectoryTsQuery(query: string) {
  const tokens = normalizedDiscoveryText(query)
    .split(/[^a-z0-9]+/)
    .filter(isUsefulToken)
    .slice(0, maxQueryTokens);

  return [...new Set(tokens)]
    .map((token) => (isFamilyToken(token) ? scoutFamilyTsQuery : `${token}:*`))
    .join(" & ");
}

const minTypoQueryLength = 3;

/**
 * Whether a query goes to server search. Shorter, token-less input keeps the
 * instant client-side name matching instead.
 */
export function isServerSearchable(query: string) {
  return buildDirectoryTsQuery(query) !== "" || query.trim().length >= minTypoQueryLength;
}

/** Normalized form sent to the search route, so equivalent queries share a CDN cache entry. */
export function normalizeSearchRequestQuery(query: string) {
  return normalizedDiscoveryText(query).replace(/\s+/g, " ");
}
