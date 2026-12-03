/** Assemble the historical source-package contract for regression tests only.
 * The authoritative sources are the independent packages and shared helpers.
 */
import { cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { dirname, join, relative } from "node:path"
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
  await mkdir(join(target, "system/src"), { recursive: true })
  await cp(
    join(root, "packages/system/src/recipe-contract.ts"),
    join(target, "system/src/recipe-contract.ts"),
  )
  for (const file of await readdir(target)) {
    if (!file.endsWith(".ts")) continue
    const path = join(target, file)
    await writeFile(
      path,
      (await readFile(path, "utf8")).replaceAll(
        "../system/src/",
        "./system/src/",
      ),
    )
  }
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    const dir = join(target, framework)
    await cp(join(root, "packages", framework, "src"), dir, { recursive: true })
    async function rewrite(directory: string) {
      for (const name of await readdir(directory, { withFileTypes: true })) {
        const file = join(directory, name.name)
        if (name.isDirectory()) {
          await rewrite(file)
          continue
        }
        if (!/\.(tsx?|vue|svelte)$/.test(name.name)) continue
        const sharedPath =
          relative(dirname(file), target).split("\\").join("/") + "/"
        const source = await readFile(file, "utf8")
        await writeFile(
          file,
          source
            .replace(/(?:\.\.\/)+shared\//g, sharedPath)
            .replace(/(?:\.\.\/)+system\/src\//g, sharedPath + "system/src/"),
        )
      }
    }
    await rewrite(dir)
  }
  return target
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  await prepareReadySource()
