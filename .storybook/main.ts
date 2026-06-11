import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  stories: ["../app/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-a11y"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  viteFinal(config) {
    config.plugins = config.plugins?.flat(Infinity).filter((plugin) => {
      if (!plugin || typeof plugin === "function") {
        return true;
      }
      return !plugin.name.startsWith("react-router");
    }) as typeof config.plugins;
    return config;
  },
};

export default config;
