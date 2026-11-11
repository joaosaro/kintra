import { Icon } from "~/components/icons";

import { Button, ButtonLink, IconButton } from ".";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Design System/Button",
  component: Button,
  args: { children: "Continue" },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = { args: { variant: "primary" } };

export const Secondary: Story = {};

export const Quiet: Story = { args: { variant: "quiet" } };

export const Danger: Story = { args: { variant: "danger" } };

export const Loading: Story = { args: { loading: true, variant: "primary" } };

export const Disabled: Story = { args: { disabled: true } };

export const WithIcons: Story = {
  args: {
    leadingIcon: <Icon name="spark" />,
    trailingIcon: <Icon name="arrow-right" />,
  },
};

export const LinkButton: Story = {
  render: () => (
    <ButtonLink to="/ideas/new" variant="primary">
      Start your own community
    </ButtonLink>
  ),
};

export const IconOnly: Story = {
  render: () => (
    <IconButton aria-label="Save">
      <Icon name="bookmark" />
    </IconButton>
  ),
};
