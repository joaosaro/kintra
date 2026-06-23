import { Tabs } from ".";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Design System/Tabs",
  component: Tabs,
  args: {
    label: "Example sections",
    tabs: [
      { id: "faq", label: "FAQs", content: <p>Answers to common questions.</p> },
      { id: "manifesto", label: "Manifesto", content: <p>Principles and purpose.</p> },
    ],
  },
} satisfies Meta<typeof Tabs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Small: Story = {
  args: {
    size: "small",
  },
};
