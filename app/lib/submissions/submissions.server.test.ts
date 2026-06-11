import { describe, expect, it, vi } from "vitest";
import { uploadSubmissionPhotos } from "./submissions.server";

describe("uploadSubmissionPhotos", () => {
  it("uploads the bytes from cross-runtime file objects", async () => {
    const bytes = new Uint8Array([0xff, 0xd8, 0xff]).buffer;
    const file = {
      arrayBuffer: vi.fn(async () => bytes),
      name: "photo.jpg",
      size: bytes.byteLength,
      type: "image/jpeg",
    } as unknown as File;
    const upload = vi.fn(async () => ({ error: null }));
    const insert = vi.fn(async () => ({ error: null }));
    const supabase = {
      from: vi.fn(() => ({ insert })),
      storage: {
        from: vi.fn(() => ({
          remove: vi.fn(async () => ({ error: null })),
          upload,
        })),
      },
    };

    const errors = await uploadSubmissionPhotos(
      supabase as never,
      "user-id",
      "organization-id",
      [file],
      [],
    );

    expect(errors).toEqual([]);
    expect(file.arrayBuffer).toHaveBeenCalledOnce();
    expect(upload).toHaveBeenCalledWith(
      expect.stringMatching(/^user-id\/organization-id\/.+\.jpg$/),
      bytes,
      { contentType: "image/jpeg", upsert: false },
    );
  });
});
