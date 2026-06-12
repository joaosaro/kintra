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

export const Single: Story = {
  render: (args) => {
    const [value, setValue] = useState<string>("");
    return <Combobox {...args} onChange={(next) => setValue(next as string)} value={value} />;
  },
};
export const Multiple: Story = {
  render: (args) => {
    const [value, setValue] = useState<string[]>(["community"]);
    return (
      <Combobox
        {...args}
        multiple
        onChange={(next) => setValue(next as string[])}
        value={value}
      />
    );
  },
};
export const CustomValues: Story = {
  args: { allowCustomValue: true },
  render: (args) => {
    const [value, setValue] = useState<string[]>([]);
    return (
      <Combobox
        {...args}
        multiple
        onChange={(next) => setValue(next as string[])}
        value={value}
      />
    );
  },
};
export const Disabled: Story = { args: { disabled: true, value: "community" } };
