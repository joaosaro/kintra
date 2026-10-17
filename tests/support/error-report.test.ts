import assert from "node:assert/strict";
import { test } from "node:test";

import { sanitizeErrorReportMetadata, toErrorReportPath } from "../../app/lib/support/error-report";

test("error report paths drop query strings and fragments", () => {
  assert.equal(toErrorReportPath("/auth/callback?code=secret"), "/auth/callback");
  assert.equal(toErrorReportPath("/pt/organizations/foo#map"), "/pt/organizations/foo");
  assert.equal(toErrorReportPath("/en/about"), "/en/about");
});

test("error report paths fall back to the root for non-path values", () => {
  assert.equal(toErrorReportPath("https://evil.example/x"), "/");
  assert.equal(toErrorReportPath(undefined), "/");
  assert.equal(toErrorReportPath(""), "/");
});

test("error report metadata is single-line, capped, and limited to server errors", () => {
  const metadata = sanitizeErrorReportMetadata({
    errorMessage: `Boom\nInjected-Header: x${"a".repeat(500)}`,
    errorName: "TypeError",
    locale: "pt",
    occurredAt: "2026-10-17T12:00:00.000Z",
    path: "/pt/ideas?q=private",
    status: "503",
    userAgent: "Mozilla/5.0",
  });

  assert.equal(metadata.path, "/pt/ideas");
  assert.equal(metadata.status, 503);
  assert.equal(metadata.locale, "pt");
  assert.ok(!metadata.errorMessage.includes("\n"));
  assert.equal(metadata.errorMessage.length, 300);
});

test("error report metadata rejects unexpected status codes and locales", () => {
  const metadata = sanitizeErrorReportMetadata({ locale: "fr", status: "404" });

  assert.equal(metadata.status, 500);
  assert.equal(metadata.locale, "");
  assert.equal(metadata.errorName, "");
});
