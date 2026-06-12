import { describe, expect, it, vi } from "vitest";
import {
  getSubmissionLogo,
  removeOrganizationLogo,
  uploadOrganizationLogo,
  uploadSubmissionPhotos,
} from "./submissions.server";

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

describe("organization logos", () => {
  it("uploads logo bytes and persists metadata", async () => {
    const bytes = new Uint8Array([1, 2, 3]).buffer;
    const file = {
      arrayBuffer: vi.fn(async () => bytes),
      name: "logo.png",
      size: bytes.byteLength,
      type: "image/png",
    } as unknown as File;
    const upload = vi.fn(async () => ({ error: null }));
    const remove = vi.fn(async () => ({ error: null }));
    const eq = vi.fn(async () => ({ error: null }));
    const update = vi.fn(() => ({ eq }));
    const supabase = {
      from: vi.fn(() => ({ update })),
      storage: {
        from: vi.fn(() => ({ remove, upload })),
      },
    };

    const errors = await uploadOrganizationLogo(
      supabase as never,
      "user-id",
      "organization-id",
      file,
      null,
    );

    expect(errors).toEqual([]);
    expect(upload).toHaveBeenCalledWith(
      expect.stringMatching(
        /^user-id\/organization-id\/logo\/.+\.png$/,
      ),
      bytes,
      { contentType: "image/png", upsert: false },
    );
    expect(update).toHaveBeenCalledWith({
      logo_byte_size: bytes.byteLength,
      logo_mime_type: "image/png",
      logo_object_path: expect.stringMatching(
        /^user-id\/organization-id\/logo\/.+\.png$/,
      ),
      logo_original_name: "logo.png",
    });
  });

  it("removes the previous object after replacing its metadata", async () => {
    const file = {
      arrayBuffer: vi.fn(async () => new ArrayBuffer(1)),
      name: "new.webp",
      size: 1,
      type: "image/webp",
    } as unknown as File;
    const calls: string[] = [];
    const upload = vi.fn(async () => {
      calls.push("upload");
      return { error: null };
    });
    const remove = vi.fn(async () => {
      calls.push("remove");
      return { error: null };
    });
    const eq = vi.fn(async () => {
      calls.push("update");
      return { error: null };
    });
    const supabase = {
      from: vi.fn(() => ({ update: vi.fn(() => ({ eq })) })),
      storage: { from: vi.fn(() => ({ remove, upload })) },
    };

    await uploadOrganizationLogo(
      supabase as never,
      "user-id",
      "organization-id",
      file,
      {
        byteSize: 10,
        mimeType: "image/png",
        objectPath: "user-id/organization-id/logo/old.png",
        originalName: "old.png",
      },
    );

    expect(calls).toEqual(["upload", "update", "remove"]);
    expect(remove).toHaveBeenCalledWith([
      "user-id/organization-id/logo/old.png",
    ]);
  });

  it("creates a signed URL for stored logo metadata", async () => {
    const createSignedUrl = vi.fn(async () => ({
      data: { signedUrl: "https://example.test/signed-logo" },
      error: null,
    }));
    const supabase = {
      storage: { from: vi.fn(() => ({ createSignedUrl })) },
    };
    const logo = {
      byteSize: 10,
      mimeType: "image/png",
      objectPath: "user-id/organization-id/logo/logo.png",
      originalName: "logo.png",
    };

    await expect(
      getSubmissionLogo(supabase as never, logo, true),
    ).resolves.toEqual({
      ...logo,
      signedUrl: "https://example.test/signed-logo",
    });
    expect(createSignedUrl).toHaveBeenCalledWith(logo.objectPath, 60 * 15);
  });

  it("clears metadata before removing the stored logo object", async () => {
    const calls: string[] = [];
    const eq = vi.fn(async () => {
      calls.push("update");
      return { error: null };
    });
    const remove = vi.fn(async () => {
      calls.push("remove");
      return { error: null };
    });
    const supabase = {
      from: vi.fn(() => ({ update: vi.fn(() => ({ eq })) })),
      storage: { from: vi.fn(() => ({ remove })) },
    };
    const logo = {
      byteSize: 10,
      mimeType: "image/png",
      objectPath: "user-id/organization-id/logo/logo.png",
      originalName: "logo.png",
    };

    await removeOrganizationLogo(
      supabase as never,
      "organization-id",
      logo,
    );

    expect(calls).toEqual(["update", "remove"]);
    expect(remove).toHaveBeenCalledWith([logo.objectPath]);
  });
});
