// Builds dist-embed/ark-chat.js: one self-contained file for <script src>, React and CSS bundled in.
import { build } from "esbuild";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { createRequire } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
const pkg = (name) => resolve(here, `../../${name}/src/index.ts`);
// Exactly one React in the bundle, whatever each workspace package resolves on its own.
const req = createRequire(import.meta.url);
const one = (id) => dirname(req.resolve(`${id}/package.json`));

const cssText = {
  name: "css-text",
  setup(b) {
    b.onResolve({ filter: /\.css\?text$/ }, (args) => ({ path: resolve(args.resolveDir, args.path.replace(/\?text$/, "")), namespace: "css-text" }));
    b.onLoad({ filter: /.*/, namespace: "css-text" }, async (args) => ({ contents: await readFile(args.path, "utf8"), loader: "text" }));
  },
};

await build({
  entryPoints: [resolve(here, "chat-embed.tsx")],
  outfile: resolve(here, "../dist-embed/ark-chat.js"),
  bundle: true,
  format: "iife",
  globalName: "ArkChat",
  platform: "browser",
  target: "es2019",
  jsx: "automatic",
  minify: true,
  sourcemap: true,
  legalComments: "none",
  define: { "process.env.NODE_ENV": '"production"' },
  alias: {
    "@kalidask/ark-core": pkg("core"),
    "@kalidask/ark-headless": pkg("headless"),
    "@kalidask/ark-commerce": pkg("commerce"),
    "@kalidask/ark-layout": pkg("layout"),
    react: one("react"),
    "react-dom": one("react-dom"),
  },
  plugins: [cssText],
  logLevel: "info",
});
