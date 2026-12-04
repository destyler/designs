import { defineConfig } from "tsdown"

export default defineConfig({
  entry: "./src/index.ts",
  platform: "node",
  target: "es2022",
  format: ["esm"],
  fixedExtension: false,
  dts: true,
})
