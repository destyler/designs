import { existsSync, readdirSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { join } from "node:path"

const root = fileURLToPath(new URL("../packages/presets/", import.meta.url))

/** Each nested workspace exports its preset factory as the default export. */
export function presetPackages() {
  return readdirSync(root, { withFileTypes: true })
    .filter(
      (entry) =>
        entry.isDirectory() &&
        existsSync(join(root, entry.name, "package.json")),
    )
    .map((entry) => {
      const manifest = JSON.parse(
        readFileSync(join(root, entry.name, "package.json"), "utf8"),
      )
      if (manifest.name !== "@destyler-ui/preset-" + entry.name)
        throw new Error("Invalid preset workspace name: " + manifest.name)
      return "presets/" + entry.name
    })
    .sort()
}
