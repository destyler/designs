import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { dirname, resolve } from "node:path"
import { test } from "node:test"
import { compile } from "tailwindcss"
import tailwindPlugin from "tailwindcss/plugin"
import { chromium } from "playwright"
import { createSystem, defineConfig } from "@destyler-ui/system"
import { presetShadcn } from "@destyler-ui/preset-shadcn"
import Tailwind, { pluginDestyler } from "../dist/index.js"

const config = defineConfig({
  presets: [presetShadcn()],
  theme: {
    tokens: {
      sizes: { control: { md: "44px" } },
      colors: { brand: { 500: "#123456" } },
      radii: { xl: "17px" },
    },
    semanticTokens: { colors: { primary: "{colors.brand.500}" } },
    modes: { dark: { colors: { primary: "#dceeff" } } },
    breakpoints: { tablet: "820px" },
  },
})

const tailwindDirectory = dirname(
  fileURLToPath(import.meta.resolve("tailwindcss/package.json")),
)

async function buildTailwind(
  source: string,
  candidates: string[],
  override = false,
) {
  const bridge = pluginDestyler(config)
  const native = tailwindPlugin(({ addUtilities, addVariant }) => {
    addUtilities({ ".native-grid": { display: "grid" } })
    addVariant("selected", '&[data-selected="true"]')
  })
  const userConfig = {
    plugins: [bridge, native],
    theme: {
      extend: {
        colors: {
          custom: "#e11d48",
          ...(override ? { primary: "#abcdef" } : {}),
        },
      },
    },
  }
  const compiled = await compile(source, {
    async loadStylesheet(id, base) {
      const path =
        id === "tailwindcss"
          ? resolve(tailwindDirectory, "index.css")
          : resolve(base, id)
      return {
        content: await readFile(path, "utf8"),
        base: dirname(path),
        path,
      }
    },
    async loadModule(id) {
      assert.equal(id, "./tailwind.config.ts")
      return { module: userConfig, base: tailwindDirectory, path: id }
    },
  })
  return compiled.build(candidates)
}

const source = '@import "tailwindcss";\n@config "./tailwind.config.ts";'

test("Tailwind native compiler uses live System token references", async () => {
  assert.equal(Tailwind("./app.css").name, "tailwind-styles")
  const css = await buildTailwind(source, [
    "bg-primary",
    "bg-primary/50",
    "text-brand-500",
    "h-control-md",
    "min-w-control-md",
    "max-h-control-md",
    "rounded-xl",
    "gap-4",
    "font-body",
    "text-title",
    "font-medium",
    "leading-normal",
    "shadow-control",
    "duration-fast",
    "ease-standard",
    "z-modal",
    "border-thin",
    "aspect-square",
    "tablet:bg-primary",
    "native-grid",
    "selected:bg-custom",
    "items-center",
  ])
  for (const [prop, token] of [
    ["background-color", "colors--primary"],
    ["color", "colors--brand--500"],
    ["height", "sizes--control--md"],
    ["min-width", "sizes--control--md"],
    ["max-height", "sizes--control--md"],
    ["border-radius", "radii--xl"],
    ["gap", "spacing--4"],
    ["font-family", "fonts--body"],
    ["font-size", "fontSizes--title"],
    ["font-weight", "fontWeights--medium"],
    ["line-height", "lineHeights--normal"],
    ["transition-duration", "durations--fast"],
    ["transition-timing-function", "easings--standard"],
    ["z-index", "zIndex--modal"],
    ["border-width", "borderWidths--thin"],
    ["aspect-ratio", "aspectRatios--square"],
  ]) {
    assert.ok(
      css.includes(`${prop}: var(--rd-system-${token})`),
      `${prop} missing from compiled CSS`,
    )
  }
  assert.match(
    css,
    /color-mix\(in oklab, var\(--rd-system-colors--primary\) 50%, transparent\)/,
  )
  assert.match(css, /@media \(width >= 820px\)/)
  assert.match(css, /\.native-grid\s*\{\s*display: grid/)
  assert.match(css, /data-selected="true"/)
  assert.match(css, /align-items: center/)
  assert.match(css, /var\(--rd-system-shadows--control\)/)
})

test("user config and CSS-driven native theme take precedence", async () => {
  const configCSS = await buildTailwind(source, ["bg-primary"], true)
  assert.match(configCSS, /background-color: #abcdef/)
  const overrideCSS = await buildTailwind(
    source +
      "\n@theme inline { --color-primary: #ee2299; }\n@utility native-padded { padding: 27px; }",
    ["bg-primary", "native-padded"],
    true,
  )
  assert.match(overrideCSS, /background-color: #ee2299/)
  assert.match(overrideCSS, /\.native-padded\s*\{\s*padding: 27px/)
})

test("Chromium resolves nested theme modes and utility overrides of component recipes", async () => {
  const css = await buildTailwind(source, [
    "bg-primary",
    "h-control-md",
    "rounded-xl",
  ])
  const systemCSS = createSystem(config).generateCSS()
  const browser = await chromium.launch({
    headless: true,
    executablePath: process.env.CHROMIUM_PATH,
  })
  try {
    const page = await browser.newPage()
    await page.setContent(`<style>${systemCSS}</style><style>${css}</style>
      <div data-rd-theme="default">
        <div id="light" class="bg-primary h-control-md rounded-xl"></div>
        <div data-rd-theme="dark">
          <div id="dark" class="bg-primary"></div>
          <div data-rd-theme="default"><div id="reset" class="bg-primary"></div></div>
          <div class="rd-component" data-rd-recipe="select" data-rd-size="md" data-rd-variant="outline">
            <button id="recipe" data-scope="select" data-part="trigger">Recipe</button>
            <button id="override" data-scope="select" data-part="trigger" class="bg-primary rounded-xl">Override</button>
          </div>
        </div>
      </div>`)
    const style = async (selector: string) =>
      page.locator(selector).evaluate((element) => {
        const css = getComputedStyle(element)
        return {
          background: css.backgroundColor,
          radius: css.borderRadius,
          height: css.height,
        }
      })
    assert.equal((await style("#light")).background, "rgb(18, 52, 86)")
    assert.equal((await style("#light")).height, "44px")
    assert.equal((await style("#light")).radius, "17px")
    assert.equal((await style("#dark")).background, "rgb(220, 238, 255)")
    assert.equal((await style("#reset")).background, "rgb(18, 52, 86)")
    assert.notEqual((await style("#recipe")).radius, "17px")
    assert.equal((await style("#override")).radius, "17px")
    assert.equal((await style("#override")).background, "rgb(220, 238, 255)")
  } finally {
    await browser.close()
  }
})
