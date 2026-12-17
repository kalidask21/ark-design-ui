import type { StorybookConfig } from "@storybook/react-vite";
import { fileURLToPath } from "node:url";
import { mergeConfig } from "vite";

const pkg = (name: string) => fileURLToPath(new URL(`../../../packages/${name}/src/index.ts`, import.meta.url));

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(ts|tsx)"],
  // RetailLens stories use the app's locally generated placeholder images.
  staticDirs: ["../public"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  framework: { name: "@storybook/react-vite", options: {} },
  // Stories import package source directly: edit a component and Storybook hot-reloads, no build step.
  viteFinal: (cfg) =>
    mergeConfig(cfg, {
      resolve: {
        alias: {
          "@kalidask/ark-core": pkg("core"),
          "@kalidask/ark-headless": pkg("headless"),
          "@kalidask/ark-layout": pkg("layout"),
          "@kalidask/ark-commerce": pkg("commerce"),
          "@kalidask/ark-ui": pkg("ui"),
          "@kalidask/ark-retaillens": pkg("retaillens"),
        },
        dedupe: ["react", "react-dom"],
      },
    }),
};
export default config;
