import { MemoryRouter } from "react-router";

import { TextLink } from ".";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Design System/TextLink",
  component: TextLink,
  args: { children: "Read how Kintrae handles your data.", to: "/legal/privacy" },
  decorators: [
    (Story) => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
} satisfies Meta<typeof TextLink>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const InSentence: Story = {
  render: (args) => (
    <p style={{ maxWidth: 420, color: "#6B6B6B", fontSize: 14, lineHeight: 1.55 }}>
      Nothing is published automatically. Kintrae reviews each contribution first.{" "}
      <TextLink {...args} />
    </p>
  ),
};

export const External: Story = {
  args: { children: "kintrae.org", external: true, to: "https://kintrae.org" },
};
