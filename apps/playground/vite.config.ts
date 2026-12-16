import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

// Source aliases: edit a primitive and the playground hot-reloads, no package build needed.
export default defineConfig({
  base: "./",
  plugins: [react()],
  resolve: {
    alias: {
      "@kalidask/ark-headless": fileURLToPath(new URL("../../packages/headless/src/index.ts", import.meta.url)),
      "@kalidask/ark-layout": fileURLToPath(new URL("../../packages/layout/src/index.ts", import.meta.url)),
      "@kalidask/ark-commerce": fileURLToPath(new URL("../../packages/commerce/src/index.ts", import.meta.url)),
      "@kalidask/ark-core": fileURLToPath(new URL("../../packages/core/src/index.ts", import.meta.url)),
    },
    dedupe: ["react", "react-dom"],
  },
});
