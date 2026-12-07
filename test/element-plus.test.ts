import test from "node:test"
import assert from "node:assert/strict"
import { readFileSync, readdirSync } from "node:fs"
import {
  createSystem,
  readyRecipeContracts,
} from "../packages/system/dist/index.js"
import presetElementPlus, {
  presetElementPlus as named,
} from "../packages/presets/element-plus/dist/index.js"
import presetShadcn from "../packages/presets/shadcn/dist/index.js"

test("Element Plus is an independent complete preset with one recipe per component", () => {
  assert.equal(presetElementPlus, named)
  const preset = presetElementPlus()
  const contracts = Object.keys(readyRecipeContracts).sort()
  assert.deepEqual(Object.keys(preset.theme!.slotRecipes!).sort(), contracts)
  const source = new URL(
    "../packages/presets/element-plus/src/components/",
    import.meta.url,
  )
  const directories = readdirSync(source, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort()
  assert.deepEqual(directories, contracts)
  for (const family of contracts) {
    const files = readdirSync(new URL(family + "/", source)).sort()
    assert.deepEqual(files, ["index.ts", "recipe.ts"])
    const recipe = readFileSync(new URL(family + "/recipe.ts", source), "utf8")
    assert.doesNotMatch(recipe, /preset-shadcn|from ["'][^"']+\.js["']/)
  }
  const upstream = JSON.parse(
    readFileSync(
      new URL(
        "../packages/presets/element-plus/UPSTREAM.json",
        import.meta.url,
      ),
      "utf8",
    ),
  )
  assert.deepEqual(Object.keys(upstream.components).sort(), contracts)
  for (const source of Object.values(upstream.sources))
    assert.match(String(source), /^[a-f0-9]{64}$/)
  const css = createSystem({ presets: [preset] }).generateCSS()
  assert.match(css, /--rd-system-colors--primary:#409eff/)
  assert.match(css, /--rd-system-sizes--control--sm:24px/)
  assert.match(css, /--rd-system-sizes--control--lg:40px/)
  assert.match(css, /--rd-system-colors--surface:#141414/)
  assert.doesNotMatch(css, /var\(--el-/)
  assert.equal(
    css,
    createSystem({ presets: [presetElementPlus()] }).generateCSS(),
  )
  assert.notEqual(
    css,
    createSystem({ presets: [presetShadcn()] }).generateCSS(),
  )
  assert.match(
    createSystem({
      presets: [presetElementPlus()],
      theme: { semanticTokens: { colors: { primary: "#e4007f" } } },
    }).generateCSS(),
    /--rd-system-colors--primary:#e4007f/,
  )
})
