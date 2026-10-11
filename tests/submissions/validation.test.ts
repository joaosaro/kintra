import assert from "node:assert/strict";
import test from "node:test";

import {
  submissionFormFromFormData,
  validateSubmission,
} from "../../app/lib/submissions/validation";

test("accepts an exact map location without a textual address in a multipart submission", () => {
  const formData = new FormData();
  formData.set("name", "Test organization");
  formData.set("organizationType", "space");
  formData.set("locationVisibility", "exact");
  formData.set("latitude", "38.727568");
  formData.set("longitude", "-9.147221");
  formData.set("photos", new Blob(["photo"], { type: "image/png" }), "organization.png");

  const values = submissionFormFromFormData(formData);
  const errors = validateSubmission(values, {
    organizationType: "space",
  });

  assert.equal(errors.location, undefined);
});

test("still requires coordinates for an exact location", () => {
  const formData = new FormData();
  formData.set("name", "Test organization");
  formData.set("organizationType", "space");
  formData.set("locationVisibility", "exact");

  const values = submissionFormFromFormData(formData);
  const errors = validateSubmission(values, {
    organizationType: "space",
  });

  assert.equal(errors.location, "Exact locations require coordinates.");
});

test("requires a neighborhood to show the neighborhood's area", () => {
  const formData = new FormData();
  formData.set("name", "Test organization");
  formData.set("city", "Lisbon");
  formData.set("locationVisibility", "neighborhood");

  const errors = validateSubmission(submissionFormFromFormData(formData), {
    organizationType: "space",
  });

  assert.equal(errors.location, "Choose a neighborhood to show its area.");
});

test("accepts a city area without coordinates or a neighborhood", () => {
  const formData = new FormData();
  formData.set("name", "Test organization");
  formData.set("city", "Lisbon");
  formData.set("locationVisibility", "city");

  const errors = validateSubmission(submissionFormFromFormData(formData), {
    organizationType: "space",
  });

  assert.equal(errors.location, undefined);
});
