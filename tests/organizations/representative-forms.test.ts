import assert from "node:assert/strict";
import test from "node:test";

import {
  addRepresentativeError,
  parseRepresentativeEmail,
} from "../../app/lib/ownership/representative-forms";

test("adding a representative needs an email address", () => {
  assert.equal(parseRepresentativeEmail(" ana@example.com "), "ana@example.com");
  assert.equal(parseRepresentativeEmail("ana"), null);
  assert.equal(parseRepresentativeEmail(null), null);
});

test("maps the database status to a form error", () => {
  assert.equal(addRepresentativeError("added"), null);
  assert.equal(addRepresentativeError("account_not_found"), "account_not_found");
  assert.equal(addRepresentativeError("already_representative"), "already_representative");
  assert.equal(addRepresentativeError("limit_reached"), "limit_reached");
  assert.equal(addRepresentativeError(undefined), "failed");
});
