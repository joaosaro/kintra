import assert from "node:assert/strict";
import { test } from "node:test";

import {
  isCompleteCode,
  isValidEmail,
  normalizeCode,
  normalizeEmail,
} from "../../app/lib/auth/email-code";
import { isNewRegistration } from "../../app/lib/auth/registration";

test("emails are trimmed and lowercased", () => {
  assert.equal(normalizeEmail("  Ana.Silva@Example.PT "), "ana.silva@example.pt");
});

test("email validation accepts ordinary addresses and rejects malformed ones", () => {
  assert.equal(isValidEmail("ana+kintrae@example.pt"), true);
  assert.equal(isValidEmail("ana@example"), false);
  assert.equal(isValidEmail("ana example@example.pt"), false);
  assert.equal(isValidEmail(""), false);
  assert.equal(isValidEmail(`${"a".repeat(250)}@example.pt`), false);
});

test("pasted codes keep only their first six digits", () => {
  assert.equal(normalizeCode("123 456"), "123456");
  assert.equal(normalizeCode(" 123-456 "), "123456");
  assert.equal(normalizeCode("12345678"), "123456");
  assert.equal(normalizeCode("abc"), "");
});

test("only six-digit codes are complete", () => {
  assert.equal(isCompleteCode("123456"), true);
  assert.equal(isCompleteCode("12345"), false);
  assert.equal(isCompleteCode("12345a"), false);
});

test("a user is new when the first sign-in follows account creation", () => {
  const createdAt = "2026-10-17T12:00:00.000Z";

  assert.equal(
    isNewRegistration({ created_at: createdAt, last_sign_in_at: "2026-10-17T12:00:05.000Z" }),
    true,
  );
  assert.equal(
    isNewRegistration({ created_at: createdAt, last_sign_in_at: "2026-10-18T12:00:00.000Z" }),
    false,
  );
  assert.equal(isNewRegistration({ created_at: createdAt, last_sign_in_at: undefined }), false);
  assert.equal(isNewRegistration(null), false);
});
