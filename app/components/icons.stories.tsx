import { Icon, type IconName } from "./icons";

import type { Meta, StoryObj } from "@storybook/react-vite";

const iconNames: IconName[] = [
  "arrow-left",
  "arrow-right",
  "bookmark",
  "check-circle",
  "chevron-down",
  "clock",
  "collapse",
  "expand",
  "external",
  "grid",
  "grip",
  "instagram",
  "mail",
  "map-pin",
  "minus",
  "phone",
  "plus",
  "search",
  "share",
  "spark",
  "target",
  "upload",
  "users",
  "world",
  "x",
];

const meta = {
  title: "Design System/Icons",
  component: Icon,
  args: { name: "spark" },
  parameters: { layout: "padded" },
} satisfies Meta<typeof Icon>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Inventory: Story = {
  render: () => (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))",
        gap: 16,
        width: "min(760px, 90vw)",
      }}
    >
      {iconNames.map((name) => (
        <div
          key={name}
          style={{
            display: "grid",
            justifyItems: "center",
            gap: 8,
            padding: 12,
            border: "1px solid #dfd9cd",
            borderRadius: 8,
            background: "#fffdfa",
          }}
        >
          <Icon name={name} />
          <span style={{ fontSize: 12, fontWeight: 650 }}>{name}</span>
        </div>
      ))}
    </div>
  ),
};
