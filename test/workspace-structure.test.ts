import test from "node:test"
import assert from "node:assert/strict"
import { readFile, readdir } from "node:fs/promises"
import { execFileSync } from "node:child_process"
import { join } from "node:path"
import { presetPackages } from "../scripts/preset-packages.ts"

test("each framework owns an independent private npm workspace and all component sources", async () => {
  const files = execFileSync("git", ["ls-files"], { encoding: "utf8" })
    .trim()
    .split("\n")
  for (const retired of [
    "docs/",
    "src/",
    "packages/ready/",
    "packages/css-only/",
    "packages/vanilla-extract/",
    "packages/preset-shadcn/",
  ]) {
    assert.ok(
      !files.some((file) => file.startsWith(retired)),
      retired + " must not reappear",
    )
  }
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    const dir = join("packages", framework)
    const manifest = JSON.parse(
      await readFile(join(dir, "package.json"), "utf8"),
    )
    assert.equal(manifest.name, "@destyler-ui/" + framework)
    assert.equal(manifest.private, true)
    assert.ok(manifest.exports["."])
    assert.deepEqual(
      Object.keys(manifest.peerDependencies).filter((name) =>
        name.startsWith("@destyler-kit/"),
      ),
      ["@destyler-kit/" + framework],
    )
    const ext = framework === "react" || framework === "solid" ? "tsx" : "ts"
    const barrel = await readFile(join(dir, "src", "index." + ext), "utf8")
    const names = [
      ...barrel.matchAll(
        /^export (?:\{ (?:default as )?([A-Z]\w+) \} from |function ([A-Z]\w+)\()/gm,
      ),
    ].map((match) => match[1] ?? match[2])
    assert.equal(new Set(names).size, 45, framework + " component families")
    for (const name of await readdir(join(dir, "src"))) {
      const source = await readFile(join(dir, "src", name), "utf8")
      const fixture = await readFile(
        join("artifacts/ready-source", framework, name),
        "utf8",
      )
      assert.equal(
        fixture,
        source.replaceAll("../../shared/", "../"),
        framework + "/" + name + " fixture matches real source",
      )
    }
  }
})

test("presets are grouped as independently named nested workspaces", async () => {
  const root = JSON.parse(await readFile("package.json", "utf8"))
  const lock = JSON.parse(await readFile("package-lock.json", "utf8"))
  const preset = JSON.parse(
    await readFile("packages/presets/shadcn/package.json", "utf8"),
  )
  assert.ok(root.workspaces.includes("packages/presets/*"))
  assert.ok(presetPackages().includes("presets/shadcn"))
  assert.equal(preset.name, "@destyler-ui/preset-shadcn")
  assert.equal(preset.private, true)
  assert.equal(
    lock.packages["node_modules/@destyler-ui/preset-shadcn"].resolved,
    "packages/presets/shadcn",
  )
})

test("authored JavaScript is limited to Svelte configuration compatibility", () => {
  const files = execFileSync("git", ["ls-files"], { encoding: "utf8" })
    .trim()
    .split("\n")
  const javascript = files.filter((file) => /\.(?:mjs|cjs|js)$/.test(file))
  assert.deepEqual(javascript.sort(), [
    "examples/ready/svelte/svelte.config.js",
    "examples/storybook/frameworks/svelte.config.js",
    "packages/svelte/src/svelte.config.js",
  ])
})
