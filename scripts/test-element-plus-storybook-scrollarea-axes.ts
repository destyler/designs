/**
 * Actual native ScrollArea axis behavior from built Storybook.
 * Core 0.3.7 has a known drag geometry and overflow-refresh gap; these
 * measurements are reported explicitly. --require-endpoints and
 * --require-overflow-refresh make the respective regressions strict for a
 * future Core release, or an isolated candidate build. No recipe compensates
 * for dependency behavior.
 */
import assert from "node:assert/strict"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, type Page, type Locator } from "playwright"

const built = resolve(
  process.env.SCROLLAREA_CORE_FIXTURE_DIR ??
    process.env.STORYBOOK_DIR ??
    "artifacts/storybook",
)
const fixture = Boolean(process.env.SCROLLAREA_CORE_FIXTURE_DIR)
const output = resolve("artifacts/element-plus-storybook-scrollarea-axes")
await mkdir(output, { recursive: true })
const origin = "http://scrollarea-axes.test"
const filter = (name: string, values: readonly string[]) =>
  values.filter((value) =>
    process.argv.some((arg) => arg.startsWith("--" + name + "="))
      ? process.argv.includes("--" + name + "=" + value)
      : true,
  )
const frameworks = filter("framework", ["react", "vue", "solid", "svelte"])
const themes = filter("theme", ["default", "dark"])
const widths = filter("width", ["360", "900"]).map(Number)
const strictEndpoints = process.argv.includes("--require-endpoints")
const strictOverflow = process.argv.includes("--require-overflow-refresh")
const near = (actual: number, expected: number, tolerance = 1) =>
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `Expected ${actual} near ${expected} ±${tolerance}`,
  )
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const results: unknown[] = []
const gaps: string[] = []
const route = async (page: Page) => {
  await page.route(origin + "/**", async (route) => {
    const path = resolve(built, "." + new URL(route.request().url()).pathname)
    if (!path.startsWith(built + sep)) return route.abort()
    try {
      await route.fulfill({
        status: 200,
        body: await readFile(path),
        contentType:
          {
            ".html": "text/html",
            ".js": "text/javascript",
            ".json": "application/json",
            ".css": "text/css",
            ".woff2": "font/woff2",
            ".svg": "image/svg+xml",
          }[extname(path)] ?? "application/octet-stream",
      })
    } catch {
      await route.abort()
    }
  })
}
type Axis = "vertical" | "horizontal"
const inspect = async (root: Locator, axis: Axis) =>
  root.evaluate((node, axis) => {
    const viewport = node.querySelector<HTMLElement>("[data-part=viewport]")!
    const bar = node.querySelector<HTMLElement>(
      `[data-part=scrollbar][data-orientation=${axis}]`,
    )!
    const thumb = bar.querySelector<HTMLElement>(
      `[data-part=thumb][data-orientation=${axis}]`,
    )!
    const track = bar.getBoundingClientRect()
    const handle = thumb.getBoundingClientRect()
    const vertical = axis === "vertical"
    return {
      track: track.toJSON(),
      handle: handle.toJSON(),
      travel: vertical
        ? track.height - handle.height
        : track.width - handle.width,
      endpoint: vertical
        ? track.bottom - handle.bottom
        : track.right - handle.right,
      position: vertical ? viewport.scrollTop : viewport.scrollLeft,
      other: vertical ? viewport.scrollLeft : viewport.scrollTop,
      max: vertical
        ? viewport.scrollHeight - viewport.clientHeight
        : viewport.scrollWidth - viewport.clientWidth,
      dragging: thumb.hasAttribute("data-dragging"),
      visible: !bar.hidden,
      ariaMax: Number(bar.getAttribute("aria-valuemax")),
      ariaNow: Number(bar.getAttribute("aria-valuenow")),
      opacity: getComputedStyle(bar).opacity,
      pointer: getComputedStyle(bar).pointerEvents,
      duration: getComputedStyle(bar).transitionDuration,
    }
  }, axis)

