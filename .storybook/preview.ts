import "@fontsource/jost/latin-500.css";
import "@fontsource/jost/latin-600.css";
import "@fontsource/jost/latin-700.css";
import "../app/styles/global.css";

import type { Preview } from "@storybook/react-vite";

const preview: Preview = {
  parameters: {
    a11y: {
      test: "todo",
    },
    backgrounds: {
      // Brand values — mirror app/styles/theme.css.ts (paper / soft).
      default: "paper",
      values: [
        { name: "paper", value: "#FDFDFC" },
        { name: "soft", value: "#F2F0EB" },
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
