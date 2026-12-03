import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
const root = fileURLToPath(new URL("../", import.meta.url))
const frameworks = ["react", "vue", "solid", "svelte"]
const requested = process.argv.slice(2)
assert.ok(
  requested.every((f) => frameworks.includes(f)),
  "Expected react, vue, solid or svelte",
)
const destination = join(root, "artifacts/ui-packages")
await mkdir(destination, { recursive: true })
interface PackResult {
  files: { path: string }[]
  filename: string
  integrity: string
}
const results: {
  framework: string
  name: string
  version: string
  archive: string
  integrity: string
}[] = []
for (const framework of requested.length ? requested : frameworks) {
  const evidence = await mkdtemp(join(destination, `${framework}-`))
  const project = join(root, "packages", framework)
  const manifest = JSON.parse(
    await readFile(join(project, "package.json"), "utf8"),
  )
  assert.equal(manifest.name, `@destyler-ui/${framework}`)
  assert.equal(
    manifest.private,
    true,
    "Local preview must not publish over the old package",
  )
  const entry = manifest.exports["."].import ?? manifest.exports["."].default
  const types = manifest.exports["."].types
  assert.ok(entry && types)
  assert.deepEqual(
    Object.keys(manifest.peerDependencies).filter((name) =>
      name.startsWith("@destyler-kit/"),
    ),
    [`@destyler-kit/${framework}`],
  )
  execFileSync("npm", ["run", "build"], { cwd: project, stdio: "inherit" })
  const pack: PackResult = JSON.parse(
    execFileSync(
      "npm",
      [
        "pack",
        project,
        "--json",
        "--ignore-scripts",
        "--pack-destination",
        evidence,
      ],
      { cwd: root, encoding: "utf8" },
    ),
  )[0]
  assert.ok(pack.files.some((file) => file.path === entry.slice(2)))
  assert.ok(pack.files.some((file) => file.path === types.slice(2)))
  assert.ok(pack.files.some((file) => file.path === "dist/theme.css"))
  assert.ok(pack.files.some((file) => file.path === "dist/themes/shadcn.css"))
  for (const path of Object.values(manifest.exports).flatMap((value) =>
    typeof value === "string"
      ? [value]
      : Object.values(value as Record<string, string>),
  )) {
    assert.ok(
      pack.files.some((file) => file.path === path.slice(2)),
      `Missing export target ${path}`,
    )
  }
  if (framework === "svelte") {
    for (const { path } of pack.files.filter(({ path }) =>
      path.endsWith(".svelte.d.ts"),
    )) {
      const alias = path.replace(/\.svelte\.d\.ts$/, ".d.svelte.ts")
      assert.ok(
        pack.files.some((file) => file.path === alias),
        `Missing NodeNext declaration ${alias}`,
      )
      assert.equal(
        await readFile(join(project, path), "utf8"),
        await readFile(join(project, alias), "utf8"),
      )
    }
  }
  if (framework === "react") {
    assert.match(
      await readFile(join(project, entry), "utf8"),
      /^["']use client["'];?/,
      "React RSC client boundary must survive compilation",
    )
  }
  assert.ok(
    pack.files.every(
      ({ path }) =>
        !/\.(tsx|vue)$/.test(path) &&
        !/\.(test|stories)\./.test(path) &&
        !path.includes("/test/"),
    ),
  )
  assert.ok(
    pack.files.every(
      (file) =>
        !frameworks.some(
          (other) =>
            other !== framework && file.path.startsWith(`dist/${other}/`),
        ),
    ),
  )
  results.push({
    framework,
    name: manifest.name,
    version: manifest.version,
    archive: join(evidence, pack.filename),
    integrity: pack.integrity,
  })
  console.log(JSON.stringify(results.at(-1)))
}
await writeFile(
  join(
    destination,
    requested.length === 1 ? requested[0] + "-result.json" : "results.json",
  ),
  JSON.stringify(results, null, 2),
)
