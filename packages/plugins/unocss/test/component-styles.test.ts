import assert from "node:assert/strict"
import test from "node:test"
import { createSystem } from "@destyler-ui/system"
import { presetShadcn } from "@destyler-ui/preset-shadcn"
import {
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
import { presetDestyler, unocssStyles } from "../dist/index.js"

const base = { presets: [presetShadcn()] }
for (const [name, native] of [
  ["Mini", presetMini()],
  ["Wind3", presetWind3()],
  ["Wind4", presetWind4()],
  ["Uno legacy", presetUno()],
  ["Wind legacy", presetWind()],
] as const) {
  test(
    name + ": native component string, rules, shortcuts and variants",
    async () => {
      const system = createSystem({
        ...base,
        plugins: [
          unocssStyles({
            presets: [native, presetDestyler(base)],
            rules: [["brand-rule", { "letter-spacing": "2px" }]],
            shortcuts: { brand: "bg-primary brand-rule" },
            variants: [
              (matcher) =>
                matcher.startsWith("pressed:")
                  ? {
                      matcher: matcher.slice(8),
                      selector: (s) => s + "[aria-pressed=true]",
                    }
                  : matcher,
            ],
            theme: { colors: { custom: "#123456" } },
          }),
        ],
        components: {
          select: {
            trigger:
              "brand hover:(bg-custom underline) pressed:opacity-50 md:w-64",
          },
        },
      })
      const css = await system.generateCSSAsync({ components: ["select"] })
      assert.match(css, /letter-spacing:2px/)
      assert.match(css, /--rd-system-colors--primary/)
      assert.match(css, /:hover/)
      assert.match(css, /aria-pressed=true/)
      assert.match(css, /@media/)
      assert.doesNotMatch(css, /@apply\b/)
    },
  )
}
test("additional native presets retain utilities and postprocessing in component style strings", async () => {
  const cases = [
    {
      presets: [
        presetMini(),
        presetAttributify(),
        presetTagify(),
        presetDestyler(base),
      ],
      style: "bg-primary",
      pattern: /--rd-system-colors--primary/,
    },
    {
      presets: [
        presetIcons({
          collections: {
            local: {
              check:
                '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M0 0h12v12H0z"/></svg>',
            },
          },
        }),
      ],
      style: "i-local-check",
      pattern: /data:image\/svg/,
    },
    {
      presets: [presetMini(), presetTypography()],
      style: "prose",
      pattern: /--un-prose-body/,
    },
    {
      presets: [
        presetMini(),
        presetWebFonts({
          provider: "none",
          fonts: { custom: "Local Fixture Font" },
        }),
      ],
      style: "font-custom",
      pattern: /Local Fixture Font/,
    },
    {
      presets: [presetMini(), presetRemToPx({ baseFontSize: 20 })],
      style: "w-[1rem]",
      pattern: /width:20px/,
    },
    {
      presets: [
        presetWind3(),
        presetLegacyCompat({ commaStyleColorFunction: true }),
      ],
      style: "text-red-500",
      pattern: /rgb\(239, 68, 68\)|rgba\(239, 68, 68,/,
    },
  ]
  for (const { presets, style, pattern } of cases) {
    const css = await createSystem({
      ...base,
      plugins: [unocssStyles({ presets })],
      components: { select: { trigger: style } },
    }).generateCSSAsync({ components: ["select"] })
    assert.match(css, pattern, style)
  }
})
test("unknown UnoCSS utilities cannot silently disappear from a component override", async () => {
  await assert.rejects(
    () =>
      createSystem({
        ...base,
        plugins: [unocssStyles({ presets: [presetMini()] })],
        components: { select: { trigger: "flex unknown-destyler-utility" } },
      }).generateCSSAsync(),
    /unknown-destyler-utility/,
  )
})
