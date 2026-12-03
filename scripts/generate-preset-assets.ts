/** Generate the public static CSS and type metadata from a built preset. */
import { writeFile } from "node:fs/promises"
import { join, relative, resolve } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { presetPackages } from "./preset-packages.ts"
const packages = fileURLToPath(new URL("../packages/", import.meta.url))
const project = relative(packages, process.cwd()).split("\\").join("/")
if (!presetPackages().includes(project))
  throw new Error("Run preset asset generation from a preset workspace")
const { createSystem } = await import("../packages/system/dist/index.js")
const dist = resolve(packages, project, "dist")
const { default: createPreset } = await import(
  pathToFileURL(join(dist, "index.js")).href
)
if (typeof createPreset !== "function")
  throw new Error(project + " must export a preset factory as default")
const system = createSystem({ presets: [createPreset()] })
await writeFile(join(dist, "styles.css"), system.generateCSS())
await writeFile(join(dist, "generated.d.ts"), system.generateTypes())
