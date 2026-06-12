import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LogoDropzone, PhotoDropzone } from "./image-dropzone";

class DataTransferStub {
  private filesList: File[] = [];
  items = {
    add: (file: File) => {
      this.filesList.push(file);
    },
  };
  get files() {
    return this.filesList as unknown as FileList;
  }
}

beforeEach(() => {
  let token = 0;
  vi.stubGlobal("DataTransfer", DataTransferStub);
  vi.stubGlobal("crypto", {
    randomUUID: vi.fn(() => `new-token-${++token}`),
  });
  URL.createObjectURL = vi.fn(() => "blob:preview");
  URL.revokeObjectURL = vi.fn();
});

describe("LogoDropzone", () => {
  it("shows an existing logo and marks it for removal", () => {
    render(
      <LogoDropzone
        existingLogo={{
          byteSize: 10,
          mimeType: "image/png",
          objectPath: "logo.png",
          originalName: "logo.png",
          signedUrl: "https://example.test/logo.png",
        }}
        organizationName="Rizoma"
      />,
    );

    expect(screen.getByRole("img", { name: "Rizoma logo" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Remove logo" }));
    expect(screen.getByDisplayValue("1")).toHaveAttribute("name", "removeLogo");
  });

  it("previews a selected valid logo", async () => {
    render(<LogoDropzone organizationName="Rizoma" />);
    const file = new File(["logo"], "logo.webp", { type: "image/webp" });

    fireEvent.change(screen.getByLabelText("Logo"), {
      target: { files: [file] },
    });

    expect(await screen.findByRole("img", { name: "Rizoma logo" })).toHaveAttribute(
      "src",
      "blob:preview",
    );
  });
});

describe("PhotoDropzone", () => {
  it("submits existing photos in their displayed order", () => {
    render(
      <PhotoDropzone
        existingPhotos={[
          {
            byteSize: 10,
            id: "photo-1",
            mimeType: "image/jpeg",
            objectPath: "photo-1.jpg",
            originalName: "First.jpg",
            signedUrl: "https://example.test/first.jpg",
            sortOrder: 0,
          },
          {
            byteSize: 10,
            id: "photo-2",
            mimeType: "image/jpeg",
            objectPath: "photo-2.jpg",
            originalName: "Second.jpg",
            signedUrl: "https://example.test/second.jpg",
            sortOrder: 1,
          },
        ]}
      />,
    );

    expect(screen.getByDisplayValue(/"photo-1"/)).toHaveAttribute(
      "name",
      "photoOrder",
    );
    fireEvent.click(screen.getByRole("button", { name: "Remove First.jpg" }));
    expect(screen.getByDisplayValue(/"photo-2"/)).not.toHaveValue(
      expect.stringContaining("photo-1"),
    );
  });

  it("adds new files to the manifest and enforces three total photos", async () => {
    const { container } = render(<PhotoDropzone existingPhotos={[]} />);
    const files = [
      new File(["1"], "one.jpg", { type: "image/jpeg" }),
      new File(["2"], "two.jpg", { type: "image/jpeg" }),
      new File(["3"], "three.jpg", { type: "image/jpeg" }),
    ];

    fireEvent.change(screen.getByLabelText("Photos"), {
      target: { files },
    });

    await waitFor(() => {
      expect(container.querySelectorAll("img")).toHaveLength(3);
    });
    expect(screen.getByText("3 of 3 photos selected")).toBeVisible();
    expect(screen.getByLabelText("Photos")).toBeDisabled();
  });
});
