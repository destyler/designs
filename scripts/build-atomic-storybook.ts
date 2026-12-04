import { resolve, join } from "node:path"
import { build } from "vite"
import react from "@vitejs/plugin-react"
import unocss from "unocss/vite"
import tailwind from "@tailwindcss/vite"
import Destyler from "../packages/system/dist/vite.js"

for (const engine of ["unocss", "tailwind"]) {
  const root = resolve("playgrounds/storybook/atomic", engine)
  await build({
    root,
    configFile: false,
    base: "./",
    plugins: [
      react(),
      Destyler(undefined, { components: ["select"], types: false }),
      engine === "unocss"
        ? unocss({ configFile: join(root, "uno.config.ts") })
        : tailwind(),
    ],
    build: {
      outDir: resolve("artifacts/storybook-atomic", engine),
      emptyOutDir: true,
    },
    logLevel: "warn",
  })
}
