import assert from "node:assert/strict";
import test from "node:test";

import {
  submissionFormFromFormData,
  validateSubmission,
} from "../../app/lib/submissions/validation";

const categoryKeys = new Set(["food", "culture", "other"]);

test("accepts an exact map location without a textual address in a multipart submission", () => {
  const formData = new FormData();
  formData.set("name", "Test organization");
  formData.set("organizationType", "space");
  formData.set("locationVisibility", "exact");
  formData.set("latitude", "38.727568");
  formData.set("longitude", "-9.147221");
  formData.set("photos", new Blob(["photo"], { type: "image/png" }), "organization.png");

  const values = submissionFormFromFormData(formData, categoryKeys);
  const errors = validateSubmission(values, {
    organizationType: "space",
  });

  assert.equal(errors.location, undefined);
});

test("accepts an exact location without a pin; it shows its area until pinned", () => {
  const formData = new FormData();
  formData.set("name", "Test organization");
  formData.set("organizationType", "space");
  formData.set("locationVisibility", "exact");

  const values = submissionFormFromFormData(formData, categoryKeys);
  const errors = validateSubmission(values, {
    organizationType: "space",
  });

  assert.equal(errors.location, undefined);
});

test("requires a neighborhood to show the neighborhood's area", () => {
  const formData = new FormData();
  formData.set("name", "Test organization");
  formData.set("city", "Lisbon");
  formData.set("locationVisibility", "neighborhood");

  const errors = validateSubmission(submissionFormFromFormData(formData, categoryKeys), {
    organizationType: "space",
  });

  assert.equal(errors.location, "Choose a neighborhood to show its area.");
});

test("accepts a city area without coordinates or a neighborhood", () => {
  const formData = new FormData();
  formData.set("name", "Test organization");
  formData.set("city", "Lisbon");
  formData.set("locationVisibility", "city");

  const errors = validateSubmission(submissionFormFromFormData(formData, categoryKeys), {
    organizationType: "space",
  });

  assert.equal(errors.location, undefined);
});

test("records an ownership claim request without touching the supporting note", () => {
  const formData = new FormData();
  formData.set("name", "Test organization");
  formData.set("supportingNote", "We run the Tuesday meetups.");
  formData.set("claimRequest", "1");

  const values = submissionFormFromFormData(formData, categoryKeys);

  assert.equal(values.claimRequested, true);
  assert.equal(values.submitterRelationship, "Organization representative");
  assert.equal(values.supportingNote, "We run the Tuesday meetups.");
});

test("leaves the claim request off when the checkbox is unchecked", () => {
  const formData = new FormData();
  formData.set("name", "Test organization");

  assert.equal(submissionFormFromFormData(formData, categoryKeys).claimRequested, false);
});
