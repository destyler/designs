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

test("a Select trigger override wins over Liquid Glass material defaults", () => {
  const system = createSystem({
    presets: [presetLiquidGlass()],
    theme: {
      slotRecipes: {
        select: {
          base: { trigger: { bg: "tomato", rounded: "sm", shadow: "none" } },
        },
      },
    },
  })
  const css = system.generateCSS({ components: ["select"] })
  const trigger = css.match(
    /^:scope \[data-scope="select"\]\[data-part="trigger"\]\{([^}]+)\}/m,
  )?.[1]
  assert.ok(trigger)
  for (const [property, value] of [
    ["background-color", "tomato"],
    ["border-radius", "var(--rd-system-radii--sm)"],
    ["box-shadow", "none"],
  ]) {
    assert.deepEqual(
      [...trigger.matchAll(new RegExp(`(?:^|;)${property}:([^;]+)`, "g"))].map(
        ([, value]) => value,
      ),
      [value],
      property,
    )
  }
})

test("editing one preset instance cannot mutate another instance's theme", () => {
  const initial = presetLiquidGlass()
  const expected = structuredClone(initial.theme)
  assert.ok(initial.theme?.tokens)
  assert.ok(initial.theme.semanticTokens)
  assert.ok(initial.theme.modes)
  initial.theme.tokens.colors = {}
  initial.theme.semanticTokens.colors = {}
  initial.theme.modes.dark = {}
  assert.deepEqual(presetLiquidGlass().theme, expected)
})
