import type { Preview } from "@storybook/react-vite";
import "../app/styles/global.css";

const preview: Preview = {
  parameters: {
    a11y: {
      test: "todo",
    },
    backgrounds: {
      default: "paper",
      values: [
        { name: "paper", value: "#fffdfa" },
        { name: "soft", value: "#f6f4ef" },
      ],
    },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    layout: "centered",
  },
};

export default preview;
