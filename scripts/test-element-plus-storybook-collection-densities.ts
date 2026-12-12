import assert from "node:assert/strict"
import { mkdir, readFile, realpath } from "node:fs/promises"
import { extname, join, resolve, sep } from "node:path"
import { chromium, type Locator } from "playwright"

// Execute the actual built Storybook's native stories, not the catalog fixture.
// The route serves production assets verbatim and avoids a separate dev server.
const built = await realpath(process.env.STORYBOOK_DIR ?? "artifacts/storybook")
const origin = "http://storybook-collection-densities.test"
const output = resolve(
  "artifacts/element-plus-reference/storybook-collection-densities",
)
await mkdir(output, { recursive: true })
const cssOverride = process.env.STORYBOOK_COLLECTION_DENSITY_CSS
  ? await readFile(process.env.STORYBOOK_COLLECTION_DENSITY_CSS, "utf8")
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

const dimensions = (locator: Locator) =>
  locator.evaluate((node) => {
    const rect = node.getBoundingClientRect()
    return { height: rect.height, fontSize: getComputedStyle(node).fontSize }
  })
const select = (kind: string, values: string[]) =>
  values.filter(
    (value) =>
      !process.argv.some((arg) => arg.startsWith("--" + kind + "=")) ||
      process.argv.includes("--" + kind + "=" + value),
  )
let cases = 0
try {
  for (const framework of select("framework", [
    "react",
    "vue",
    "svelte",
    "solid",
  ])) {
    for (const theme of select("theme", ["default", "dark"])) {
      for (const [story, size] of [
        ["small", "sm"],
        ["default", "md"],
        ["large", "lg"],
      ] as const) {
        for (const family of select("family", [
          "tree",
          "tabs",
          "navigationmenu",
          "calendar",
        ])) {
          const key = [framework, theme, family, story].join("-")
          const { page, host, errors } = await openStory(
            framework,
            theme,
            family,
            story,
            320,
          )
          const part = (name: string) =>
            host.locator('[data-part="' + name + '"]')
          const fontSize = { sm: "12px", md: "14px", lg: "16px" }[size]
          try {
            if (family === "tree") {
              const rowHeight = { sm: 24, md: 26, lg: 32 }[size]
              const control = part("branch-control").first()
              const branch = part("branch-content").first()
              const item = part("item").first()
              assert.deepEqual(
                await dimensions(control),
                { height: rowHeight, fontSize },
                key,
              )
              assert.deepEqual(
                await dimensions(item),
                { height: rowHeight, fontSize },
                key,
              )
              const toggle = part("branch-trigger").first()
              await toggle.click()
              await branch.waitFor({ state: "hidden" })
              await toggle.click()
              await branch.waitFor({ state: "visible" })
              await item.click()
              assert.equal(await item.getAttribute("aria-selected"), "true")
            }
            if (family === "tabs") {
              const height = { sm: 32, md: 40, lg: 48 }[size]
              const tabs = host.getByRole("tab")
              for (const tab of await tabs.all())
                assert.deepEqual(
                  await dimensions(tab),
                  { height, fontSize },
                  key,
                )
              await tabs.first().focus()
              await tabs.first().press("ArrowRight")
              await tabs
                .nth(1)
                .and(page.locator("[aria-selected=true]"))
                .waitFor()
              await tabs.nth(1).press("ArrowRight")
              await tabs
                .first()
                .and(page.locator("[aria-selected=true]"))
                .waitFor()
              assert.equal(
                await tabs.nth(2).getAttribute("aria-selected"),
                "false",
                key + " skips disabled tab",
              )
              await tabs.nth(1).click()
              await page.waitForTimeout(340)
              const active = (await tabs.nth(1).boundingBox())!
              const bar = (await part("indicator").boundingBox())!
              assert.equal(bar.height, 2)
              assert.ok(
                bar.x >= active.x &&
                  bar.x + bar.width <= active.x + active.width + 1,
                key + " underline exceeds active tab",
              )
            }
            if (family === "navigationmenu") {
              const height = { sm: 47, md: 59, lg: 71 }[size]
              const trigger = part("trigger")
              assert.deepEqual(
                await dimensions(trigger),
                { height, fontSize },
                key,
              )
              await trigger.click()
              const content = part("content")
              await content.waitFor({ state: "visible" })
              await page.waitForTimeout(340)
              const link = content.getByRole("link").first()
              const row = { sm: 32, md: 36, lg: 40 }[size]
              assert.equal(
                (await dimensions(link)).height,
                row,
                key + " panel row density",
              )
              const panel = (await content.boundingBox())!
              assert.ok(
                panel.x >= -1 && panel.x + panel.width <= 321,
                key + " popup clipped",
              )
              await page.keyboard.press("Escape")
              await content.waitFor({ state: "hidden" })
            }
            if (family === "calendar") {
              const height = { sm: 48, md: 85, lg: 100 }[size]
              const date = (value: string) =>
                host.locator(
                  '[data-part=table-cell-trigger][data-value="' + value + '"]',
                )
              assert.equal(
                (await dimensions(date("2026-05-14"))).height,
                height,
                key,
              )
              await date("2026-05-14").click()
              await date("2026-05-14")
                .and(page.locator("[data-selected]"))
                .waitFor()
              await date("2026-05-14").press("ArrowLeft")
              await page.waitForFunction(
                () =>
                  document.activeElement?.getAttribute("data-value") ===
                  "2026-05-13",
              )
              await page.keyboard.press("Enter")
              await date("2026-05-13")
                .and(page.locator("[data-selected]"))
                .waitFor()
              const selected = await date("2026-05-13").boundingBox()
              assert.ok(
                selected && selected.width > 24,
                key + " day target too narrow",
              )
              const disabled = date("2026-05-16")
              assert.equal(await disabled.getAttribute("aria-disabled"), "true")
              await disabled.click({ force: true })
              assert.notEqual(
                await date("2026-05-13").getAttribute("data-selected"),
                null,
                key + " disabled date changes selection",
              )
            }
            assert.ok(
              await page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
              ),
              key + " overflows",
            )
            assert.deepEqual(errors, [], key)
            if (story !== "default")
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
  assert.ok(cases > 0, "No density scenarios matched the selected filters")
  console.log(
    `Element Plus actual Storybook: ${cases} density and interaction scenarios passed.`,
  )
} finally {
  await browser.close()
}
