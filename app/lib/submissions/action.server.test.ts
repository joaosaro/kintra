import { beforeEach, describe, expect, it, vi } from "vitest";

import { handleSubmissionAction } from "./action.server";
import { createDraft } from "./submissions.server";

vi.mock("./submissions.server", () => ({
  createDraft: vi.fn(),
  getSubmissionPhotos: vi.fn(),
  reconcileSubmissionPhotos: vi.fn(),
  removeOrganizationLogo: vi.fn(),
  submitDraft: vi.fn(),
  updateDraft: vi.fn(),
  uploadOrganizationLogo: vi.fn(),
}));

describe("handleSubmissionAction photo payload", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects a malformed photo manifest before saving a draft", async () => {
    const formData = new FormData();
    formData.set("intent", "draft");
    formData.set("photoOrder", "{");
    formData.set("photoTokens", "[]");

    const result = await handleSubmissionAction({
      formData,
      headers: new Headers(),
      locale: "en",
      supabase: {} as never,
      user: { id: "user-1" } as never,
    });

    expect(createDraft).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      data: {
        errors: { form: "The photo selection could not be read." },
      },
      init: { status: 400 },
    });
  });
});
