import { defineConfig } from "tsdown"

export default defineConfig({
  entry: { "vue/index": "./src/index.ts", types: "../shared/types.ts" },
  platform: "neutral",
  format: ["esm"],
  target: "es2022",
  dts: { vue: true },
  copy: ["../shared/*.css", "../shared/themes"],
  fromVite: true,
})
