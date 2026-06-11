import { describe, expect, it } from "vitest";
import { getPhotoFiles } from "./files";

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
});
