import type { StorybookConfig } from "@storybook/react-vite";

function flattenPlugins(plugins: unknown[]): unknown[] {
  return plugins.flatMap((plugin) => (Array.isArray(plugin) ? flattenPlugins(plugin) : plugin));
}

function isNamedPlugin(plugin: unknown): plugin is { name: string } {
  return (
    typeof plugin === "object" &&
    plugin !== null &&
    "name" in plugin &&
    typeof plugin.name === "string"
  );
}

const config: StorybookConfig = {
  stories: ["../app/**/*.stories.@(ts|tsx)"],
  addons: ["@storybook/addon-a11y"],
  framework: {
    name: "@storybook/react-vite",
    options: {},
  },
  viteFinal(config) {
    config.plugins = flattenPlugins(config.plugins ?? []).filter((plugin) => {
      if (!plugin || typeof plugin === "function") {
        return true;
      }

      return !isNamedPlugin(plugin) || !plugin.name.startsWith("react-router");
    }) as typeof config.plugins;

    return config;
  },
};

export default config;
