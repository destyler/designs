import assert from "node:assert/strict"
import test from "node:test"
import { createSystem, definePlugin } from "../packages/system/dist/index.js"
import { presetShadcn } from "../packages/presets/shadcn/dist/index.js"

const base = { presets: [presetShadcn()] }
test("direct component object styles inherit the complete recipe and outrank preset variants", () => {
  const original = createSystem(base).generateCSS({ components: ["select"] })
  const css = createSystem({
    ...base,
    components: {
      select: {
        trigger: { borderRadius: "17px" },
        variants: { size: { sm: { trigger: { minHeight: "25px" } } } },
      },
    },
  }).generateCSS({ components: ["select"] })
  assert.match(css, /@layer theme, base, components, utilities;/)
  assert.match(
    css,
    /@layer overrides\{[\s\S]*border-radius:17px;[\s\S]*data-rd-size="sm"[\s\S]*min-height:25px;/,
  )
  const prefix = css.slice(0, css.indexOf("@layer overrides{"))
  assert.ok(
    original.startsWith(
      prefix
        .replace("@layer preset, overrides;\n@layer preset{\n", "")
        .slice(0, -2),
    ),
  )
})
test("component names, slots, variants, and native compiler selection fail clearly", async () => {
  assert.throws(
    () => createSystem({ ...base, components: { typo: { root: {} } } }),
    /Unknown component override/,
  )
  assert.throws(
    () => createSystem({ ...base, components: { select: { typo: "p-2" } } }),
    /Unknown slot/,
  )
  assert.throws(
    () =>
      createSystem({
        ...base,
        components: {
          select: { variants: { size: { tiny: { trigger: "p-2" } } } },
        },
      }),
    /Unknown variant/,
  )
  const system = createSystem({
    ...base,
    components: { select: { trigger: "p-2" } },
  })
  assert.throws(() => system.generateCSS(), /generateCSSAsync/)
  await assert.rejects(() => system.generateCSSAsync(), /native CSS engine/)
  assert.equal(
    system.generateCSS({ components: ["checkbox"] }),
    createSystem(base).generateCSS({ components: ["checkbox"] }),
  )
  const compiler = (name: string) =>
    definePlugin({
      name,
      async compileAtomicCSS(css) {
        return css
      },
    })
  assert.throws(
    () =>
      createSystem({ ...base, plugins: [compiler("one"), compiler("two")] }),
    /exactly one/,
  )
  await assert.rejects(
    () =>
      createSystem({
        ...base,
        plugins: [compiler("one")],
        components: { select: { trigger: "p-2" } },
      }).generateCSSAsync(),
    /did not compile/,
  )
})

test("direct Ready components use only anatomy, without a visual preset", () => {
  const system = createSystem({
    components: {
      select: {
        trigger: { borderRadius: "23px" },
        description: { color: "rebeccapurple" },
        variants: { size: { sm: { trigger: { height: "31px" } } } },
      },
    },
  })
  assert.deepEqual(system.getAutocomplete().tokens, [])
  assert.equal(system.getTokenTheme().colors, undefined)
  assert.ok(system.getAutocomplete().recipes.select.slots.includes("trigger"))
  const css = system.generateCSS()
  assert.match(
    css,
    /@scope \(\.rd-component\[data-rd-recipe="select"\]\) to \(\.rd-component\)/,
  )
  assert.match(css, /border-radius:23px/)
  assert.match(css, /\.rd-description\{color:rebeccapurple/)
  assert.match(css, /data-rd-size="sm"[\s\S]*height:31px/)
  assert.match(css, /\.rd-component \[hidden\]\{display:none!important/)
  assert.doesNotMatch(css, /--rd-system-colors|font-family|background-color/)
  assert.throws(
    () => createSystem({ components: { select: { invalid: "flex" } } }),
    /Unknown slot/,
  )
})

test("atomic style arrays normalize to one native expression, preserving order and variants", async () => {
  const compiler = definePlugin({
    name: "atomic-test",
    async compileAtomicCSS(css, context) {
      assert.deepEqual(context.styles, [
        "flex gap-2 hover:bg-brand",
        "h-8 rounded-none",
      ])
      return css.replaceAll(/@apply [^;]+;/g, "display:flex;")
    },
  })
  const system = (
    trigger: string | readonly string[],
    variant: string | readonly string[],
  ) =>
    createSystem({
      plugins: [compiler],
      components: {
        select: {
          trigger,
          description: { color: "red" },
          variants: { size: { sm: { trigger: variant } } },
        },
      },
    })
  const grouped = system(["flex gap-2", "hover:bg-brand"] as const, [
    "h-8",
    "rounded-none",
  ])
  assert.throws(() => grouped.generateCSS(), /generateCSSAsync/)
  assert.equal(
    await grouped.generateCSSAsync(),
    await system(
      "flex gap-2 hover:bg-brand",
      "h-8 rounded-none",
    ).generateCSSAsync(),
  )
  for (const invalid of [
    [],
    ["   "],
    ["flex", 1],
    ["flex", {}],
    ["flex", "bad;token"],
  ]) {
    assert.throws(
      () =>
        createSystem({
          components: { select: { trigger: invalid as string[] } },
        }),
      /Invalid atomic style: select.trigger/,
    )
  }
})
