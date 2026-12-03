import test from "node:test"
import assert from "node:assert/strict"
import {
  createSystem,
  readyRecipeContracts,
  defineConfig,
  definePreset,
} from "../packages/system/dist/index.js"
import shadcn, { presetShadcn } from "../packages/presets/shadcn/dist/index.js"
import { readFileSync } from "node:fs"
import { build } from "esbuild"
import { fileURLToPath } from "node:url"

const base = () => ({ presets: [presetShadcn()] })
test("preset CSS is deterministic and identical to prebuilt artifact", () => {
  assert.equal(shadcn, presetShadcn)
  const system = createSystem(base())
  assert.equal(system.generateCSS(), createSystem(base()).generateCSS())
  assert.equal(
    system.generateCSS(),
    readFileSync(
      new URL("../packages/presets/shadcn/dist/styles.css", import.meta.url),
      "utf8",
    ),
  )
  assert.match(
    system.generateCSS(),
    /@layer theme, base, components, utilities;/,
  )
  assert.match(
    system.generateCSS(),
    /\[data-rd-size="sm"\].*min-height:var\(--rd-system-sizes--control--sm\)/,
  )
})
test("preset layering and project overrides, without mutation", () => {
  const preset = presetShadcn()
  const config = defineConfig({
    presets: [
      preset,
      definePreset({
        name: "brand",
        theme: {
          tokens: { sizes: { control: { md: "44px" } } },
          semanticTokens: { colors: { primary: "#f00" } },
        },
      }),
    ],
    theme: { tokens: { sizes: { control: { md: "46px" } } } },
  })
  const css = createSystem(config).generateCSS({ components: ["select"] })
  assert.match(css, /--rd-system-sizes--control--md:46px/)
  assert.match(css, /--rd-system-colors--primary:#f00/)
  assert.doesNotMatch(css, /data-rd-recipe="checkbox"/)
  assert.match(css, /\[hidden\]\{display:none!important/)
  assert.equal(preset.theme.tokens.sizes.control.md, "36px")
})
test("styles, composition, conditions, utility transforms and typegen", () => {
  const system = createSystem({
    ...base(),
    theme: {
      slotRecipes: {
        select: {
          slots: presetShadcn().theme.slotRecipes.select.slots,
          base: { trigger: { br: "sm", _wide: { bg: "primary" } } },
        },
      },
    },
    utilities: {
      br: {
        property: "border-radius",
        tokens: "radii",
        transform: (v) => "calc(" + v + " * 2)",
      },
    },
  })
  const css = system.generateCSS()
  assert.match(css, /border-radius:calc\(var\(--rd-system-radii--sm\) \* 2\)/)
  assert.match(css, /@media \(min-width: 768px\)/)
  assert.match(system.generateTypes(), /"sizes.control.md"/)
  assert.match(
    system.generateTypes(),
    /"select": \{ "size"\?: "lg" \| "md" \| "sm"/,
  )
})
test("invalid config fails instead of shipping missing CSS or runtime-mismatched variants", () => {
  const invalids = [
    { theme: { tokens: { foo: "{missing.x}" } } },
    { theme: { tokens: { a: "{b}", b: "{a}" } } },
    { theme: { modes: { night: { sizes: { control: { md: "44px" } } } } } },
    { theme: { slotRecipes: { select: { slots: ["bogus"] } } } },
    {
      theme: {
        slotRecipes: {
          select: {
            slots: presetShadcn().theme.slotRecipes.select.slots,
            variants: { size: { xl: { trigger: { height: "70px" } } } },
          },
        },
      },
    },
    {
      theme: {
        slotRecipes: {
          select: {
            slots: presetShadcn().theme.slotRecipes.select.slots,
            base: { bogus: { color: "red" } },
          },
        },
      },
    },
    {
      theme: {
        slotRecipes: {
          select: {
            slots: presetShadcn().theme.slotRecipes.select.slots,
            base: { trigger: { _unknown: { color: "red" } } },
          },
        },
      },
    },
  ]
  for (const config of invalids)
    assert.throws(() => createSystem({ ...base(), ...config }))
  assert.throws(
    () => createSystem({ presets: [presetShadcn(), presetShadcn()] }),
    /Duplicate preset/,
  )
  const cycle = { name: "cycle", presets: [] }
  cycle.presets.push(cycle)
  assert.throws(() => createSystem({ presets: [cycle] }), /cycle/)
  assert.throws(
    () => createSystem(base()).generateCSS({ components: ["typo"] }),
    /Unknown component/,
  )
})
test("plugin order is deterministic and user config wins; behavior guards cannot be transformed away", () => {
  const seen = []
  const make = (name, enforce) => ({
    name,
    enforce,
    config() {
      seen.push(name)
      return { theme: { tokens: { sizes: { control: { md: "99px" } } } } }
    },
    transformCSS(css) {
      return css + "/*" + name + "*/\n"
    },
  })
  const system = createSystem({
    ...base(),
    plugins: [make("last", "post"), make("normal"), make("first", "pre")],
    theme: { tokens: { sizes: { control: { md: "48px" } } } },
  })
  const css = system.generateCSS()
  assert.deepEqual(seen, ["first", "normal", "last"])
  assert.match(css, /--rd-system-sizes--control--md:48px/)
  assert.ok(css.indexOf("/*first*/") < css.indexOf("/*last*/"))
  assert.ok(css.indexOf("/*last*/") < css.lastIndexOf("[hidden]"))
})
test("numeric token scales and generated utility/slot names are supported", () => {
  const system = createSystem({
    ...base(),
    theme: {
      tokens: { colors: { brand: { 500: "#7c3aed" } } },
      semanticTokens: { colors: { primary: "{colors.brand.500}" } },
    },
  })
  assert.match(system.generateCSS(), /--rd-system-colors--brand--500:#7c3aed/)
  assert.match(system.generateTypes(), /"colors.brand.500"/)
  assert.match(system.generateTypes(), /export type UtilityKey/)
  assert.match(system.generateTypes(), /export interface RecipeSlots/)
})

test("system itself installs no visual preset", () => {
  const css = createSystem({}).generateCSS()
  assert.doesNotMatch(css, /data-rd-recipe=/)
  assert.doesNotMatch(css, /--rd-system-colors/)
})

test("compiler anatomy and finite variant contracts match every migrated Ready family", async () => {
  // Bundle the actual TypeScript source fixture for Node; preserve normal
  // .js imports for the independent packed TypeScript consumers.
  const source = await build({
    entryPoints: [
      fileURLToPath(
        new URL(
          "../artifacts/ready-source/system/src/recipe-contract.ts",
          import.meta.url,
        ),
      ),
    ],
    bundle: true,
    write: false,
    format: "esm",
    platform: "node",
  })
  const { readyRecipeContracts: adapterContracts, resolveRecipeApi } =
    await import(
      "data:text/javascript;base64," +
        Buffer.from(source.outputFiles[0].text).toString("base64")
    )
  assert.deepEqual(readyRecipeContracts, adapterContracts)
  const preset = presetShadcn()
  assert.equal(Object.keys(adapterContracts).length, 45)
  assert.deepEqual(
    Object.keys(preset.theme.slotRecipes).sort(),
    Object.keys(adapterContracts).sort(),
  )
  for (const [name, contract] of Object.entries(adapterContracts)) {
    assert.deepEqual(preset.theme.slotRecipes[name].slots, contract.slots)
    const attrs = resolveRecipeApi(name, {})
    for (const [axis, value] of Object.entries(contract.defaults))
      assert.equal(attrs["data-rd-" + axis], value)
  }
  const system = createSystem({ presets: [preset] })
  assert.match(system.generateCSS(), /data-rd-recipe="switch"/)
  assert.match(system.generateCSS(), /data-rd-recipe="dialog"/)
  assert.match(system.generateCSS(), /data-rd-variant="filled"/)
  assert.match(system.generateCSS(), /data-rd-variant="outline"/)
  assert.match(
    system.generateCSS(),
    /data-scope="dialog"\]\[data-part="description"/,
  )
  assert.match(system.generateCSS(), /\.rd-dialog-body/)
  assert.match(system.generateCSS(), /data-rd-recipe="radio-group"/)
  assert.match(system.generateCSS(), /data-rd-recipe="slider"/)
  assert.match(system.generateCSS(), /data-rd-orientation="vertical"/)
  assert.match(system.generateCSS(), /\.rd-combobox-empty/)
  assert.match(system.generateCSS(), /\.rd-radio-group-items/)
  const onlySlider = system.generateCSS({ components: ["slider"] })
  assert.doesNotMatch(onlySlider, /data-rd-recipe="radio-group"/)
  assert.match(onlySlider, /:scope\[data-rd-size="lg"\]\{--rd-slider-thumb:/)
  assert.equal(
    resolveRecipeApi("radio-group", {})["data-rd-orientation"],
    "vertical",
  )
  assert.equal(
    resolveRecipeApi("slider", { orientation: "diagonal" })[
      "data-rd-orientation"
    ],
    "horizontal",
  )
  assert.equal(
    resolveRecipeApi("select", { variant: "solid" })["data-rd-variant"],
    "outline",
  )
})

test("standalone recipes are independent of registered Destyler UI anatomy", () => {
  const standalone = createSystem({
    theme: {
      slotRecipes: {
        select: {
          slots: ["control"],
          base: { control: { color: "red", "&:hover": { color: "blue" } } },
        },
      },
    },
  })
  const css = standalone.generateCSS()
  assert.match(css, /data-rd-recipe="select"/)
  assert.match(css, /data-part="control"\]:hover\{color:blue/)
  assert.doesNotMatch(css, /\.rd-component/)
  assert.throws(
    () =>
      createSystem({
        ...base(),
        theme: { slotRecipes: { select: { slots: ["control"] } } },
      }),
    /anatomy mismatch/,
  )
})
