import { describe, expect, it } from "vitest";

import {
  getLogoFile,
  getOrderedPhotoUpload,
  getPhotoFiles,
} from "./files";

describe("getPhotoFiles", () => {
  it("accepts file entries from a different runtime realm", () => {
    const photo = {
      arrayBuffer: async () => new ArrayBuffer(0),
      name: "photo.jpg",
      size: 123,
      stream: () => new ReadableStream(),
      text: async () => "",
      type: "image/jpeg",
    };
    const formData = {
      getAll: () => [photo, "not-a-file"],
    } as unknown as FormData;

    expect(getPhotoFiles(formData)).toEqual([photo]);
  });

  it("ignores empty file entries", () => {
    const emptyPhoto = {
      arrayBuffer: async () => new ArrayBuffer(0),
      name: "",
      size: 0,
      stream: () => new ReadableStream(),
      text: async () => "",
      type: "application/octet-stream",
    };
    const formData = {
      getAll: () => [emptyPhoto],
    } as unknown as FormData;

    expect(getPhotoFiles(formData)).toEqual([]);
  });

  it("gets one non-empty logo file from a different runtime realm", () => {
    const logo = {
      arrayBuffer: async () => new ArrayBuffer(0),
      name: "logo.png",
      size: 123,
      stream: () => new ReadableStream(),
      text: async () => "",
      type: "image/png",
    };
    const formData = {
      get: () => logo,
    } as unknown as FormData;

    expect(getLogoFile(formData)).toBe(logo);
  });

  it("ignores an empty logo file entry", () => {
    const formData = {
      get: () => ({
        arrayBuffer: async () => new ArrayBuffer(0),
        name: "",
        size: 0,
        type: "application/octet-stream",
      }),
    } as unknown as FormData;

    expect(getLogoFile(formData)).toBeNull();
  });
});

describe("getOrderedPhotoUpload", () => {
  function photo(name = "photo.jpg") {
    return new File(["photo"], name, { type: "image/jpeg" });
  }

  it("maps ordered existing photos and tokenized new files", () => {
    const file = photo();
    const formData = new FormData();
    formData.append(
      "photoOrder",
      JSON.stringify([
        { kind: "existing", id: "photo-1" },
        { kind: "new", token: "new-1" },
      ]),
    );
    formData.append("photoTokens", JSON.stringify(["new-1"]));
    formData.append("photos", file);

    const result = getOrderedPhotoUpload(formData);

    expect(result.error).toBeNull();
    expect(result.data?.order).toEqual([
      { kind: "existing", id: "photo-1" },
      { kind: "new", token: "new-1" },
    ]);
    expect(result.data?.filesByToken.get("new-1")).toBe(file);
  });

  it.each([
    ["malformed JSON", "{", "[]"],
    [
      "duplicate existing IDs",
      JSON.stringify([
        { kind: "existing", id: "photo-1" },
        { kind: "existing", id: "photo-1" },
      ]),
      "[]",
    ],
    [
      "duplicate new tokens",
      JSON.stringify([
        { kind: "new", token: "new-1" },
        { kind: "new", token: "new-1" },
      ]),
      JSON.stringify(["new-1", "new-1"]),
    ],
    [
      "more than three entries",
      JSON.stringify([
        { kind: "existing", id: "1" },
        { kind: "existing", id: "2" },
        { kind: "existing", id: "3" },
        { kind: "existing", id: "4" },
      ]),
      "[]",
    ],
  ])("rejects %s", (_, order, tokens) => {
    const formData = new FormData();
    formData.append("photoOrder", order);
    formData.append("photoTokens", tokens);

    expect(getOrderedPhotoUpload(formData)).toEqual({
      data: null,
      error: expect.any(String),
    });
  });

  it("rejects token and file count mismatches", () => {
    const formData = new FormData();
    formData.append(
      "photoOrder",
      JSON.stringify([{ kind: "new", token: "new-1" }]),
    );
    formData.append("photoTokens", JSON.stringify(["new-1"]));

    expect(getOrderedPhotoUpload(formData)).toEqual({
      data: null,
      error: expect.any(String),
    });
  });
});
