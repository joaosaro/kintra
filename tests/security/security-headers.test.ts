import assert from "node:assert/strict";
import { test } from "node:test";

import {
  applySecurityHeaders,
  buildContentSecurityPolicy,
} from "../../app/lib/security/security-headers.server";

test("security headers prevent framing and restrict browser capabilities", () => {
  const headers = applySecurityHeaders(new Headers({ "Cache-Control": "private, no-store" }));

  assert.equal(headers.get("Cache-Control"), "private, no-store");
  assert.equal(headers.get("X-Frame-Options"), "DENY");
  assert.equal(headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(headers.get("Referrer-Policy"), "strict-origin-when-cross-origin");
  assert.match(headers.get("Permissions-Policy") ?? "", /geolocation=\(\)/);
});

test("content security policy limits browser connections to required services", () => {
  const policy = buildContentSecurityPolicy();

  assert.match(policy, /default-src 'self'/);
  assert.match(policy, /frame-ancestors 'none'/);
  assert.match(policy, /object-src 'none'/);
  assert.match(policy, /https:\/\/tiles\.openfreemap\.org/);
  assert.doesNotMatch(policy, /fonts\.googleapis|fonts\.gstatic/);
  assert.doesNotMatch(policy, /nominatim\.openstreetmap\.org|photon\.komoot\.io/);
});
