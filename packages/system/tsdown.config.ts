import { defineConfig } from "tsdown"

export default defineConfig({
  entry: {
    index: "./src/index.ts",
    // Internal config-loading regression tests exercise this compiled entry.
    integration: "./src/integration.ts",
    vite: "./src/vite.ts",
    webpack: "./src/webpack.ts",
    rspack: "./src/rspack.ts",
  },
  platform: "node",
  target: "es2022",
  format: ["esm"],
  fixedExtension: false,
  dts: true,
})
