import "~/lib/i18n";

import { LogoDropzone, PhotoDropzone } from ".";

import type { Meta, StoryObj } from "@storybook/react-vite";
import type { SubmissionLogo, SubmissionPhoto } from "~/lib/submissions/types";

const imageUrl = (background: string, foreground: string, label: string) =>
  `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 640 480'%3E%3Crect width='640' height='480' fill='${encodeURIComponent(
    background,
  )}'/%3E%3Ccircle cx='320' cy='220' r='116' fill='${encodeURIComponent(
    foreground,
  )}' opacity='.86'/%3E%3Ctext x='320' y='390' text-anchor='middle' font-family='Arial' font-size='42' font-weight='700' fill='${encodeURIComponent(
    foreground,
  )}'%3E${label}%3C/text%3E%3C/svg%3E`;

const existingLogo = {
  byteSize: 43_200,
  mimeType: "image/svg+xml",
  objectPath: "logos/community-kitchen.svg",
  originalName: "community-kitchen.svg",
  signedUrl: imageUrl("#f6f4ef", "#3e7c38", "CK"),
} satisfies SubmissionLogo;

const existingPhotos = [
  {
    byteSize: 84_000,
    id: "photo_1",
    mimeType: "image/svg+xml",
    objectPath: "photos/garden.svg",
    originalName: "garden-workshop.svg",
    signedUrl: imageUrl("#c4dfb5", "#3e7c38", "Garden"),
    sortOrder: 1,
  },
  {
    byteSize: 79_000,
    id: "photo_2",
    mimeType: "image/svg+xml",
    objectPath: "photos/meal.svg",
    originalName: "shared-meal.svg",
    signedUrl: imageUrl("#f5b29e", "#b94f34", "Meal"),
    sortOrder: 2,
  },
] satisfies SubmissionPhoto[];

const meta = {
  title: "Design System/Image Dropzone",
  parameters: { layout: "padded" },
} satisfies Meta;

export default meta;

type Story = StoryObj<typeof meta>;

export const EmptyLogo: Story = {
  render: () => (
    <div style={{ width: 180 }}>
      <LogoDropzone organizationName="Community Kitchen" />
    </div>
  ),
};

export const ExistingLogo: Story = {
  render: () => (
    <div style={{ width: 180 }}>
      <LogoDropzone existingLogo={existingLogo} organizationName="Community Kitchen" />
    </div>
  ),
};

export const EmptyPhotos: Story = {
  render: () => (
    <div style={{ width: "min(520px, 90vw)" }}>
      <PhotoDropzone existingPhotos={[]} />
    </div>
  ),
};

export const ExistingPhotos: Story = {
  render: () => (
    <div style={{ width: "min(720px, 90vw)" }}>
      <PhotoDropzone existingPhotos={existingPhotos} />
    </div>
  ),
};
