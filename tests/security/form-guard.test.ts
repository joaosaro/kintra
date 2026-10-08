import assert from "node:assert/strict";
import { test } from "node:test";

import {
  checkFormToken,
  countLinks,
  createFormToken,
  isSameOriginRequest,
} from "../../app/lib/security/form-guard.server";

const secret = "test-secret";
const issuedAt = 1_700_000_000_000;

test("form tokens are accepted after the minimum fill time and before expiry", () => {
  const token = createFormToken(secret, issuedAt);

  assert.equal(checkFormToken(secret, token, issuedAt + 5_000), "valid");
  assert.equal(checkFormToken(secret, token, issuedAt + 23 * 60 * 60 * 1_000), "valid");
});

test("form tokens flag instant submissions and stale pages", () => {
  const token = createFormToken(secret, issuedAt);

  assert.equal(checkFormToken(secret, token, issuedAt + 500), "too-fast");
  assert.equal(checkFormToken(secret, token, issuedAt + 25 * 60 * 60 * 1_000), "expired");
});

test("form tokens reject missing, malformed, forged, and re-dated values", () => {
  const token = createFormToken(secret, issuedAt);
  const [, signature] = token.split(".");
  const now = issuedAt + 5_000;

  assert.equal(checkFormToken(secret, "", now), "invalid");
  assert.equal(checkFormToken(secret, "abc", now), "invalid");
  assert.equal(checkFormToken(secret, `${token}.extra`, now), "invalid");
  assert.equal(checkFormToken("other-secret", token, now), "invalid");
  assert.equal(checkFormToken(secret, `${issuedAt - 60_000}.${signature}`, now), "invalid");
});

test("countLinks counts web links in free text", () => {
  assert.equal(countLinks("No links here."), 0);
  assert.equal(countLinks("See https://a.pt and http://b.pt or www.c.pt"), 3);
  assert.equal(countLinks("HTTPS://SHOUT.PT"), 1);
});

test("same-origin check accepts browser form posts and rejects scripted ones", () => {
  const post = (headers: Record<string, string>) =>
    new Request("http://internal:3000/pt/about", { headers, method: "POST" });

  assert.equal(isSameOriginRequest(post({ "Sec-Fetch-Site": "same-origin" })), true);
  assert.equal(isSameOriginRequest(post({ "Sec-Fetch-Site": "cross-site" })), false);
  assert.equal(
    isSameOriginRequest(post({ Host: "kintrae.pt", Origin: "https://kintrae.pt" })),
    true,
  );
  assert.equal(
    isSameOriginRequest(post({ "X-Forwarded-Host": "kintrae.pt", Origin: "https://kintrae.pt" })),
    true,
  );
  assert.equal(isSameOriginRequest(post({ Origin: "https://evil.example" })), false);
  assert.equal(isSameOriginRequest(post({})), false);
});
