/** Svelte's official packager requires one input root. Prepare that root
 * with unchanged framework/shared source paths and the existing theme assets. */
import { cp, mkdir, readdir, rm } from "node:fs/promises"
import { basename, join } from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("../packages/", import.meta.url))
const project = join(root, "svelte")
const stage = join(project, "artifacts/package-source")
const shared = join(root, "shared")
await rm(stage, { recursive: true, force: true })
await mkdir(join(stage, "shared"), { recursive: true })
await cp(join(project, "src"), join(stage, "svelte/src"), {
  recursive: true,
  filter: (source) => {
    const name = basename(source)
    return (
      name !== "svelte.config.js" &&
      name !== "test" &&
      !/\.(test|stories)\./.test(name)
    )
  },
})
await mkdir(join(stage, "system/src"), { recursive: true })
await cp(
  join(root, "system/src/recipe-contract.ts"),
  join(stage, "system/src/recipe-contract.ts"),
)
for (const name of await readdir(shared)) {
  if (name.endsWith(".ts"))
    await cp(join(shared, name), join(stage, "shared", name))
  if (name.endsWith(".css") || name === "themes")
    await cp(join(shared, name), join(stage, name), { recursive: true })
}
