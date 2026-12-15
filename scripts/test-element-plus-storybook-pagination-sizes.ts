import assert from "node:assert/strict"
import { mkdir, readFile, realpath } from "node:fs/promises"
import { extname, join, resolve, sep } from "node:path"
import { chromium } from "playwright"

// Execute the actual built Storybook's native stories, not the catalog fixture.
// The route serves production assets verbatim and avoids a separate dev server.
const built = await realpath(process.env.STORYBOOK_DIR ?? "artifacts/storybook")
const origin = "http://storybook-pagination-sizes.test"
const output = resolve(
  "artifacts/element-plus-reference/storybook-pagination-sizes",
)
await mkdir(output, { recursive: true })
const cssOverride = process.env.STORYBOOK_PAGINATION_CSS
  ? await readFile(process.env.STORYBOOK_PAGINATION_CSS, "utf8")
  : undefined
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
}
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
async function openStory(
  framework: string,
  mode: string,
  family: string,
  story: string,
  width: number,
) {
  const page = await browser.newPage({
    viewport: { width, height: 640 },
    reducedMotion: "no-preference",
  })
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  await page.route(origin + "/**", async (route) => {
    const pathname = new URL(route.request().url()).pathname
    try {
      const file = await realpath(resolve(built, "." + pathname))
      if (!file.startsWith(built + sep))
        throw new Error("Asset outside Storybook")
      await route.fulfill({
        status: 200,
        body: await readFile(file),
        contentType: mime[extname(file)] ?? "application/octet-stream",
      })
    } catch {
      await route.abort()
    }
  })
  await page.goto(
    origin +
      `/iframe.html?id=${framework}-${family}--${story}&viewMode=story&globals=readyPreset:element-plus;readyTheme:${mode}`,
  )
  const host = page.locator("destyler-ready-story[data-status=ready]")
  await host.locator(":scope > div > *:visible").first().waitFor()
  assert.equal(
    await page.locator("html").getAttribute("data-rd-preset"),
    "element-plus",
  )
  assert.equal(await page.locator("html").getAttribute("data-rd-theme"), mode)
  if (cssOverride)
    await page
      .locator("#destyler-storybook-preset")
      .evaluate((style, text) => (style.textContent = text), cssOverride)

  return { page, host, errors }
}

let cases = 0
try {
  for (const framework of ["react", "vue", "svelte", "solid"]) {
    for (const theme of ["default", "dark"]) {
      for (const width of [320, 360, 900]) {
        for (const [story, nominal] of [
          ["small", 24],
          ["default", 32],
          ["large", 40],
        ] as const) {
          const key = [framework, theme, width, story].join("-")
          const { page, host, errors } = await openStory(
            framework,
            theme,
            "pagination",
            story,
            width,
          )
          try {
            const geometry = async () =>
              host
                .locator(
                  '[data-part="prev-trigger"],[data-part="next-trigger"],[data-part="item"],[data-part="ellipsis"]',
                )
                .evaluateAll((nodes) =>
                  nodes.map((node) => {
                    const { x, y, width, height } = node.getBoundingClientRect()
                    return {
                      part: node.getAttribute("data-part"),
                      x,
                      y,
                      width,
                      height,
                    }
                  }),
                )
            const assertGeometry = async () => {
              const controls = await geometry()
              assert.ok(controls.length >= 5)
              const rowY = controls[0].y
              for (const control of controls) {
                assert.ok(
                  Math.abs(control.y - rowY) < 1,
                  key + " wraps a control onto a second row",
                )
                assert.ok(
                  Math.abs(control.height - nominal) < 1,
                  key + " changes control height",
                )
                assert.ok(
                  control.width >= 23.99,
                  key + " shrinks below minimum hit width",
                )
                assert.ok(
                  control.x >= 0 && control.x + control.width <= width + 1,
                  key + " clips a control",
                )
                if (width >= 640 && control.part === "item")
                  assert.equal(
                    control.width,
                    nominal,
                    key + " changes reference desktop width",
                  )
              }
              assert.ok(
                await page.evaluate(
                  () => document.documentElement.scrollWidth <= innerWidth,
                ),
              )
            }
            await assertGeometry()
            const active = host.locator("[aria-current=page]")
            const initial = Number(await active.textContent())
            await host.locator("[data-part=next-trigger]").click()
            assert.equal(Number(await active.textContent()), initial + 1)
            await assertGeometry()
            await host.locator("[data-part=prev-trigger]").press("Enter")
            assert.equal(Number(await active.textContent()), initial)
            await assertGeometry()
            assert.deepEqual(errors, [], key)
            if (story === "large" && width === 320)
              await page.screenshot({ path: join(output, key + ".png") })
            cases += 1
            console.log("PASS", key)
          } finally {
            await page.close()
          }
        }
      }
    }
  }
  console.log(
    `Element Plus actual Storybook: ${cases} pagination size/viewport/theme scenarios passed.`,
  )
} finally {
  await browser.close()
}
