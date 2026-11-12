import { categoryIcons, categoryPaletteIds, categoryPalettes } from "~/lib/categories/presets";

import { CategoryMark } from ".";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Design System/Category Mark",
  component: CategoryMark,
  args: { category: { ...categoryPalettes.green, icon: "sprout" }, label: "Food" },
} satisfies Meta<typeof CategoryMark>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Food: Story = {};

export const AllIcons: Story = {
  parameters: { layout: "padded" },
  render: () => (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 18, maxWidth: 520 }}>
      {categoryIcons.map((icon, index) => (
        <div key={icon} style={{ display: "grid", justifyItems: "center", gap: 8, minWidth: 82 }}>
          <CategoryMark
            category={{
              ...categoryPalettes[categoryPaletteIds[index % categoryPaletteIds.length]],
              icon,
            }}
            label={icon}
          />
          <span style={{ fontSize: 12, fontWeight: 650 }}>{icon}</span>
        </div>
      ))}
    </div>
  ),
};
