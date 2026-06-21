import { Alert } from ".";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Design System/Alert",
  component: Alert,
  args: { children: "This is a concise status message." },
} satisfies Meta<typeof Alert>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Info: Story = {};

export const Success: Story = { args: { tone: "success" } };

export const Warning: Story = { args: { tone: "warning" } };

export const Error: Story = { args: { tone: "error" } };
