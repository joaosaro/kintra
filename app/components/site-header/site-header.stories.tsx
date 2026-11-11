import "~/lib/i18n";

import { createMemoryRouter, RouterProvider } from "react-router";

import { SiteHeader } from ".";

import type { Meta, StoryObj } from "@storybook/react-vite";
import type { AuthUser } from "~/lib/auth/user";

const user = {
  avatarUrl: null,
  email: "curator@example.org",
  id: "user_1",
  locale: "en",
  name: "Marta Curator",
  role: "curator",
} satisfies AuthUser;

function HeaderStory({
  currentUser,
  path = "/en",
  pendingOwnershipClaimCount = null,
  pendingReviewCount = null,
}: {
  currentUser: AuthUser | null;
  path?: string;
  pendingOwnershipClaimCount?: number | null;
  pendingReviewCount?: number | null;
}) {
  const router = createMemoryRouter(
    [
      {
        id: "root",
        path: "/:locale?",
        loader: () => ({ pendingOwnershipClaimCount, pendingReviewCount, user: currentUser }),
        element: <SiteHeader />,
      },
    ],
    { initialEntries: [path] },
  );

  return (
    <div style={{ width: "min(1180px, 95vw)" }}>
      <RouterProvider router={router} />
    </div>
  );
}

const meta = {
  title: "Design System/Site Header",
  component: SiteHeader,
  parameters: { layout: "padded" },
} satisfies Meta<typeof SiteHeader>;

export default meta;

type Story = StoryObj<typeof meta>;

export const SignedOut: Story = {
  render: () => <HeaderStory currentUser={null} />,
};

export const SignedIn: Story = {
  render: () => (
    <HeaderStory currentUser={user} pendingOwnershipClaimCount={2} pendingReviewCount={3} />
  ),
};

export const ProfileMode: Story = {
  render: () => <HeaderStory currentUser={user} path="/en/profile" />,
};
