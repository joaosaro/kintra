import assert from "node:assert/strict";
import { test } from "node:test";

import { describeVisitor, getRouteMissStatus } from "../../app/lib/monitoring/handle-error.server";

/** The shape React Router gives the error when no route or action matches. */
function errorResponse(status: number) {
  return { status, statusText: "", internal: true, data: "" };
}

test("not found and method not allowed are route misses", () => {
  assert.equal(getRouteMissStatus(errorResponse(404)), 404);
  assert.equal(getRouteMissStatus(errorResponse(405)), 405);
});

test("server failures and thrown errors are not route misses", () => {
  assert.equal(getRouteMissStatus(errorResponse(500)), null);
  assert.equal(getRouteMissStatus(errorResponse(403)), null);
  assert.equal(getRouteMissStatus(new Error("database down")), null);
});

test("crawlers and scripts are bots; browsers are not", () => {
  assert.equal(describeVisitor("Mozilla/5.0 (compatible; Googlebot/2.1)").isBot, true);
  assert.equal(describeVisitor("python-requests/2.32.3").isBot, true);
  assert.equal(
    describeVisitor(
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
    ).isBot,
    false,
  );
});

test("a missing user agent counts as a bot and long ones are cut to the tag limit", () => {
  assert.deepEqual(describeVisitor(null), { isBot: true, userAgent: "unknown" });
  assert.deepEqual(describeVisitor("  "), { isBot: true, userAgent: "unknown" });
  assert.equal(describeVisitor(`Mozilla/5.0 ${"x".repeat(300)}`).userAgent.length, 200);
});
