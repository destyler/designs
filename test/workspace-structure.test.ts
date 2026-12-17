import test from "node:test"
import assert from "node:assert/strict"
import { readFile, readdir } from "node:fs/promises"
import { execFileSync } from "node:child_process"
import { dirname, join, relative, resolve } from "node:path"
import { presetPackages } from "../scripts/preset-packages.ts"
import { pluginPackages } from "../scripts/plugin-packages.ts"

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
    "examples/storybook/",
    ".storybook/",
    "playgrounds/",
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
    assert.equal(new Set(names).size, 47, framework + " component families")
    assert.doesNotMatch(barrel, /^export function /m, "entry point is a barrel")
    const componentRoot = join(dir, "src", "components")
    const families = (
      await readdir(componentRoot, { withFileTypes: true })
    ).filter((item) => item.isDirectory())
    assert.equal(families.length, 47, framework + " component folders")
    const componentExt =
      framework === "react" || framework === "solid" ? "tsx" : framework
    for (const family of families) {
      const name = family.name
      const files = await readdir(join(componentRoot, name))
      assert.ok(files.includes("index.ts"), framework + "/" + name + " barrel")
      assert.ok(
        files.includes("types.ts"),
        framework + "/" + name + " owns its public Props",
      )
      const barrel = await readFile(
        join(componentRoot, name, "index.ts"),
        "utf8",
      )
      assert.match(
        barrel,
        /from ["']\.\/types(?:\.js)?["']/,
        framework + "/" + name + " exports its local types",
      )
      assert.ok(
        manifest.exports["./" + name],
        framework + "/" + name + " public subpath",
      )
      assert.ok(
        files.includes(name + "." + componentExt),
        framework + "/" + name + " implementation",
      )
    }
    async function verifyFixture(directory: string) {
      for (const entry of await readdir(directory, { withFileTypes: true })) {
        const sourcePath = join(directory, entry.name)
        if (entry.isDirectory()) {
          await verifyFixture(sourcePath)
          continue
        }
        const source = await readFile(sourcePath, "utf8")
        const fixturePath = join(
          "artifacts/ready-source",
          framework,
          relative(join(dir, "src"), sourcePath),
        )
        const fixture = await readFile(fixturePath, "utf8")
        assert.doesNotMatch(
          source,
          /(?:\.\.\/)+shared\//,
          "framework sources must not import another package’s shared source",
        )
        // Framework code must not traverse another package's private source.
        // The System contract bridge is the sole deliberate static build-time dependency.
        const sourceRoot = resolve(dir, "src")
        for (const match of source.matchAll(
          /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s*)(["'])(\.{1,2}\/[^"']+)\1/g,
        )) {
          const destination = resolve(dirname(sourcePath), match[2])
          const outside = relative(sourceRoot, destination).startsWith("..")
          if (!outside) continue
          assert.equal(
            relative(sourceRoot, sourcePath),
            "styled-system/recipe-contract.ts",
            sourcePath + " has undeclared cross-package source",
          )
          assert.match(
            match[2],
            /^\.\.\/\.\.\/\.\.\/system\/src\/recipe-contract(?:\.js)?$/,
            "only the static System contract bridge may cross package source",
          )
        }
        const sharedPath =
          relative(dirname(fixturePath), "artifacts/ready-source")
            .split("\\")
            .join("/") + "/"
        assert.equal(
          fixture,
          source
            .replace(/(?:\.\.\/)+shared\//g, sharedPath)
            .replace(/(?:\.\.\/)+system\/src\//g, sharedPath + "system/src/"),
          framework + "/" + entry.name + " fixture matches real source",
        )
      }
    }
    await verifyFixture(join(dir, "src"))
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
    "packages/svelte/src/svelte.config.js",
    "playground/frameworks/svelte.config.js",
  ])
})

test("CSS-engine plugins are isolated nested workspaces with optional engine peers", async () => {
  const root = JSON.parse(await readFile("package.json", "utf8"))
  const lock = JSON.parse(await readFile("package-lock.json", "utf8"))
  const system = JSON.parse(
    await readFile("packages/system/package.json", "utf8"),
  )
  assert.ok(root.workspaces.includes("packages/plugins/*"))
  assert.deepEqual(pluginPackages(), [
    "plugins/liquid-glass",
    "plugins/tailwind",
    "plugins/unocss",
  ])
  const glass = JSON.parse(
    await readFile("packages/plugins/liquid-glass/package.json", "utf8"),
  )
  assert.equal(glass.name, "@destyler-ui/liquid-glass")
  assert.equal(glass.private, true)
  assert.equal(
    lock.packages["node_modules/@destyler-ui/liquid-glass"].resolved,
    "packages/plugins/liquid-glass",
  )
  for (const engine of ["tailwindcss", "unocss"]) {
    assert.equal(glass.dependencies?.[engine], undefined)
    assert.equal(glass.peerDependencies?.[engine], undefined)
  }
  for (const [name, engine] of [
    ["tailwind", "tailwindcss"],
    ["unocss", "unocss"],
  ]) {
    const path = "packages/plugins/" + name
    const manifest = JSON.parse(await readFile(path + "/package.json", "utf8"))
    assert.equal(manifest.name, "@destyler-ui/" + name)
    assert.equal(manifest.private, true)
    assert.ok(manifest.peerDependencies[engine])
    assert.equal(
      lock.packages["node_modules/@destyler-ui/" + name].resolved,
      path,
    )
    assert.equal(system.dependencies?.[engine], undefined)
    assert.equal(system.peerDependencies?.[engine], undefined)
  }
})

test("Storybook lives in the root playground directory", async () => {
  const files = execFileSync("git", ["ls-files"], { encoding: "utf8" })
    .trim()
    .split("\n")
  const root = JSON.parse(await readFile("package.json", "utf8"))
  for (const path of [
    "playground/.storybook/main.ts",
    "playground/catalog.ts",
    "playground/atomic/unocss/destyler.config.ts",
    "playground/atomic/tailwind/destyler.config.ts",
  ]) {
    assert.ok(files.includes(path), path)
  }
  for (const script of ["storybook", "build:storybook"]) {
    assert.match(root.scripts[script], /--config-dir playground\/\.storybook/)
  }
})
