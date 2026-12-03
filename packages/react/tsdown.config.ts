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
    "react/index": "./src/index.tsx",
    types: "../shared/types.ts",
    ...componentEntries,
  },
  platform: "neutral",
  format: ["esm"],
  target: "es2022",
  dts: true,
  copy: ["../shared/*.css", "../shared/themes"],
  // All React wrappers use hooks. Keep their RSC client boundary in the bundle.
  banner: '"use client";',
})
