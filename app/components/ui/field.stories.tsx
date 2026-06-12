import { Field, Select, TextArea, TextInput } from "./field";

import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = {
  title: "Design System/Field",
  component: Field,
} satisfies Meta<typeof Field>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Text: Story = {
  args: {
    label: "Organization name",
    hint: "Use the public name.",
    children: <TextInput placeholder="Enter a name" />,
  },
};
export const Invalid: Story = {
  args: {
    label: "Email",
    error: "Enter a valid email address.",
    children: <TextInput type="email" defaultValue="invalid" />,
  },
};
export const Disabled: Story = {
  args: { label: "Locked value", children: <TextInput disabled defaultValue="Read only" /> },
};
export const LongText: Story = {
  args: { label: "Description", children: <TextArea placeholder="Describe it" /> },
};
export const Choice: Story = {
  args: {
    label: "City",
    children: (
      <Select defaultValue="lisbon">
        <option value="lisbon">Lisbon</option>
        <option value="porto">Porto</option>
      </Select>
    ),
  },
};
