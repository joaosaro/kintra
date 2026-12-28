import "~/lib/i18n";

import { createMemoryRouter, RouterProvider } from "react-router";

import { ConnectedPeopleTeaser } from "./connected-people-teaser";
import * as styles from "./organization-profile.css";

import type { Meta, StoryObj } from "@storybook/react-vite";

function TeaserStory({ total }: { total: number }) {
  const router = createMemoryRouter(
    [
      {
        path: "/:locale?",
        element: (
          <div style={{ width: 320, maxWidth: "92vw" }}>
            <section className={styles.connectedPanel} aria-labelledby="people-connected-title">
              <ConnectedPeopleTeaser
                organizationSlug="casa-do-bairro"
                preview={{ avatarCount: Math.min(total, 4), total }}
              />
            </section>
          </div>
        ),
      },
    ],
    { initialEntries: ["/en"] },
  );

  return <RouterProvider router={router} />;
}

const meta = {
  title: "Organizations/Connected People Teaser",
  parameters: {
    layout: "padded",
    backgrounds: { default: "paper", values: [{ name: "paper", value: "#FDFDFC" }] },
  },
} satisfies Meta;

export default meta;

type Story = StoryObj;

/** Signed-out view with a single connection: singular copy and one shape. */
export const OnePerson: Story = {
  render: () => <TeaserStory total={1} />,
};

/** Signed-out view with many connections: the shapes stop at four. */
export const Several: Story = {
  render: () => <TeaserStory total={12} />,
};
