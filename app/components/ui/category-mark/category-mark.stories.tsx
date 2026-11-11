import { categories } from "~/lib/organizations/fixtures";

import { CategoryMark } from ".";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Design System/Category Mark",
  component: CategoryMark,
  args: { category: "food", label: "Food" },
} satisfies Meta<typeof CategoryMark>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Food: Story = {};

export const AllCategories: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 18, maxWidth: 520 }}>
      {categories.map((category) => (
        <div
          key={category.key}
          style={{ display: "grid", justifyItems: "center", gap: 8, minWidth: 82 }}
        >
          <CategoryMark category={category.key} label={category.label} />
          <span style={{ fontSize: 12, fontWeight: 650 }}>{category.label}</span>
        </div>
      ))}
    </div>
  ),
};
