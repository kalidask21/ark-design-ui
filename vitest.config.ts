import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

// Node 22+ has a built-in localStorage that shadows jsdom's and warns on every worker. Switch it off.
const nodeMajor = Number(process.versions.node.split(".")[0]);
const execArgv = nodeMajor >= 22 ? ["--no-experimental-webstorage"] : [];

export default defineConfig({
  resolve: {
    dedupe: ["react", "react-dom"],
    alias: {
      "@kalidask/ark-core": fileURLToPath(new URL("./packages/core/src/index.ts", import.meta.url)),
      "@kalidask/ark-headless": fileURLToPath(new URL("./packages/headless/src/index.ts", import.meta.url)),
      "@kalidask/ark-layout": fileURLToPath(new URL("./packages/layout/src/index.ts", import.meta.url)),
      "@kalidask/ark-ui": fileURLToPath(new URL("./packages/ui/src/index.ts", import.meta.url)),
      "@kalidask/ark-retaillens": fileURLToPath(new URL("./packages/retaillens/src/index.ts", import.meta.url)),
      "@kalidask/ark-commerce": fileURLToPath(new URL("./packages/commerce/src/index.ts", import.meta.url)),
    },
  },
  test: {
    environment: "jsdom",
    include: ["packages/*/src/**/*.test.{ts,tsx}"],
    setupFiles: ["./vitest.setup.ts"],
    poolOptions: { forks: { execArgv }, threads: { execArgv } },
  },
});
