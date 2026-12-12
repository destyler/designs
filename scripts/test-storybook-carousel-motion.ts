/** Exercise the actual production Storybook under both presets. */
import assert from "node:assert/strict"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, firefox, webkit, type Page } from "playwright"

const root = resolve(process.env.STORYBOOK_DIST ?? "artifacts/storybook")
const browserName =
  process.argv.find((arg) => arg.startsWith("--browser="))?.slice(10) ??
  "chromium"
const engines = { chromium, firefox, webkit }
assert.ok(Object.hasOwn(engines, browserName))
const output = resolve("artifacts/storybook-carousel-motion", browserName)
const origin = "http://storybook-carousel-motion.test"
const mime: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
}
await mkdir(output, { recursive: true })
const browser = await engines[browserName as keyof typeof engines].launch({
  executablePath: process.env[browserName.toUpperCase() + "_PATH"] || undefined,
})
type MotionTrigger = HTMLButtonElement & {
  captureCarousel?: Promise<{
    duration?: number | string
    easing?: string
    frames: { from: number; to: number }[]
  }>
}
const results = []
try {
  async function open(page: Page, id: string, preset: string) {
    await page.goto(
      origin +
        "/iframe.html?id=" +
        id +
        "&viewMode=story&globals=readyPreset:" +
        preset +
        ";readyTheme:default",
    )
    await page
      .locator("[data-ready-story][data-status=ready] .rd-carousel")
      .waitFor()
    assert.equal(
      await page.locator("html").getAttribute("data-rd-preset"),
      preset,
    )
  }
  for (const framework of ["react", "vue", "svelte", "solid"])
    for (const preset of ["element-plus", "shadcn"])
      for (const reducedMotion of ["no-preference", "reduce"] as const) {
        const page = await browser.newPage({
          viewport: { width: 360, height: 720 },
          reducedMotion,
          hasTouch: browserName === "chromium",
        })
        const errors: string[] = []
        page.on("pageerror", (error) => errors.push(error.message))
        await page.route(origin + "/**", async (route) => {
          const file = resolve(
            root,
            "." + new URL(route.request().url()).pathname,
          )
          if (!file.startsWith(root + sep)) return route.abort()
          try {
            await route.fulfill({
              body: await readFile(file),
              contentType: mime[extname(file)] ?? "application/octet-stream",
            })
          } catch {
            await route.abort()
          }
        })
        try {
          const part = (part: string) =>
            page.locator('[data-scope="carousel"][data-part="' + part + '"]')
          const activeIndex = async (index: number) => {
            await part("indicator")
              .nth(index)
              .and(page.locator("[aria-current=true]"))
              .waitFor()
            assert.equal(
              await part("item").count(),
              3,
              "slides must not be cloned",
            )
            assert.equal(
              await part("item").and(page.locator(":not([inert])")).count(),
              1,
            )
            assert.equal(
              await part("item").nth(index).getAttribute("aria-hidden"),
              "false",
            )
            assert.equal(
              await part("item").nth(index).getAttribute("inert"),
              null,
            )
          }
          await open(page, framework + "-carousel--looping-transition", preset)
          assert.equal(
            await part("root").getAttribute("data-rd-motion"),
            "slide",
          )
          await activeIndex(0)
          const prev = part("prev-trigger")
          const next = part("next-trigger")
          assert.equal(await prev.getAttribute("aria-disabled"), "false")
          const cases = [
            { action: prev, from: 0, target: 2, sign: -1 },
            { action: next, from: 2, target: 0, sign: 1 },
            { action: next, from: 0, target: 1, sign: 1 },
          ]
          const records = []
          for (const { action, from, target, sign } of cases) {
            const track = part("item-group")
            const width = (await track.boundingBox())?.width
            assert.ok(width)
            // Observe in the page, beginning at the click itself. Waiting for
            // assertion/locator round-trips first can miss a short animation.
            await action.evaluate(
              (button, indices) => {
                const slides = button
                  .closest('[data-scope="carousel"][data-part="root"]')!
                  .querySelectorAll<HTMLElement>(
                    ':scope > [data-part="item-group"] > [data-part="item"]',
                  )
                const getX = (index: number) => {
                  const transform = getComputedStyle(slides[index]!).transform
                  return transform === "none"
                    ? 0
                    : new DOMMatrixReadOnly(transform).m41
                }
                const capture = async () => {
                  await new Promise(requestAnimationFrame)
                  const target = slides[indices.target]!
                  const effect = target.getAnimations()[0]?.effect
                  const timing = effect?.getTiming()
                  const frames = []
                  const started = performance.now()
                  do {
                    frames.push({
                      from: getX(indices.from),
                      to: getX(indices.target),
                    })
                    if (!target.getAnimations().length) break
                    await new Promise(requestAnimationFrame)
                  } while (performance.now() - started < 850)
                  return {
                    duration: timing?.duration,
                    easing: timing?.easing,
                    frames,
                  }
                }
                ;(button as MotionTrigger).captureCarousel = new Promise(
                  (resolve) => {
                    button.addEventListener("click", () => resolve(capture()), {
                      once: true,
                    })
                  },
                )
              },
              { from, target },
            )
            await action.click()
            await activeIndex(target)
            const pair = await action.evaluate(
              (button) => (button as MotionTrigger).captureCarousel!,
            )
            if (reducedMotion === "reduce") {
              assert.equal(pair.duration, undefined)
              assert.ok(
                pair.frames.every(({ from, to }) => from === 0 && to === 0),
              )
            } else {
              assert.equal(pair.duration, 400)
              assert.equal(pair.easing, "ease-in-out")
              assert.ok(
                pair.frames.some(
                  ({ from, to }) =>
                    sign * to > width * 0.1 &&
                    sign * to < width * 0.9 &&
                    sign * from < -width * 0.1 &&
                    sign * from > -width * 0.9,
                ),
                "both outgoing and incoming slides must translate in the expected direction",
              )
              assert.deepEqual(pair.frames.at(-1), { from: 0, to: 0 })
            }
            assert.equal(
              await part("item")
                .nth(from)
                .evaluate((item) => getComputedStyle(item).visibility),
              "hidden",
            )
            assert.equal(
              await track.evaluate((element) => element.scrollLeft),
              0,
            )
            records.push(pair)
          }
          await part("indicator").nth(1).focus()
          await page.keyboard.press("End")
          await activeIndex(2)
          await part("indicator").nth(2).and(page.locator(":focus")).waitFor()
          await page.keyboard.press("ArrowRight")
          await activeIndex(0)
          await part("indicator").nth(0).and(page.locator(":focus")).waitFor()
          await page.keyboard.press("ArrowLeft")
          await activeIndex(2)
          await part("indicator").nth(2).and(page.locator(":focus")).waitFor()
          await page.keyboard.press("Home")
          await activeIndex(0)
          if (browserName === "chromium") {
            const track = part("item-group")
            const rect = await track.boundingBox()
            assert.ok(rect)
            const cdp = await page.context().newCDPSession(page)
            const y = Math.round(rect.y + rect.height / 2)
            const x = Math.round(rect.x + rect.width * 0.7)
            await cdp.send("Input.dispatchTouchEvent", {
              type: "touchStart",
              touchPoints: [{ x, y }],
            })
            await cdp.send("Input.dispatchTouchEvent", {
              type: "touchMove",
              touchPoints: [{ x: x - 24, y }],
            })
            await cdp.send("Input.dispatchTouchEvent", {
              type: "touchMove",
              touchPoints: [{ x: x - 90, y }],
            })
            await cdp.send("Input.dispatchTouchEvent", {
              type: "touchEnd",
              touchPoints: [],
            })
            await activeIndex(1)
            await cdp.detach()
          }
          // Native mode remains the default, with the ordinary non-wrapping controls.
          await open(page, framework + "-carousel--dots", preset)
          assert.equal(await part("root").getAttribute("data-rd-motion"), null)
          assert.equal(await prev.getAttribute("aria-disabled"), "true")
          await next.click()
          await activeIndex(1)
          assert.deepEqual(errors, [])
          results.push({ framework, preset, reducedMotion, records })
          console.log("PASS", framework, preset, reducedMotion)
        } finally {
          await page.close()
        }
      }
} finally {
  await browser.close()
  await writeFile(
    resolve(output, "results.json"),
    JSON.stringify(results, null, 2),
  )
}
assert.equal(results.length, 16)
