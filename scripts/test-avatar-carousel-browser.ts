/** Native browser checks for the opt-in Avatar badge/group and Carousel dots.
 * Styles are from System's Base Nova preset: no Storybook or fixture-specific styling
 * of the component anatomy is involved.
 */
import assert from "node:assert/strict"
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { extname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { chromium, type Locator } from "playwright"
import { build } from "vite"
import { compile } from "@tailwindcss/node"
import { createSystem } from "../packages/system/dist/index.js"
import { presetShadcn } from "../packages/presets/shadcn/dist/index.js"

const root = fileURLToPath(new URL("../", import.meta.url))
const output = join(root, "artifacts/avatar-carousel-browser")
const origin = "https://avatar-carousel.test"
const frameworks = ["react", "vue", "solid", "svelte"] as const
type Framework = (typeof frameworks)[number]
const members = [
  { id: "ada", alt: "Ada Lovelace", dot: "Online" },
  { id: "grace", alt: "Grace Hopper" },
  { id: "linus", alt: "Linus Torvalds" },
  { id: "margaret", alt: "Margaret Hamilton" },
]
const slides = [
  { id: "first", label: "First", content: "First story" },
  { id: "second", label: "Second", content: "Second story" },
  { id: "third", label: "Third", content: "Third story" },
]
const css = createSystem({ presets: [presetShadcn()] }).generateCSS()
// Measure the same anatomy against the upstream static class definitions
// pinned in the registry snapshot. The Ready side remains four real runtimes.
const snapshot = JSON.parse(
  await readFile(
    join(root, "packages/presets/shadcn/UPSTREAM-NOVA.json"),
    "utf8",
  ),
)
const sourceSlots = snapshot.sources.avatar.slots as Record<string, string[]>
const vars = (values: Record<string, string>) =>
  Object.entries(values)
    .map(([key, value]) => `--${key}:${value};`)
    .join("")
const sourceCompiler = await compile(
  `@import "tailwindcss"; @custom-variant dark (&:is(.dark *)); @theme inline { ${["background", "foreground", "primary", "primary-foreground", "border", "muted", "muted-foreground"].map((key) => `--color-${key}:var(--${key});`).join("")} } :root {${vars(snapshot.siteTheme.light)}} .dark {${vars(snapshot.siteTheme.dark)}}`,
  { base: root, onDependency: () => {} },
)
const sourceCSS = sourceCompiler.build(
  Object.values(sourceSlots).flatMap((values) =>
    values.flatMap((value) => value.split(/\s+/)),
  ),
)
const sourceClass = (slot: string) => sourceSlots[slot].join(" ")
function sourceFixture(size: string, theme: string) {
  const sourceSize = size === "md" ? "default" : size
  return `<!doctype html><html class="${theme === "dark" ? "dark" : ""}"><style>${sourceCSS}</style><div data-slot="avatar-group" class="${sourceClass("avatar-group")}"><span data-slot="avatar" data-size="${sourceSize}" class="${sourceClass("avatar")}"><span data-slot="avatar-fallback" class="${sourceClass("avatar-fallback")}">AL</span><span data-slot="avatar-badge" class="${sourceClass("avatar-badge")}"></span></span><span data-slot="avatar" data-size="${sourceSize}" class="${sourceClass("avatar")}"><span data-slot="avatar-fallback" class="${sourceClass("avatar-fallback")}">GH</span></span><div data-slot="avatar-group-count" class="${sourceClass("avatar-group-count")}">+2</div></div></html>`
}
async function paint(locator: Locator) {
  return locator.evaluate((node) => {
    const style = getComputedStyle(node)
    const ctx = document.createElement("canvas").getContext("2d")!
    const pixel = (value: string) => {
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = value
      ctx.fillRect(0, 0, 1, 1)
      return Array.from(ctx.getImageData(0, 0, 1, 1).data).join(",")
    }
    return {
      background: pixel(style.backgroundColor),
      foreground: pixel(style.color),
      fontSize: style.fontSize,
    }
  })
}
const plugins = {
  react: async () => [(await import("@vitejs/plugin-react")).default()],
  vue: async () => [(await import("@vitejs/plugin-vue")).default()],
  solid: async () => [(await import("vite-plugin-solid")).default()],
  svelte: async () =>
    (await import("@sveltejs/vite-plugin-svelte")).svelte({
      configFile: false,
    }),
}
function fixture(framework: Framework) {
  const source = `../../packages/${framework}/src/index`
  const imports = `import { Avatar, AvatarGroup, Carousel } from '${source}';`
  const data = `const size = new URLSearchParams(location.search).get('size') || 'md'; const members = ${JSON.stringify(members)}; const slides = ${JSON.stringify(slides)}; document.documentElement.dataset.rdTheme = new URLSearchParams(location.search).get('theme') || 'default';`
  const attr = (key: string, value: string) =>
    framework === "vue" ? `:${key}="${value}"` : `${key}={${value}}`
  const body = `<main>
    <section><Avatar alt="Standalone" dot="Online" ${attr("size", "size")} /></section>
    <section><AvatarGroup label="Team" ${attr("items", "members")} ${attr("max", "2")} ${attr("size", "size")} /></section>
    <section><Carousel label="Stories" ${attr("items", "slides")} ${attr("size", "size")} ${attr("dots", "true")} /></section>
    <section><Carousel label="Default" ${attr("items", "slides")} /></section>
    <section><Carousel label="Hidden" ${attr("items", "slides")} ${attr("dots", "false")} /></section>
  </main>`
  if (framework === "react")
    return {
      extension: "tsx",
      code: `import {createRoot} from 'react-dom/client'; ${imports} ${data} createRoot(document.getElementById('root')!).render(${body});`,
    }
  if (framework === "solid")
    return {
      extension: "tsx",
      code: `/** @jsxImportSource solid-js */\nimport {render} from 'solid-js/web'; ${imports} ${data} render(() => ${body}, document.getElementById('root')!);`,
    }
  if (framework === "vue")
    return {
      extension: "vue",
      code: `<script setup>${imports} ${data}</script><template>${body}</template>`,
      entry:
        "import {createApp} from 'vue'; import Fixture from './Fixture.vue'; createApp(Fixture).mount('#root');",
    }
  return {
    extension: "svelte",
    code: `<script>${imports} ${data}</script>${body}`,
    entry:
      "import {mount} from 'svelte'; import Fixture from './Fixture.svelte'; mount(Fixture,{target:document.getElementById('root')});",
  }
}

const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
}
await mkdir(output, { recursive: true })
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const results: object[] = []
try {
  for (const framework of frameworks) {
    const tmp = await mkdtemp(join(root, "artifacts/.avatar-carousel-"))
    try {
      const { extension, code, entry } = fixture(framework)
      await writeFile(join(tmp, "theme.css"), css)
      await writeFile(join(tmp, `Fixture.${extension}`), code)
      await writeFile(
        join(tmp, "entry.js"),
        `import '@fontsource-variable/geist'; import './theme.css'; ${entry ?? `import './Fixture.${extension}';`}`,
      )
      await writeFile(
        join(tmp, "index.html"),
        '<!doctype html><html lang="en" data-rd-theme="default"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>@layer base{*{box-sizing:border-box}body{margin:0;background:var(--rd-system-colors--surface);color:var(--rd-system-colors--foreground);font:14px/1.5 var(--rd-system-fonts--body)}main{padding:16px;display:grid;gap:16px}section{min-width:0;max-width:100%;padding:8px}}</style><div id="root"></div><script type="module" src="./entry.js"></script>',
      )
      const dist = join(tmp, "dist")
      await build({
        root: tmp,
        configFile: false,
        base: "./",
        plugins: await plugins[framework](),
        logLevel: "error",
        build: { outDir: dist },
      })
      for (const theme of ["default", "dark"])
        for (const width of [900, 360])
          for (const [size, avatarSize, dotSize] of [
            ["sm", 24, 8],
            ["md", 32, 10],
            ["lg", 40, 12],
          ] as const) {
            const key = `${framework}-${theme}-${width}-${size}`
            const context = await browser.newContext({
              viewport: { width, height: 720 },
            })
            try {
              context.setDefaultTimeout(6000)
              await context.route(`${origin}/**`, async (route) => {
                const file = new URL(route.request().url()).pathname.slice(1)
                if (!/^(index\.html|assets\/[\w.-]+)$/.test(file))
                  return route.fulfill({ status: 404 })
                return route.fulfill({
                  contentType:
                    mime[extname(file)] ?? "application/octet-stream",
                  body: await readFile(join(dist, file)),
                })
              })
              const page = await context.newPage()
              const errors: string[] = []
              page.on("pageerror", (error) => errors.push(error.message))
              await page.goto(
                `${origin}/index.html?theme=${theme}&size=${size}`,
              )
              const team = page.getByRole("group", { name: "Team" })
              const first = team.getByRole("img", {
                name: "Ada Lovelace, Online",
              })
              const second = team.getByRole("img", { name: "Grace Hopper" })
              const count = team.getByRole("img", { name: "2 more people" })
              const standalone = page.getByRole("img", {
                name: "Standalone, Online",
              })
              await first.waitFor()
              const avatar = (await first.boundingBox())!
              const next = (await second.boundingBox())!
              const badge = (await standalone
                .locator(".rd-avatar-dot")
                .boundingBox())!
              const overflow = (await count.boundingBox())!
              assert.equal(avatar.width, avatarSize, key + " avatar width")
              assert.equal(avatar.height, avatarSize, key + " avatar height")
              assert.equal(
                next.x - avatar.x,
                avatarSize - 8,
                key + " group overlap",
              )
              assert.equal(
                overflow.x - next.x,
                avatarSize - 8,
                key + " count overlap",
              )
              assert.equal(overflow.width, avatarSize, key + " count width")
              assert.equal(overflow.height, avatarSize, key + " count height")
              assert.equal(badge.width, dotSize, key + " dot width")
              assert.equal(badge.height, dotSize, key + " dot height")
              assert.equal(await count.textContent(), "+2")
              assert.equal(await team.getByRole("img").count(), 3)
              const upstream = await context.newPage()
              await upstream.setContent(sourceFixture(size, theme))
              const upstreamAvatars = upstream.locator('[data-slot="avatar"]')
              const upstreamFirst = (await upstreamAvatars
                .first()
                .boundingBox())!
              const upstreamSecond = (await upstreamAvatars
                .nth(1)
                .boundingBox())!
              const upstreamBadge = (await upstream
                .locator('[data-slot="avatar-badge"]')
                .boundingBox())!
              const upstreamCount = upstream.locator(
                '[data-slot="avatar-group-count"]',
              )
              const upstreamCountBox = (await upstreamCount.boundingBox())!
              assert.equal(
                upstreamFirst.width,
                avatar.width,
                key + " upstream avatar size",
              )
              assert.equal(
                upstreamSecond.x - upstreamFirst.x,
                next.x - avatar.x,
                key + " upstream overlap",
              )
              assert.equal(
                upstreamCountBox.width,
                overflow.width,
                key + " upstream count size",
              )
              assert.equal(
                upstreamBadge.width,
                badge.width,
                key + " upstream dot size",
              )
              assert.deepEqual(
                await paint(count),
                await paint(upstreamCount),
                key + " upstream count color and text size",
              )
              assert.deepEqual(
                await paint(first.locator('[data-part="fallback"]')),
                await paint(
                  upstream.locator('[data-slot="avatar-fallback"]').first(),
                ),
                key + " upstream fallback color and text size",
              )
              if (framework === "react")
                await upstream
                  .locator('[data-slot="avatar-group"]')
                  .screenshot({
                    path: join(
                      output,
                      `upstream-${theme}-${width}-${size}.png`,
                    ),
                  })
              await upstream.close()

              for (const label of ["Default", "Hidden"]) {
                const group = page
                  .getByRole("region", { name: label })
                  .locator("[data-part=indicator-group]")
                assert.equal(
                  await group.isVisible(),
                  false,
                  key + " default dots hidden",
                )
              }
              const carousel = page.getByRole("region", { name: "Stories" })
              const dots = carousel.locator("[data-part=indicator]")
              await dots.first().waitFor()
              assert.equal(await dots.count(), 3)
              const indicator = (await dots.first().boundingBox())!
              const visual = await dots.first().evaluate((node) => {
                const style = getComputedStyle(node, "::after")
                return {
                  width: style.width,
                  height: style.height,
                  background: style.backgroundColor,
                }
              })
              assert.equal(indicator.width, 24, key + " dot hit target width")
              assert.equal(indicator.height, 24, key + " dot hit target height")
              assert.equal(visual.width, "8px", key + " visual dot width")
              assert.equal(visual.height, "8px", key + " visual dot height")
              const viewport = (await carousel
                .locator("[data-part=item-group]")
                .boundingBox())!
              const previous = (await carousel
                .locator("[data-part=prev-trigger]")
                .boundingBox())!
              assert.ok(
                Math.abs(
                  previous.y +
                    previous.height / 2 -
                    viewport.y -
                    viewport.height / 2,
                ) <= 1,
                key + " arrow centered on slide",
              )
              assert.ok(
                indicator.y >= viewport.y + viewport.height,
                key + " indicators below slide",
              )
              await dots.first().focus()
              await page.keyboard.press("ArrowRight")
              await page.waitForFunction(
                () =>
                  document
                    .querySelector(
                      '[aria-label="Stories"] [data-part=indicator][data-index="1"]',
                    )
                    ?.getAttribute("aria-current") === "true",
              )
              await page.waitForFunction(() =>
                document.activeElement?.matches(
                  '[aria-label="Stories"] [data-part=indicator][data-index="1"]',
                ),
              )
              await dots.nth(2).click()
              await page.waitForFunction(
                () =>
                  document
                    .querySelector(
                      '[aria-label="Stories"] [data-part=indicator][data-index="2"]',
                    )
                    ?.getAttribute("aria-current") === "true",
              )
              assert.equal(
                await carousel.getByRole("status").textContent(),
                "Slide 3 of 3",
              )
              assert.ok(
                await page.evaluate(
                  () => document.documentElement.scrollWidth <= innerWidth,
                ),
                key + " no horizontal overflow",
              )
              assert.deepEqual(errors, [], key + " native page errors")
              await page.screenshot({
                path: join(output, key + ".png"),
                fullPage: true,
              })
              results.push({
                framework,
                theme,
                width,
                size,
                avatarSize,
                dotSize,
                overlap: next.x - avatar.x,
                indicator: { width: indicator.width, height: indicator.height },
                keyboard: true,
                pointer: true,
              })
            } finally {
              await context.close()
            }
          }
      console.log(
        framework +
          ": Avatar group, badge and Carousel dots passed in 12 light/dark/size/viewport cases",
      )
    } finally {
      await rm(tmp, { recursive: true, force: true })
    }
  }
  await writeFile(
    join(output, "results.json"),
    JSON.stringify(results, null, 2),
  )
} finally {
  await browser.close()
}
