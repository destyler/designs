import assert from "node:assert/strict"
import test from "node:test"
import { createAutocomplete } from "@unocss/autocomplete"
import { createGenerator, defineConfig, presetWind3 } from "unocss"
import {
  createSystem,
  defineConfig as defineDestylerConfig,
} from "@destyler-ui/system"
import { presetShadcn } from "@destyler-ui/preset-shadcn"
import { presetDestyler } from "../dist/index.js"

const systemConfig = defineDestylerConfig({
  presets: [presetShadcn()],
  theme: {
    tokens: { colors: { brand: { 500: "#824cf5" } } },
    semanticTokens: { colors: { primary: "{colors.brand.500}" } },
    breakpoints: { desktop: "1200px" },
  },
})

test("UnoCSS resolves shared theme tokens and every native configuration mechanism", async () => {
  const uno = await createGenerator(
    defineConfig({
      presets: [presetWind3(), presetDestyler(systemConfig)],
      theme: { colors: { local: "#123456", primary: "#456789" } },
      rules: [["native-rule", { "text-decoration": "underline" }]],
      shortcuts: [["custom-select", "bg-brand-500 rounded-md native-rule"]],
      variants: [
        (matcher) =>
          matcher.startsWith("ready:")
            ? {
                matcher: matcher.slice(6),
                selector: (s) => s + '[data-state="ready"]',
              }
            : matcher,
      ],
    }),
  )
  const classes = [
    "bg-brand-500",
    "hover:bg-brand-500/50",
    "opacity-disabled",
    "aspect-video",
    "border-medium",
    "xl:flex",
    "text-primary",
    "border-local",
    "rounded-md",
    "w-control-lg",
    "h-control-md",
    "gap-4",
    "desktop:rounded-md",
    "ready:bg-brand-500",
    "focus:bg-brand-500",
    "custom-select",
    "native-rule",
    "text-red-500",
    "flex",
  ]
  const { css, matched } = await uno.generate(
    '<div class="' + classes.join(" ") + '">Hello</div>',
  )
  for (const token of classes) assert.ok(matched.has(token), token)
  assert.match(css, /--rd-system-colors--brand--500/)
  assert.match(css, /--rd-system-radii--md/)
  assert.match(
    css,
    /color-mix\(in oklch,\s*var\(--rd-system-colors--brand--500\) 50%,\s*transparent\)/,
  )
  assert.match(css, /--rd-system-opacity--disabled/)
  assert.match(css, /--rd-system-aspectRatios--video/)
  assert.match(css, /--rd-system-borderWidths--medium/)
  assert.match(css, /--rd-system-sizes--control--lg/)
  assert.match(css, /--rd-system-sizes--control--md/)
  assert.match(css, /--rd-system-spacing--4/)
  assert.match(css, /#456789|69 103 137/)
  assert.match(css, /#123456|18 52 86/)
  assert.match(css, /text-decoration:underline/)
  assert.match(css, /min-width:\s*1200px/)
  assert.match(css, /data-state="ready"/)
  assert.match(css, /:focus/)
  assert.doesNotMatch(css, /--rd-system-colors--brand--500\s*:/)

  const autocomplete = createAutocomplete(uno)
  for (const [prefix, expected] of [
    ["bg-brand-", "bg-brand-500"],
    ["bg-pri", "bg-primary"],
    ["w-control-", "w-control-md"],
    ["native-", "native-rule"],
    ["custom-se", "custom-select"],
    ["opacity-d", "opacity-disabled"],
  ])
    assert.ok((await autocomplete.suggest(prefix)).includes(expected), expected)

  const generated = createSystem(systemConfig).generateCSS()
  assert.match(generated, /--rd-system-colors--brand--500:#824cf5/)
  assert.match(
    generated,
    /--rd-system-colors--primary:var\(--rd-system-colors--brand--500\)/,
  )
  assert.match(generated, /data-rd-recipe="select"/)
  assert.doesNotMatch(generated, /\.bg-brand-500\s*\{/)
})

test("UnoCSS bridge is preset-neutral and injects no default visual configuration", async () => {
  const preset = presetDestyler({})
  assert.equal(preset.name, "destyler")
  assert.deepEqual(Object.keys(preset.theme ?? {}), ["breakpoints"])
  const uno = await createGenerator({ presets: [presetWind3(), preset] })
  const { matched } = await uno.generate("flex bg-primary")
  assert.ok(matched.has("flex"))
  assert.ok(!matched.has("bg-primary"))
})

test("native palette overrides keep native UnoCSS alpha behavior", async () => {
  const uno = await createGenerator({
    presets: [presetWind3(), presetDestyler(systemConfig)],
    theme: { colors: { brand: { 500: "#123456" } } },
  })
  const { css, matched } = await uno.generate("bg-brand-500/50")
  assert.ok(matched.has("bg-brand-500/50"))
  assert.match(css, /rgb\(18 52 86 \/ 0\.5\)/)
  assert.doesNotMatch(css, /var\(--rd-system-colors--brand--500\)/)
})
