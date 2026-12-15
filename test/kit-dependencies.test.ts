import test from "node:test"
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"

const json = async (path) =>
  JSON.parse(await readFile(new URL(path, import.meta.url), "utf8"))

test("Ready uses only the four released Kit adapters and locked Core 0.3.10", async () => {
  const root = await json("../package.json")
  const ready = await json("../artifacts/ready-source/package.json")
  const lock = await json("../package-lock.json")
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    const name = `@destyler-kit/${framework}`
    assert.equal(root.dependencies[name], "0.0.12")
    assert.equal(ready.peerDependencies[name], "0.0.12")
    assert.equal(ready.peerDependenciesMeta[name].optional, true)
    const entry = lock.packages[`node_modules/${name}`]
    assert.equal(entry.version, "0.0.12")
    assert.match(
      entry.resolved,
      /^https:\/\/registry\.npmjs\.org\/@destyler-kit\//,
    )
    assert.match(entry.integrity, /^sha512-/)
  }
  for (const map of [
    root.dependencies,
    ready.peerDependencies,
    ready.peerDependenciesMeta,
  ]) {
    assert.ok(
      Object.keys(map).every((key) => !key.includes("@destyler-ui/")),
      "Legacy UI primitives must not enter the current dependency graph",
    )
  }
  for (const [path, entry] of Object.entries(lock.packages)) {
    if (path.startsWith("node_modules/@destyler-ui/"))
      assert.equal(
        entry.link,
        true,
        "Only local UI workspaces may use the new package names",
      )
  }
  const core = Object.entries(lock.packages).filter(([key]) =>
    key.includes("node_modules/@destyler/"),
  )
  assert.ok(core.length >= 69)
  assert.ok(core.every(([, entry]) => entry.version === "0.3.10"))
})
