import "~/lib/i18n";

import { createMemoryRouter, RouterProvider } from "react-router";

import { ReplayBanner } from "./replay-banner";

import type { Meta, StoryObj } from "@storybook/react-vite";

function ReplayBannerStory() {
  const router = createMemoryRouter(
    [{ path: "/:locale?", element: <ReplayBanner onChoose={() => undefined} /> }],
    { initialEntries: ["/en"] },
  );

  return <RouterProvider router={router} />;
}

const meta = {
  title: "Features/Replay Banner",
  component: ReplayBannerStory,
} satisfies Meta<typeof ReplayBannerStory>;

export default meta;

type Story = StoryObj<typeof meta>;

export const FirstVisit: Story = {};
