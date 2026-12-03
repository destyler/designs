import { existsSync, readdirSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { join } from "node:path"

const root = fileURLToPath(new URL("../packages/plugins/", import.meta.url))

/** Third-party CSS engines stay in independently installable plugin workspaces. */
export function pluginPackages() {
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
      if (manifest.name !== "@destyler-ui/" + entry.name)
        throw new Error("Invalid plugin workspace name: " + manifest.name)
      return "plugins/" + entry.name
    })
    .sort()
}
