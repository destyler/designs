import assert from "node:assert/strict"
import test from "node:test"
import {
  createGenerator,
  presetMini,
  presetWind3,
  presetWind4,
  presetUno,
  presetWind,
  presetAttributify,
  presetTagify,
  presetIcons,
  presetTypography,
  presetWebFonts,
} from "unocss"
import presetRemToPx from "@unocss/preset-rem-to-px"
import presetLegacyCompat from "@unocss/preset-legacy-compat"
import { presetShadcn } from "@destyler-ui/preset-shadcn"
import { presetDestyler } from "../dist/index.js"

const config = {
  presets: [presetShadcn()],
  theme: {
    tokens: { colors: { brand: { 500: "#123456" } }, radii: { brand: "20px" } },
    semanticTokens: { colors: { primary: "{colors.brand.500}" } },
  },
}
const bridge = () => presetDestyler(config)

// Every official utility preset, including the legacy compatibility aliases.
for (const [name, factory] of [
  ["Mini", presetMini],
  ["Wind3", presetWind3],
  ["Wind4", presetWind4],
  ["Uno (deprecated alias)", presetUno],
  ["Wind (deprecated alias)", presetWind],
] as const) {
  test(name + ": native utilities, token aliases and user config", async () => {
    const uno = await createGenerator({
      presets: [factory(), bridge()],
      rules: [["custom-rule", { "letter-spacing": "2px" }]],
      shortcuts: { "custom-trigger": "bg-primary rounded-brand custom-rule" },
      theme: { colors: { localaccent: "#a0b0c0" } },
    })
    const classes = [
      "bg-primary",
      "rounded-brand",
      "h-control-md",
      "gap-space-4",
      "bg-localaccent",
      "custom-trigger",
      "flex",
    ]
    const { css, matched } = await uno.generate(classes.join(" "))
    for (const token of classes) assert.ok(matched.has(token), token)
    assert.match(css, /--rd-system-colors--primary/)
    assert.match(css, /--rd-system-radii--brand/)
    assert.match(css, /--rd-system-sizes--control--md/)
    assert.match(css, /--rd-system-spacing--4/)
    assert.match(css, /letter-spacing:2px/)
    assert.match(css, /#a0b0c0|160 176 192/)
  })
}

test("Attributify uses native attribute extraction for Destyler tokens", async () => {
  const uno = await createGenerator({
    presets: [presetMini(), presetAttributify(), bridge()],
  })
  const { css } = await uno.generate(
    '<button bg="primary" rounded="brand">Save</button>',
  )
  assert.match(css, /\[bg~?="primary"\]/)
  assert.match(css, /--rd-system-colors--primary/)
  assert.match(css, /--rd-system-radii--brand/)
})

test("Tagify uses native tag extraction for Destyler tokens", async () => {
  const uno = await createGenerator({
    presets: [presetMini(), presetTagify({ prefix: "u-" }), bridge()],
  })
  const { css } = await uno.generate("<u-bg-primary>Save</u-bg-primary>")
  assert.match(css, /u-bg-primary\s*\{/)
  assert.match(css, /--rd-system-colors--primary/)
})

test("Icons works without a Wind preset and uses offline custom icon collection", async () => {
  const uno = await createGenerator({
    presets: [
      presetIcons({
        collections: {
          local: {
            check:
              '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M0 0h12v12H0z"/></svg>',
          },
        },
      }),
      bridge(),
    ],
  })
  const { css, matched } = await uno.generate("i-local-check flex")
  assert.ok(matched.has("i-local-check"))
  assert.ok(!matched.has("flex"))
  assert.match(css, /data:image\/svg\+xml/)
})

test("Typography retains prose styles alongside shared token utilities", async () => {
  const uno = await createGenerator({
    presets: [presetMini(), presetTypography(), bridge()],
  })
  const { css, matched } = await uno.generate("prose bg-primary rounded-brand")
  assert.ok(matched.has("prose"))
  assert.match(css, /\.prose/)
  assert.match(css, /--rd-system-colors--primary/)
  assert.match(css, /--rd-system-radii--brand/)
})

test("Web Fonts retains user font selection and shared font aliases", async () => {
  const uno = await createGenerator({
    presets: [
      presetMini(),
      presetWebFonts({
        provider: "none",
        fonts: { custom: "Local Fixture Font" },
      }),
      bridge(),
    ],
  })
  const { css, matched } = await uno.generate(
    "font-custom font-body bg-primary",
  )
  for (const token of ["font-custom", "font-body", "bg-primary"])
    assert.ok(matched.has(token), token)
  assert.match(css, /Local Fixture Font/)
  assert.match(css, /--rd-system-fonts--body/)
  assert.match(css, /--rd-system-colors--primary/)
})

test("Rem to px applies the native postprocessor without changing shared token references", async () => {
  const uno = await createGenerator({
    presets: [presetMini(), presetRemToPx({ baseFontSize: 20 }), bridge()],
  })
  const { css } = await uno.generate("w-[1rem] bg-primary")
  assert.match(css, /width:20px/)
  assert.match(css, /--rd-system-colors--primary/)
})

test("Legacy Compat applies native color syntax postprocessing with a supported base preset", async () => {
  const uno = await createGenerator({
    presets: [
      presetWind3(),
      presetLegacyCompat({ commaStyleColorFunction: true }),
      bridge(),
    ],
  })
  const { css } = await uno.generate("text-red-500 bg-primary")
  assert.match(css, /rgb\(239, 68, 68\)|rgba\(239, 68, 68,/)
  assert.match(css, /--rd-system-colors--primary/)
})
