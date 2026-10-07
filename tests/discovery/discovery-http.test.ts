import assert from "node:assert/strict";
import test from "node:test";

import {
  anonymousDiscoveryCacheControl,
  getDiscoveryDocumentHeaders,
  getDiscoveryLoaderHeaders,
  hasSupabaseAuthCookie,
  shouldRevalidateDiscovery,
} from "../../app/lib/discovery/discovery-http";
import { applySecurityHeaders } from "../../app/lib/security/security-headers.server";

function requestWithCookie(cookie?: string) {
  return new Request("https://kintrae.pt/pt", cookie ? { headers: { Cookie: cookie } } : {});
}

function rootHeaders() {
  return applySecurityHeaders(
    new Headers({ "Cache-Control": "private, no-store, max-age=0", Vary: "Cookie" }),
  );
}

test("detects Supabase auth cookies, including chunked and code-verifier cookies", () => {
  assert.equal(hasSupabaseAuthCookie(requestWithCookie()), false);
  assert.equal(hasSupabaseAuthCookie(requestWithCookie("kintrae_locale=pt")), false);
  assert.equal(hasSupabaseAuthCookie(requestWithCookie("not-sb-cookie=1")), false);

  for (const cookie of [
    "sb-abc-auth-token=base64",
    "kintrae_locale=pt; sb-abc-auth-token.0=part",
    "sb-abc-auth-token-code-verifier=v",
  ]) {
    assert.equal(hasSupabaseAuthCookie(requestWithCookie(cookie)), true, cookie);
  }
});

test("anonymous discovery documents are shared briefly by the CDN", () => {
  const loaderHeaders = new Headers(getDiscoveryLoaderHeaders(requestWithCookie()));
  const headers = getDiscoveryDocumentHeaders({ loaderHeaders, parentHeaders: rootHeaders() });

  assert.equal(headers.get("Cache-Control"), anonymousDiscoveryCacheControl);
  assert.equal(headers.get("Vary"), "Cookie");
  // Security headers from the root are kept.
  assert.equal(headers.get("X-Frame-Options"), "DENY");
});

test("signed-in discovery documents stay private", () => {
  const loaderHeaders = new Headers(
    getDiscoveryLoaderHeaders(requestWithCookie("sb-abc-auth-token=base64")),
  );
  const headers = getDiscoveryDocumentHeaders({ loaderHeaders, parentHeaders: rootHeaders() });

  assert.equal(headers.get("Cache-Control"), "private, no-store, max-age=0");
});

test("never shares a document that sets a cookie", () => {
  const loaderHeaders = new Headers(getDiscoveryLoaderHeaders(requestWithCookie()));
  const parentHeaders = rootHeaders();
  parentHeaders.append("Set-Cookie", "sb-abc-auth-token=; Max-Age=0");

  const headers = getDiscoveryDocumentHeaders({ loaderHeaders, parentHeaders });

  assert.equal(headers.get("Cache-Control"), "private, no-store, max-age=0");
});

test("skips discovery revalidation after saving an organization", () => {
  assert.equal(
    shouldRevalidateDiscovery({
      defaultShouldRevalidate: true,
      formAction: "/pt/organizations/horta-do-monte",
    }),
    false,
  );
  assert.equal(
    shouldRevalidateDiscovery({ defaultShouldRevalidate: true, formAction: "/pt/submissions/new" }),
    true,
  );
  assert.equal(shouldRevalidateDiscovery({ defaultShouldRevalidate: true }), true);
});
