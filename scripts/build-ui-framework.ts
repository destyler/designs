/** Compatibility packaging for the historical private Ready fixture.
 * The framework's real workspace build is authoritative. */
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { cp, mkdir, readFile, readdir, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const root = fileURLToPath(new URL("../", import.meta.url))
interface BuildFrameworkOptions {
  framework: string
  evidence: string
  staging: string
}
export async function buildFrameworkPackage({
  framework,
  evidence,
  staging,
}: BuildFrameworkOptions) {
  assert.ok(["react", "vue", "solid", "svelte"].includes(framework))
  const project = join(root, "packages", framework)
  const original = JSON.parse(
    await readFile(
      join(root, "test/fixtures/ready-source-package.json"),
      "utf8",
    ),
  )
  const actual = JSON.parse(
    await readFile(join(project, "package.json"), "utf8"),
  )
  assert.equal(actual.private, true)
  assert.equal(original.private, true)
  await mkdir(staging, { recursive: true })
  const log = execFileSync("npm", ["run", "build"], {
    cwd: project,
    encoding: "utf8",
    timeout: 180000,
    maxBuffer: 16 * 1024 * 1024,
  })
  await writeFile(join(evidence, "compile.log"), log)
  await cp(join(project, "dist"), join(staging, "dist"), { recursive: true })
  // Only the old package's export namespace differs from the actual workspace.
  const manifest = {
    ...original,
    description: "Private compiled " + framework + " compatibility fixture",
    files: ["dist", "*.css", "themes"],
    exports: {
      ["./" + framework]: actual.exports["."],
      "./types": actual.exports["./types"],
      "./theme.css": "./theme.css",
      "./themes/shadcn.css": "./themes/shadcn.css",
      "./package.json": "./package.json",
    },
    peerDependencies: actual.peerDependencies,
  }
  delete manifest.peerDependenciesMeta
  await writeFile(
    join(staging, "package.json"),
    JSON.stringify(manifest, null, 2),
  )
  for (const name of await readdir(join(project, "dist"))) {
    if (name.endsWith(".css") || name === "themes")
      await cp(join(project, "dist", name), join(staging, name), {
        recursive: true,
      })
  }
  const entry = actual.exports["."].import ?? actual.exports["."].default
  return {
    manifest,
    entry: entry.slice(2),
    types: actual.exports["."].types.slice(2),
  }
}
