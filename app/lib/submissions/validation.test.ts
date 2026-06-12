import { describe, expect, it } from "vitest";

import {
  getSubmissionStatusLabel,
  normalizeSubmissionForm,
  validateLogoFile,
  validatePhotoFiles,
  validateSubmission,
} from "./validation";

function completeForm() {
  return {
    address: "Rua da Esperanca 12",
    categories: ["culture"],
    city: "Lisbon",
    contactEmail: "hello@example.org",
    description: "A neighborhood cultural collective.",
    latitude: "38.7223",
    locationVisibility: "exact",
    longitude: "-9.1393",
    name: "Esperanca Collective",
    neighborhood: "Mouraria",
    sourceUrl: "https://example.org/about",
    submitterRelationship: "Volunteer",
    supportingNote: "",
    websiteUrl: "https://example.org",
  };
}

describe("submission validation", () => {
  it("normalizes whitespace and empty optional values", () => {
    expect(
      normalizeSubmissionForm({
        ...completeForm(),
        name: "  Esperanca Collective  ",
        supportingNote: "   ",
      }),
    ).toMatchObject({
      name: "Esperanca Collective",
      supportingNote: null,
    });
  });

  it("allows incomplete drafts while validating present formats", () => {
    const result = validateSubmission(
      normalizeSubmissionForm({
        ...completeForm(),
        contactEmail: "",
        name: "",
        websiteUrl: "",
      }),
      "draft",
    );

    expect(result).toEqual({});
  });

  it("requires complete fields and either a source or note for review", () => {
    const result = validateSubmission(
      normalizeSubmissionForm({
        ...completeForm(),
        sourceUrl: "",
        supportingNote: "",
      }),
      "submit",
    );

    expect(result.evidence).toBeDefined();
  });

  it("requires coordinates for exact and approximate locations", () => {
    const result = validateSubmission(
      normalizeSubmissionForm({
        ...completeForm(),
        latitude: "",
        locationVisibility: "approximate",
        longitude: "",
      }),
      "submit",
    );

    expect(result.location).toBeDefined();
  });

  it("rejects invalid present email, URL, and coordinates", () => {
    const result = validateSubmission(
      normalizeSubmissionForm({
        ...completeForm(),
        contactEmail: "invalid",
        latitude: "100",
        websiteUrl: "ftp://example.org",
      }),
      "draft",
    );

    expect(result.contactEmail).toBeDefined();
    expect(result.latitude).toBeDefined();
    expect(result.websiteUrl).toBeDefined();
  });

  it("limits photos to three supported images of at most 10 MB", () => {
    expect(
      validatePhotoFiles([
        { name: "one.jpg", size: 1, type: "image/jpeg" },
        { name: "two.png", size: 1, type: "image/png" },
        { name: "three.webp", size: 1, type: "image/webp" },
      ]),
    ).toEqual([]);

    expect(
      validatePhotoFiles([
        { name: "1.jpg", size: 1, type: "image/jpeg" },
        { name: "2.jpg", size: 1, type: "image/jpeg" },
        { name: "3.jpg", size: 1, type: "image/jpeg" },
        { name: "4.jpg", size: 1, type: "image/jpeg" },
      ]),
    ).toContain("Choose no more than 3 photos.");
    expect(
      validatePhotoFiles([
        { name: "bad.gif", size: 1, type: "image/gif" },
        { name: "large.jpg", size: 10 * 1024 * 1024 + 1, type: "image/jpeg" },
      ]),
    ).toHaveLength(2);
  });

  it("accepts JPEG, PNG, and WebP logos up to 2 MB", () => {
    expect(
      validateLogoFile({ name: "logo.png", size: 2 * 1024 * 1024, type: "image/png" }),
    ).toEqual([]);
    expect(
      validateLogoFile({ name: "logo.jpg", size: 1, type: "image/jpeg" }),
    ).toEqual([]);
    expect(
      validateLogoFile({ name: "logo.webp", size: 1, type: "image/webp" }),
    ).toEqual([]);
  });

  it("rejects unsupported or oversized logos", () => {
    expect(
      validateLogoFile({ name: "logo.svg", size: 1, type: "image/svg+xml" }),
    ).toContain("logo.svg must be a JPEG, PNG, or WebP image.");
    expect(
      validateLogoFile({
        name: "large.png",
        size: 2 * 1024 * 1024 + 1,
        type: "image/png",
      }),
    ).toContain("large.png must be 2 MB or smaller.");
  });

  it("formats submission statuses for users", () => {
    expect(getSubmissionStatusLabel("pending_review")).toBe("Under review");
    expect(getSubmissionStatusLabel("draft")).toBe("Draft");
  });
});
