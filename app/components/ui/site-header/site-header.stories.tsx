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
  mode,
  path = "/en",
  pendingOwnershipClaimCount = null,
  pendingReviewCount = null,
}: {
  currentUser: AuthUser | null;
  mode: "discovery" | "profile";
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
        element: <SiteHeader mode={mode} />,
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
  args: { mode: "discovery" },
  parameters: { layout: "padded" },
} satisfies Meta<typeof SiteHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SignedOut: Story = {
  render: () => <HeaderStory currentUser={null} mode="discovery" />,
};

export const SignedIn: Story = {
  render: () => (
    <HeaderStory
      currentUser={user}
      mode="discovery"
      pendingOwnershipClaimCount={2}
      pendingReviewCount={3}
    />
  ),
};

export const ProfileMode: Story = {
  render: () => <HeaderStory currentUser={user} mode="profile" path="/en/profile" />,
};
