/** Assemble the historical source-package contract for regression tests only.
 * The authoritative sources are the independent native packages and System.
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
  const legacyTheme = join(root, "test/fixtures/legacy-theme")
  await cp(
    join(root, "test/fixtures/ready-source-package.json"),
    join(target, "package.json"),
  )
  await cp(legacyTheme, target, { recursive: true })
  for (const name of ["README.md", "THEMING.md"])
    await cp(join(shared, name), join(target, name))
  await mkdir(join(target, "system/src"), { recursive: true })
  await cp(
    join(root, "packages/system/src/recipe-contract.ts"),
    join(target, "system/src/recipe-contract.ts"),
  )
  await cp(
    join(root, "packages/system/src/contracts"),
    join(target, "system/src/contracts"),
    { recursive: true },
  )
  await writeFile(
    join(target, "types.ts"),
    'export type * from "./react/types.js"\n',
  )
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
