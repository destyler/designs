import assert from "node:assert/strict"
import { mkdir, readFile, realpath } from "node:fs/promises"
import { extname, join, resolve, sep } from "node:path"
import { chromium, type Locator, type Page } from "playwright"

// Execute the actual built Storybook's native stories, not the catalog fixture.
// The route serves production assets verbatim and avoids a separate dev server.
const built = await realpath(process.env.STORYBOOK_DIR ?? "artifacts/storybook")
const origin = "http://storybook-collections.test"
const output = resolve("artifacts/element-plus-reference/storybook-collections")
await mkdir(output, { recursive: true })
const cssOverride = process.env.STORYBOOK_COLLECTION_CSS
  ? await readFile(process.env.STORYBOOK_COLLECTION_CSS, "utf8")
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
const part = (host: Locator, name: string) =>
  host.locator('[data-part="' + name + '"]')
const css = (node: Locator, property: string, pseudo?: string) =>
  node.evaluate(
    (el, { property, pseudo }) =>
      getComputedStyle(el, pseudo).getPropertyValue(property),
    { property, pseudo },
  )
const bounds = async (node: Locator) => {
  const box = await node.boundingBox()
  assert.ok(box)
  return box
}
const settle = (page: Page) => page.waitForTimeout(400)

async function motion(
  target: Locator,
  action: () => Promise<void>,
  property: "height" | "opacity" | "left" | "top" | "scrollLeft",
) {
  await target.evaluate((node, property) => {
    const read = () =>
      property === "opacity"
        ? node.hasAttribute("hidden")
          ? 0
          : Number(getComputedStyle(node).opacity)
        : property === "scrollLeft"
          ? node.scrollLeft
          : node.getBoundingClientRect()[property]
    const frames: number[] = []
    const initial = performance.now()
    let changed: number | undefined
    Reflect.set(
      window,
      "collectionMotion",
      new Promise<number[]>((resolve) => {
        const sample = () => {
          const value = read()
          const now = performance.now()
          if (frames.at(-1) !== value) frames.push(value)
          if (frames.length > 1 && changed === undefined) changed = now
          if (
            (changed !== undefined && now - changed >= 460) ||
            now - initial >= 2500
          )
            resolve(frames)
          else requestAnimationFrame(sample)
        }
        sample()
      }),
    )
  }, property)
  await action()
  const values = (await target
    .page()
    .evaluate(
      async () => await Reflect.get(window, "collectionMotion"),
    )) as number[]
  const min = Math.min(...values)
  const max = Math.max(...values)
  assert.ok(
    max - min > (property === "opacity" ? 0.5 : 10),
    `No ${property} movement: ${values}`,
  )
  assert.ok(
    values.filter(
      (value) =>
        value > min + (max - min) * 0.01 && value < max - (max - min) * 0.01,
    ).length >= 2,
    `Missing intermediate ${property} frames: ${values}`,
  )
}

async function noOverflow(page: Page, element?: Locator) {
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
    "Story canvas exceeds the viewport width",
  )
  if (element) {
    const { x, width } = await bounds(element)
    assert.ok(
      x >= -1 && x + width <= page.viewportSize()!.width + 1,
      `Visible popup clipped: ${x} .. ${x + width}`,
    )
  }
}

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
  await page.mouse.move(width - 1, 639)
  await settle(page)
  return { page, host, errors }
}

const selected = (kind: string, values: string[]) =>
  values.filter(
    (value) =>
      !process.argv.some((arg) => arg.startsWith("--" + kind + "=")) ||
      process.argv.includes("--" + kind + "=" + value),
  )
