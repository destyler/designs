import { defineConfig } from "tsdown"

export default defineConfig({
  entry: { "react/index": "./src/index.tsx", types: "../shared/types.ts" },
  platform: "neutral",
  format: ["esm"],
  target: "es2022",
  dts: true,
  copy: ["../shared/*.css", "../shared/themes"],
  // All React wrappers use hooks. Keep their RSC client boundary in the bundle.
  banner: '"use client";',
})
