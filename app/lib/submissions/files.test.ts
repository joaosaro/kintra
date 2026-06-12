import { describe, expect, it } from "vitest";
import { getLogoFile, getPhotoFiles } from "./files";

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
