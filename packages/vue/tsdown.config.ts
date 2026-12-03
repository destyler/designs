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
    "vue/index": "./src/index.ts",
    types: "../shared/types.ts",
    ...componentEntries,
  },
  platform: "neutral",
  format: ["esm"],
  target: "es2022",
  dts: { vue: true },
  copy: ["../shared/*.css", "../shared/themes"],
  fromVite: true,
})
