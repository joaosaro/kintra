import { categories } from "~/lib/organizations/fixtures";

import { CommunityIllustration } from ".";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Design System/Community Illustration",
  component: CommunityIllustration,
  args: { category: "culture", seed: "renovar-a-mouraria" },
  parameters: { layout: "padded" },
  decorators: [
    (Story) => (
      <div style={{ position: "relative", height: 320, borderRadius: 14, overflow: "hidden" }}>
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof CommunityIllustration>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Hero: Story = {};

export const AllCategories: Story = {
  decorators: [],
  parameters: { layout: "padded" },
  render: () => (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, 280px)", gap: 16 }}>
      {categories.map((category) => (
        <div
          key={category.key}
          style={{ position: "relative", height: 150, borderRadius: 6, overflow: "hidden" }}
        >
          <CommunityIllustration category={category.key} seed={category.key} />
        </div>
      ))}
    </div>
  ),
};
