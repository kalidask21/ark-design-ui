import * as React from "react";
import type { Preview } from "@storybook/react-vite";
import "../../../packages/ui/src/styles.css";
import "../src/stories.css";

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "Colour theme",
      toolbar: { title: "Theme", icon: "contrast", items: [{ value: "light", title: "Light" }, { value: "dark", title: "Dark" }], dynamicTitle: true },
    },
    retailer: {
      description: "RetailLens retailer theme",
      toolbar: { title: "Retailer", icon: "paintbrush", items: ["walmart", "amazon", "target"], dynamicTitle: true },
    },
  },
  initialGlobals: { theme: "light", retailer: "walmart" },
  decorators: [
    (Story, ctx) => {
      const theme = ctx.globals.theme ?? "light";
      React.useEffect(() => {
        document.documentElement.dataset.theme = theme;
      }, [theme]);
      return (
        <div className="ark-root sb-canvas" data-layout={ctx.parameters.layout ?? "padded"}>
          <Story />
        </div>
      );
    },
  ],
  parameters: {
    layout: "padded",
    controls: { matchers: { color: /(background|color|swatch)$/i } },
    a11y: { test: "error" },
    options: {
      storySort: { order: ["Introduction", "Foundations", "Components", ["Actions", "Forms", "Commerce", "Merchandising", "Overlays"], "Patterns", "Layout", "Headless", "RetailLens"] },
    },
  },
  tags: ["autodocs"],
};
export default preview;
