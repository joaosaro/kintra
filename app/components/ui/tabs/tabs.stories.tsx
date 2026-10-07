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

export const Underline: Story = {
  args: {
    variant: "underline",
    tabs: [
      { id: "legal-form", label: "Legal form", content: <p>Association, cooperative…</p> },
      {
        id: "structure",
        label: "Structure",
        indicator: true,
        content: <p>Single or multi-space.</p>,
      },
      { id: "political", label: "Political statement", content: <p>Stated alignment.</p> },
      { id: "religious", label: "Religious affiliation", content: <p>Faith-based or not.</p> },
    ],
  },
};

export const UnderlineSmall: Story = {
  args: {
    ...Underline.args,
    size: "small",
  },
};
