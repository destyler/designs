import { readdirSync } from "node:fs"
import { defineConfig } from "tsdown"

const componentEntries = Object.fromEntries(
  readdirSync(new URL("./src/components/", import.meta.url), {
    withFileTypes: true,
  })
    .filter((entry) => entry.isDirectory())
    .map(({ name }) => [
      `components/${name}/index`,
      `./src/components/${name}/index.ts`,
    ]),
)

export default defineConfig({
  entry: {
    "solid/index": "./src/index.tsx",
    types: "../shared/types.ts",
    ...componentEntries,
  },
  platform: "neutral",
  format: ["esm"],
  target: "es2022",
  dts: true,
  copy: ["../shared/*.css", "../shared/themes"],
  // Preserve Solid JSX so consumers can compile DOM, SSR and hydration targets.
  inputOptions: { transform: { jsx: "preserve" } },
  outExtensions: () => ({ js: ".jsx" }),
  outputOptions(options) {
    // The types-only public entry remains importable from plain Node ESM.
    options.entryFileNames = (chunk) =>
      chunk.name === "types" ? "types.js" : "[name].jsx"
  },
})