let cases = 0
try {
  for (const framework of selected("framework", [
    "react",
    "vue",
    "solid",
    "svelte",
  ])) {
    for (const mode of selected("mode", ["default", "dark"])) {
      async function run(
        family: string,
        story: string,
        width: number,
        verify: (page: Page, host: Locator) => Promise<void>,
      ) {
        if (!selected("family", [family]).length) return
        const key = [framework, mode, family, story, width].join("-")
        const { page, host, errors } = await openStory(
          framework,
          mode,
          family,
          story,
          width,
        )
        try {
          await verify(page, host)
          await noOverflow(page)
          await page.screenshot({ path: join(output, key + ".png") })
          assert.deepEqual(errors, [], key)
          cases += 1
          console.log("PASS", key)
        } catch (error) {
          await page
            .screenshot({ path: join(output, key + "-failed.png") })
            .catch(() => {})
          throw new Error(key, { cause: error })
        } finally {
          await page.close()
        }
      }
      await run("menu", "default", 360, async (page, host) => {
        const trigger = part(host, "trigger"),
          content = part(host, "content"),
          positioner = part(host, "positioner")
        // Capture actual pointer-click open/close, measured from rendered opacity.
        await motion(content, () => trigger.click(), "opacity")
        const anchor = await bounds(trigger),
          panel = await bounds(content)
        assert.ok(
          Math.abs(panel.y - anchor.y - anchor.height - 12) <= 1,
          "Menu dropdown gap",
        )
        assert.ok(
          Math.abs(panel.x + panel.width / 2 - anchor.x - anchor.width / 2) <=
            1,
          "Menu centered under wider trigger",
        )
        assert.equal(await css(positioner, "width", "::before"), "10px")
        await noOverflow(page, content)
        const disabled = host.getByRole("menuitem", { name: "Archive" })
        const before = await css(disabled, "color")
        await disabled.hover()
        assert.equal(await css(disabled, "color"), before)
        await page.screenshot({
          path: join(output, `${framework}-${mode}-menu-open.png`),
        })
        await motion(content, () => page.keyboard.press("Escape"), "opacity")
        await content.waitFor({ state: "hidden" })
      })
      await run("navigationmenu", "default", 320, async (page, host) => {
        const trigger = part(host, "trigger"),
          content = part(host, "content")
        const start = await bounds(trigger)
        await motion(content, () => trigger.click(), "opacity")
        await noOverflow(page, content)
        assert.deepEqual(
          await bounds(trigger),
          start,
          "Navigation trigger moved",
        )
        await page.screenshot({
          path: join(output, `${framework}-${mode}-navigation-open.png`),
        })
        await motion(content, () => page.keyboard.press("Escape"), "opacity")
        await content.waitFor({ state: "hidden" })
      })
      for (const [story, axis] of [
        ["default", "left"],
        ["vertical", "top"],
      ] as const) {
        await run("tabs", story, 360, async (page, host) => {
          const tabs = host.getByRole("tab"),
            indicator = part(host, "indicator")
          await motion(indicator, () => tabs.nth(1).click(), axis)
          assert.equal(await tabs.nth(1).getAttribute("aria-selected"), "true")
          assert.equal(await tabs.nth(2).getAttribute("aria-disabled"), "true")
          const disabledColor = await css(tabs.nth(2), "color")
          await tabs.nth(2).hover()
          await settle(page)
          assert.equal(await css(tabs.nth(2), "color"), disabledColor)
        })
      }
      await run("tree", "default", 360, async (_page, host) => {
        const branch = part(host, "branch-content").first(),
          toggle = part(host, "branch-trigger").first()
        await motion(branch, () => toggle.click(), "height")
        await branch.waitFor({ state: "hidden" })
        await motion(branch, () => toggle.click(), "height")
        await branch.waitFor()
        const leaf = part(host, "item").first()
        await leaf.click()
        assert.equal(await leaf.getAttribute("aria-selected"), "true")
      })
      for (const story of ["first-page", "last-page"]) {
        await run("pagination", story, 360, async (page, host) => {
          const prev = part(host, "prev-trigger"),
            next = part(host, "next-trigger")
          assert.equal(await css(prev, "font-size"), "0px")
          assert.equal(await css(next, "font-size"), "0px")
          assert.equal(
            (await bounds(prev)).y,
            (await bounds(next)).y,
            "Pagination wraps on mobile",
          )
          const disabled = story === "first-page" ? prev : next,
            enabled = story === "first-page" ? next : prev
          const before = await css(disabled, "color")
          await disabled.hover()
          await settle(page)
          assert.equal(await css(disabled, "color"), before)
          await enabled.click()
          assert.equal(
            await host.locator("[aria-current=page]").textContent(),
            story === "first-page" ? "2" : "8",
          )
        })
      }
      await run("breadcrumbs", "default", 360, async (page, host) => {
        const link = host.getByRole("link", { name: "Workspace" })
        const before = await css(link, "color")
        await link.hover()
        await settle(page)
        assert.notEqual(await css(link, "color"), before)
        assert.equal(await host.locator("[aria-current=page]").count(), 1)
      })
      await run("carousel", "dots", 360, async (page, host) => {
        const next = part(host, "next-trigger"),
          group = part(host, "item-group")
        const indicators = part(host, "indicator")
        assert.equal(
          await part(host, "prev-trigger").getAttribute("aria-disabled"),
          "true",
        )
        assert.equal(
          await css(next, "color"),
          await css(part(host, "item").first(), "color"),
          "Arrow uses the contrasting slide text token",
        )
        assert.notEqual(
          await css(indicators.first(), "box-shadow", "::after"),
          "none",
        )
        await motion(group, () => next.click(), "scrollLeft")
        assert.equal(
          await indicators.nth(1).getAttribute("aria-current"),
          "true",
        )
        await motion(group, () => indicators.nth(2).click(), "scrollLeft")
        await settle(page)
        assert.equal(await next.getAttribute("aria-disabled"), "true")
      })
      await run("steps", "default", 360, async (page, host) => {
        const prev = part(host, "prev-trigger"),
          next = part(host, "next-trigger")
        const before = await css(prev, "color")
        await prev.hover()
        await settle(page)
        assert.equal(await css(prev, "color"), before)
        await next.click()
        assert.ok(
          (await host.locator("li[aria-current=step]").textContent())?.includes(
            "Preferences",
          ),
        )
        await prev.click()
        assert.ok(
          (await host.locator("li[aria-current=step]").textContent())?.includes(
            "Profile",
          ),
        )
      })
    }
  }
  assert.ok(cases > 0, "No collection scenarios matched the selected filters")
  console.log(
    `Element Plus real Storybook: ${cases} collection scenarios verified`,
  )
} finally {
  await browser.close()
}
