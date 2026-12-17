import assert from "node:assert/strict"
import { test } from "node:test"
import presetLiquidGlass from "@destyler-ui/preset-liquid-glass"
import { createSystem, readyRecipeContracts } from "@destyler-ui/system"

test("Liquid Glass covers the complete Ready catalog and remains opt-in", () => {
  const preset = presetLiquidGlass()
  const system = createSystem({ presets: [preset] })
  assert.deepEqual(
    Object.keys(system.getAutocomplete().recipes).sort(),
    Object.keys(readyRecipeContracts).sort(),
  )
  const css = system.generateCSS()
  assert.match(css, /--rd-system-colors--glassSheen:/)
  assert.match(css, /@media \(forced-colors: active\)/)
  assert.match(css, /@media \(prefers-reduced-transparency: reduce\)/)
  assert.doesNotMatch(css, /rd-shadcn-|rd-element-/)
  assert.doesNotMatch(
    createSystem({}).generateCSS(),
    /--rd-system-colors--glassSheen:/,
  )
  const select = system.generateCSS({ components: ["select"] })
  assert.match(select, /data-rd-recipe="select"/)
  assert.doesNotMatch(select, /data-rd-recipe="dialog"/)
  assert.notEqual(
    preset.theme?.slotRecipes?.select,
    presetLiquidGlass().theme?.slotRecipes?.select,
  )
})