try {
  for (const framework of frameworks)
    for (const theme of themes)
      for (const width of widths) {
        const key = `${framework}-${theme}-${width}`
        console.log("Checking", key)
        const page = await browser.newPage({
          viewport: { width, height: 800 },
          reducedMotion: "no-preference",
        })
        const errors: string[] = []
        page.on("pageerror", (error) => errors.push(error.message))
        await route(page)
        const root = page.locator(
          '[data-scope="scroll-area"][data-part="root"]',
        )
        const viewport = root.locator("[data-part=viewport]")
        const child = root.locator("[data-demo-scroll-content]")
        const open = async (
          scenario: "Both" | "Horizontal" | "Default",
          preset = "element-plus",
        ) => {
          await page.mouse.move(width - 1, 790)
          if (fixture) {
            await page.goto(origin + "/index.html")
            await page.waitForFunction(
              () => typeof Reflect.get(window, "mountSample") === "function",
            )
            await page.evaluate(
              async ({ framework, scenario, theme }) => {
                document.documentElement.dataset.rdPreset = "element-plus"
                if (theme === "dark")
                  document.documentElement.classList.add("dark")
                await Reflect.get(window, "mountSample")(framework, scenario)
              },
              { framework, scenario, theme },
            )
          } else {
            await page.goto(
              origin +
                `/iframe.html?id=${framework}-scrollarea--${scenario.toLowerCase()}&viewMode=story&globals=readyPreset:${preset};readyTheme:${theme}`,
            )
            await page
              .locator("[data-ready-story][data-status=ready]")
              .waitFor()
          }
          await viewport.waitFor()
          if (scenario !== "Default") await child.waitFor()
          await page.waitForTimeout(100)
        }
        try {
          await open("Both")
          assert.equal(await root.locator("[data-part=scrollbar]").count(), 2)
          assert.equal(await root.locator("[data-part=thumb]").count(), 2)
          assert.equal(
            await root
              .locator("[data-part=thumb]")
              .evaluateAll(
                (nodes) => new Set(nodes.map((node) => node.id)).size,
              ),
            2,
            "Both axes must have distinct thumb IDs",
          )
          await root.locator("[data-part=corner]").waitFor()
          const geometry = await viewport.evaluate((node) => [
            node.clientWidth,
            node.clientHeight,
            node.scrollWidth,
            node.scrollHeight,
          ])
          assert.deepEqual(geometry, [200, 200, 400, 400])
          const hidden = await inspect(root, "vertical")
          assert.equal(hidden.opacity, "0")
          assert.equal(hidden.pointer, "none")
          await root.hover()
          await page.waitForTimeout(400)
          assert.equal((await inspect(root, "vertical")).opacity, "1")
          for (const axis of ["vertical", "horizontal"] as const) {
            await viewport.evaluate((node) => {
              node.scrollTop = 0
              node.scrollLeft = 0
            })
            await page.waitForTimeout(80)
            await root.hover()
            const before = await inspect(root, axis)
            near(before.max, 200)
            near(before.ariaMax, before.max)
            assert.ok(before.visible && before.travel > 0)
            const x = before.handle.x + before.handle.width / 2
            const y = before.handle.y + before.handle.height / 2
            await page.mouse.move(x, y)
            await page.mouse.down()
            await page.mouse.move(
              x + (axis === "horizontal" ? before.travel : 0),
              y + (axis === "vertical" ? before.travel : 0),
              { steps: 8 },
            )
            await page.waitForTimeout(80)
            const endpoint = await inspect(root, axis)
            assert.equal(endpoint.dragging, true)
            assert.equal(endpoint.other, 0)
            assert.ok(endpoint.position > 0)
            if (
              Math.abs(endpoint.position - endpoint.max) > 1 ||
              endpoint.endpoint > 1
            ) {
              gaps.push(
                `${key} ${axis}: measured travel ${before.travel}, position ${endpoint.position}/${endpoint.max}, thumb gap ${endpoint.endpoint}`,
              )
            }
            // Moving past either physical endpoint, even outside the root,
            // still reaches native max via pointer capture.
            await page.mouse.move(
              x + (axis === "horizontal" ? before.travel + 35 : -35),
              y + (axis === "vertical" ? before.travel + 35 : -35),
            )
            await page.waitForTimeout(160)
            const outside = await inspect(root, axis)
            near(outside.position, outside.max)
            near(outside.endpoint, 0)
            near(outside.ariaNow, outside.max)
            assert.equal(outside.other, 0)
            assert.equal(outside.dragging, true)
            assert.equal(outside.opacity, "1")
            await page.mouse.up()
            await page.mouse.move(width - 1, 790)
            await page.waitForTimeout(180)
            assert.equal((await inspect(root, axis)).dragging, false)
            assert.equal((await inspect(root, axis)).opacity, "0")
            await viewport.evaluate((node) => {
              node.scrollTop = 0
              node.scrollLeft = 0
            })
            await root.hover()
            await page.waitForTimeout(380)
            const track = (await inspect(root, axis)).track
            await page.mouse.click(
              track.x + track.width * (axis === "horizontal" ? 0.75 : 0.5),
              track.y + track.height * (axis === "vertical" ? 0.75 : 0.5),
            )
            await page.waitForTimeout(100)
            const click = await inspect(root, axis)
            assert.ok(click.position > 0 && click.position <= click.max)
            assert.equal(click.other, 0)
            results.push({ key, axis, before, endpoint, outside, click })
          }
          await page.mouse.move(width - 1, 790)
          await viewport.focus()
          await viewport.press("ArrowDown")
          await viewport.press("ArrowRight")
          await page.waitForTimeout(240)
          const keyboard = await viewport.evaluate((node) => ({
            top: node.scrollTop,
            left: node.scrollLeft,
          }))
          assert.ok(keyboard.top > 0 && keyboard.left > 0)
          await page.emulateMedia({ reducedMotion: "reduce" })
          await root.hover()
          assert.equal((await inspect(root, "vertical")).duration, "0s")
          // Change consumer CSS instead of mutating framework-owned inline props.
          // Vue legitimately reconstructs its slot vnode after scroll/resize.
          const consumerStyles = await page.addStyleTag({
            content: "/* consumer fixture */",
          })
          const resizeContent = async (declarations: string) =>
            consumerStyles.evaluate((node, declarations) => {
              node.textContent = `[data-demo-scroll-content] { ${declarations} }`
            }, declarations)
          await resizeContent(
            "width: 160px !important; height: 160px !important",
          )
          await page.waitForTimeout(150)
          assert.equal((await inspect(root, "vertical")).visible, false)
          assert.equal((await inspect(root, "horizontal")).visible, false)
          assert.equal(
            await root.locator("[data-part=corner]").isVisible(),
            false,
          )
          await resizeContent(
            "width: 400px !important; height: 400px !important",
          )
          await page.waitForTimeout(200)
          assert.equal((await inspect(root, "vertical")).visible, true)
          assert.equal((await inspect(root, "horizontal")).visible, true)
          await resizeContent(
            "width: 120px !important; height: 120px !important",
          )
          await page.waitForTimeout(160)
          // A descendant's width can change without changing either observed
          // box. Likewise transform-driven scroll overflow is not a box resize.
          await resizeContent(
            "width: 400px !important; height: 120px !important",
          )
          await page.waitForTimeout(160)
          const widthOnly = await inspect(root, "horizontal")
          assert.ok(widthOnly.max > 0)
          if (!widthOnly.visible || widthOnly.ariaMax !== widthOnly.max)
            gaps.push(
              `${key} width-only overflow: actual ${widthOnly.max}, ariaMax ${widthOnly.ariaMax}, visible ${widthOnly.visible}`,
            )
          const transformBase =
            "width: 120px !important; height: 120px !important; transform-origin: top left; transition: transform 80ms linear;"
          await resizeContent(transformBase)
          await page.waitForTimeout(100)
          await resizeContent(transformBase + "transform: scale(3);")
          await page.waitForTimeout(220)
          const transformed = await inspect(root, "horizontal")
          assert.ok(transformed.max > 0)
          if (!transformed.visible || transformed.ariaMax !== transformed.max)
            gaps.push(
              `${key} transformed overflow: actual ${transformed.max}, ariaMax ${transformed.ariaMax}, visible ${transformed.visible}`,
            )
          results.push({ key, widthOnly, transformed, keyboard })
          await open("Horizontal")
          assert.equal(await root.locator("[data-part=scrollbar]").count(), 1)
          assert.equal(
            await root
              .locator("[data-part=thumb][data-orientation=horizontal]")
              .count(),
            1,
          )
          await root.hover()
          const horizontal = await inspect(root, "horizontal")
          assert.ok(horizontal.visible && horizontal.max > 0)
          const x = horizontal.handle.x + horizontal.handle.width / 2
          const y = horizontal.handle.y + horizontal.handle.height / 2
          await page.mouse.move(x, y)
          await page.mouse.down()
          await page.mouse.move(x + horizontal.travel, y, { steps: 8 })
          await page.mouse.up()
          await page.waitForTimeout(100)
          near((await inspect(root, "horizontal")).position, horizontal.max)
          if (!fixture) {
            await open("Both", "shadcn")
            assert.equal(
              await root
                .locator("[data-part=thumb][data-orientation=horizontal]")
                .count(),
              1,
            )
            await open("Default")
            assert.equal(
              await root
                .locator("[data-part=scrollbar][data-orientation=vertical]")
                .count(),
              1,
            )
            assert.equal(
              await root
                .locator("[data-part=scrollbar][data-orientation=horizontal]")
                .count(),
              0,
            )
          }
          assert.deepEqual(errors, [])
        } finally {
          await page.close()
        }
      }
  // Touch remains visible and independent of hover.
  for (const framework of frameworks) {
    if (fixture) break
    const page = await browser.newPage({
      viewport: { width: 360, height: 800 },
      hasTouch: true,
      isMobile: true,
    })
    try {
      await route(page)
      await page.goto(
        origin +
          `/iframe.html?id=${framework}-scrollarea--both&viewMode=story&globals=readyPreset:element-plus`,
      )
      const root = page.locator('[data-scope="scroll-area"][data-part="root"]')
      await root.locator("[data-part=corner]").waitFor()
      for (const axis of ["vertical", "horizontal"] as const) {
        const bar = await inspect(root, axis)
        assert.equal(bar.opacity, "1")
        assert.equal(bar.pointer, "auto")
      }
    } finally {
      await page.close()
    }
  }
  await writeFile(
    resolve(output, "results.json"),
    JSON.stringify({ results, gaps }, null, 2),
  )
  console.log(
    "ScrollArea axis groups:",
    results.length,
    "Known dependency gaps:",
    gaps.length,
  )
  for (const gap of gaps) console.log(gap)
  if (strictEndpoints)
    assert.ok(
      !gaps.some((gap) => gap.includes("measured travel")),
      "Core thumb endpoint mismatch",
    )
  if (strictOverflow)
    assert.ok(
      !gaps.some((gap) => gap.includes("overflow:")),
      "Core overflow refresh mismatch",
    )
} finally {
  await browser.close()
}
