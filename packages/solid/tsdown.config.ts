import { defineConfig } from "tsdown"

export default defineConfig({
  entry: { "solid/index": "./src/index.tsx", types: "../shared/types.ts" },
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
