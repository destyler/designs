// Assemble a private mixed-framework archive from four verified stages.
// Never changes the checked-in package or enables npm publication.
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import {
  cp,
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  writeFile,
} from "node:fs/promises"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
const root = fileURLToPath(new URL("../", import.meta.url))
const frameworks = ["react", "vue", "solid", "svelte"]
const inputs = process.argv.slice(2)
assert.equal(
  inputs.length,
  4,
  "Usage: node scripts/assemble-ready-distribution.ts <react evidence> <vue evidence> <solid evidence> <svelte evidence>",
)
const evidence = await mkdtemp("/tmp/ready-unified-distribution-")
const stage = join(evidence, "package")
await mkdir(join(stage, "dist"), { recursive: true })
const original = JSON.parse(
  await readFile(join(root, "artifacts/ready-source/package.json"), "utf8"),
)
assert.equal(original.private, true)
const exports = {}
for (const [index, framework] of frameworks.entries()) {
  const directory = resolve(inputs[index])
  const reports = JSON.parse(
    await readFile(join(directory, "results.json"), "utf8"),
  )
  assert.deepEqual(reports, [{ framework, build: "pass", types: "pass" }])
  const source = join(directory, "package")
  const manifest = JSON.parse(
    await readFile(join(source, "package.json"), "utf8"),
  )
  assert.equal(manifest.private, true)
  assert.equal(manifest.name, original.name)
  const conditions = manifest.exports["./" + framework]
  assert.ok(conditions.types)
  exports["./" + framework] = Object.fromEntries(
    Object.entries(conditions).map(([key, path]) => [
      key,
      path.replace("./dist/", "./dist/" + framework + "/"),
    ]),
  )
  await cp(join(source, "dist"), join(stage, "dist", framework), {
    recursive: true,
  })
}
exports["./types"] = {
  types: "./dist/react/types.d.ts",
  import: "./dist/react/types.js",
}
for (const path of ["./theme.css", "./themes/shadcn.css", "./package.json"])
  exports[path] = original.exports[path]
for (const name of await readdir(join(root, "artifacts/ready-source")))
  if (
    name.endsWith(".css") ||
    ["README.md", "THEMING.md", "themes"].includes(name)
  )
    await cp(join(root, "artifacts/ready-source", name), join(stage, name), {
      recursive: true,
    })
const manifest = {
  ...original,
  description: "Private unified distribution experiment",
  files: ["dist", "*.css", "themes", "README.md", "THEMING.md"],
  exports,
}
await writeFile(join(stage, "package.json"), JSON.stringify(manifest, null, 2))
const [pack] = JSON.parse(
  execFileSync(
    "npm",
    [
      "pack",
      stage,
      "--json",
      "--ignore-scripts",
      "--pack-destination",
      evidence,
      "--cache",
      "/tmp/ready-clean-npm-cache",
    ],
    { cwd: root, encoding: "utf8", timeout: 180000 },
  ),
)
await writeFile(join(evidence, "pack.json"), JSON.stringify(pack, null, 2))
assert.equal(pack.name, original.name)
console.log(
  JSON.stringify({
    evidence,
    archive: join(evidence, pack.filename),
    integrity: pack.integrity,
    files: pack.files.length,
  }),
)
