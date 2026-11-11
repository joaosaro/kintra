import { UserAvatar } from ".";

import type { Meta, StoryObj } from "@storybook/react-vite";
import type { AuthUser } from "~/lib/auth/user";

const user = {
  avatarUrl: null,
  email: "sofia@example.org",
  id: "user_1",
  locale: "en",
  name: "Sofia Almeida",
  role: "member",
} satisfies AuthUser;

const meta = {
  title: "Design System/User Avatar",
  component: UserAvatar,
  args: { user },
} satisfies Meta<typeof UserAvatar>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Fallback: Story = {};

export const Image: Story = {
  args: {
    user: {
      ...user,
      avatarUrl:
        "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23c4dfb5'/%3E%3Ccircle cx='40' cy='31' r='16' fill='%233e7c38'/%3E%3Cpath d='M14 75c5-18 17-27 26-27s21 9 26 27' fill='%233e7c38'/%3E%3C/svg%3E",
    },
  },
};
