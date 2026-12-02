/** Assemble the historical source-package contract for regression tests only.
 * The authoritative sources are the independent packages and shared helpers.
 */
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { join } from "node:path"
const root = fileURLToPath(new URL("../", import.meta.url))
const target = join(root, "artifacts/ready-source")
export async function prepareReadySource() {
  await rm(target, { recursive: true, force: true })
  await mkdir(target, { recursive: true })
  const shared = join(root, "packages/shared")
  await cp(
    join(root, "test/fixtures/ready-source-package.json"),
    join(target, "package.json"),
  )
  for (const name of await readdir(shared)) {
    if (
      name.endsWith(".ts") ||
      name.endsWith(".css") ||
      ["README.md", "THEMING.md", "themes"].includes(name)
    ) {
      await cp(join(shared, name), join(target, name), { recursive: true })
    }
  }
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    const dir = join(target, framework)
    await cp(join(root, "packages", framework, "src"), dir, { recursive: true })
    for (const name of await readdir(dir)) {
      if (!/\.(tsx?|vue|svelte)$/.test(name)) continue
      const file = join(dir, name)
      await writeFile(
        file,
        (await readFile(file, "utf8")).replaceAll("../../shared/", "../"),
      )
    }
  }
  return target
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  await prepareReadySource()
