import { Chip } from "./chip";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Design System/Chip",
  component: Chip,
  args: { children: "Community" },
} satisfies Meta<typeof Chip>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Removable: Story = {
  args: { onRemove: () => undefined, removeLabel: "Remove Community" },
};
