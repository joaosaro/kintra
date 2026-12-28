import "~/lib/i18n";

import { createMemoryRouter, RouterProvider } from "react-router";

import { JoinPromptCard } from "./join-prompt-card";

import type { Meta, StoryObj } from "@storybook/react-vite";

function PromptStory() {
  const router = createMemoryRouter(
    [
      {
        path: "/:locale?",
        element: (
          <JoinPromptCard
            loginPath="/en/login?next=%2Fen%2Forganizations%2Fcasa-do-bairro&context=join-prompt"
            onAccept={() => {}}
            onClose={() => {}}
          />
        ),
      },
    ],
    { initialEntries: ["/en"] },
  );

  return <RouterProvider router={router} />;
}

const meta = {
  title: "Auth/Join Prompt",
  parameters: {
    layout: "fullscreen",
    backgrounds: { default: "paper", values: [{ name: "paper", value: "#FDFDFC" }] },
  },
} satisfies Meta;

export default meta;

type Story = StoryObj;

/** The open invitation, pinned to the page edge as on a community profile. */
export const Open: Story = {
  render: () => <PromptStory />,
};
