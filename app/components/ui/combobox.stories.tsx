import { useState } from "react";

import { Combobox } from "./combobox";

import type { Meta, StoryObj } from "@storybook/react-vite";

const options = [
  { value: "community", label: "Community" },
  { value: "culture", label: "Culture" },
  { value: "education", label: "Education" },
  { value: "environment", label: "Environment" },
];

const meta = {
  title: "Design System/Combobox",
  component: Combobox,
  args: {
    inputLabel: "Choose a category",
    onChange: () => undefined,
    options,
    placeholder: "Search categories",
    value: "",
  },
} satisfies Meta<typeof Combobox>;
export default meta;
type Story = StoryObj<typeof meta>;

function SingleStory(args: React.ComponentProps<typeof Combobox>) {
  const [value, setValue] = useState<string>("");
  return <Combobox {...args} onChange={(next) => setValue(next as string)} value={value} />;
}

function MultipleStory(args: React.ComponentProps<typeof Combobox>) {
  const [value, setValue] = useState<string[]>(["community"]);
  return (
    <Combobox {...args} multiple onChange={(next) => setValue(next as string[])} value={value} />
  );
}

function CustomValuesStory(args: React.ComponentProps<typeof Combobox>) {
  const [value, setValue] = useState<string[]>([]);
  return (
    <Combobox {...args} multiple onChange={(next) => setValue(next as string[])} value={value} />
  );
}

export const Single: Story = {
  render: (args) => <SingleStory {...args} />,
};
export const Multiple: Story = {
  render: (args) => <MultipleStory {...args} />,
};
export const CustomValues: Story = {
  args: { allowCustomValue: true },
  render: (args) => <CustomValuesStory {...args} />,
};
export const Disabled: Story = { args: { disabled: true, value: "community" } };
