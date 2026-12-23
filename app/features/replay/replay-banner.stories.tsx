import { ReplayBanner } from "./replay-banner";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Features/Replay Banner",
  component: ReplayBanner,
  args: { onChoose: () => undefined },
} satisfies Meta<typeof ReplayBanner>;

export default meta;

type Story = StoryObj<typeof meta>;

export const FirstVisit: Story = {};
