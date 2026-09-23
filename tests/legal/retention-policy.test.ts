import assert from "node:assert/strict";
import { test } from "node:test";

import { retentionDeadline, retentionRules } from "../../app/lib/legal/retention-policy";

test("retention register covers required legal record categories", () => {
  const categories = new Set(retentionRules.map((rule) => rule.category));

  for (const category of [
    "rejected submissions and files",
    "rejected or withdrawn ownership claims",
    "unsuccessful team requests",
    "legal notices and rights cases",
    "moderation decisions and reports",
    "transactional email delivery logs",
    "routine application and infrastructure logs",
    "outreach leads without a response",
    "backups",
    "deleted-account private content",
    "suppression records",
    "anonymous-form rate-limit counters",
  ]) {
    assert.ok(categories.has(category), `${category} should have a retention rule`);
  }
});

test("retention rules include owner, trigger, period, action, and method", () => {
  for (const rule of retentionRules) {
    assert.ok(rule.purpose, `${rule.category} should record a purpose`);
    assert.ok(rule.period, `${rule.category} should record a period`);
    assert.ok(rule.trigger, `${rule.category} should record a trigger`);
    assert.ok(rule.owner, `${rule.category} should record an owner`);
    assert.ok(rule.method, `${rule.category} should record a method`);
    assert.equal(typeof rule.automated, "boolean");
  }
});

test("retention deadline adds whole UTC days", () => {
  assert.equal(
    retentionDeadline(new Date("2026-09-23T12:00:00.000Z"), 30).toISOString(),
    "2026-10-23T12:00:00.000Z",
  );
});
