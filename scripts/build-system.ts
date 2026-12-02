import { execFileSync } from "node:child_process"
import { rm, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { presetPackages } from "./preset-packages.ts"
const root = new URL("../", import.meta.url)
const tsc = fileURLToPath(new URL("node_modules/typescript/bin/tsc", root))
const presets = presetPackages()
execFileSync(
  process.execPath,
  [fileURLToPath(new URL("scripts/sync-recipe-contract.ts", root))],
  { stdio: "inherit" },
)
for (const pkg of ["system", ...presets]) {
  const dir = new URL("packages/" + pkg + "/", root)
  await rm(new URL("dist/", dir), { recursive: true, force: true })
  execFileSync(
    process.execPath,
    [tsc, "-p", fileURLToPath(new URL("tsconfig.json", dir))],
    { stdio: "inherit" },
  )
}
const { createSystem } = await import("../packages/system/dist/index.js")
for (const pkg of presets) {
  const dir = new URL("packages/" + pkg + "/dist/", root)
  const { default: createPreset } = await import(new URL("index.js", dir).href)
  if (typeof createPreset !== "function")
    throw new Error(pkg + " must export a preset factory as default")
  const system = createSystem({ presets: [createPreset()] })
  await writeFile(new URL("styles.css", dir), system.generateCSS())
  await writeFile(new URL("generated.d.ts", dir), system.generateTypes())
}
