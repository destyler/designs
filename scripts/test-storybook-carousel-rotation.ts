/** Exercise the actual production Storybook under both presets with a deterministic clock. */
import assert from "node:assert/strict"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, firefox, webkit } from "playwright"

const root = resolve(process.env.STORYBOOK_DIST ?? "artifacts/storybook")
const browserName =
  process.argv.find((arg) => arg.startsWith("--browser="))?.slice(10) ??
  "chromium"
const engines = { chromium, firefox, webkit }
assert.ok(Object.hasOwn(engines, browserName))
const output = resolve("artifacts/storybook-carousel-rotation", browserName)
const origin = "http://storybook-carousel-rotation.test"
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
const results: string[] = []
try {
  for (const framework of ["react", "vue", "svelte", "solid"])
    for (const preset of ["element-plus", "shadcn"]) {
      const page = await browser.newPage({
        viewport: { width: 480, height: 680 },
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
      const part = (name: string) =>
        page.locator(`.rd-carousel [data-part="${name}"]`)
      const carousel = page.locator(".rd-carousel")
      const active = async (index: number) => {
        const current = part("indicator")
          .nth(index)
          .and(page.locator("[aria-current=true]"))
        await current.waitFor({ timeout: 4500 }).catch((error: unknown) => {
          throw new Error(
            `${framework}/${preset}, expected slide ${index + 1}`,
            { cause: error },
          )
        })
      }
      const rotation = part("rotation-trigger")
      const next = part("next-trigger")
      const prev = part("prev-trigger")
      const dots = part("indicator")
      const status = carousel.getByRole("status")
      const outside = async () => page.mouse.move(1, 1)
      async function open(story: string, canRotate = true) {
        await outside()
        await page.goto(
          `${origin}/iframe.html?id=${framework}-carousel--${story}&viewMode=story&globals=readyPreset:${preset};readyTheme:default`,
        )
        if (canRotate) await rotation.waitFor()
        else await dots.first().waitFor()
        assert.equal(
          await page.locator("html").getAttribute("data-rd-preset"),
          preset,
        )
      }
      // Install before mount. Pause at one explicit wall clock point so hover and
      // mouse actions cannot consume a variable part of the timer budget.
      await page.clock.install({ time: new Date("2026-12-13T00:00:00Z") })
      await page.clock.pauseAt(new Date("2026-12-13T00:01:00Z"))
      try {
        await open("element-plus-autoplay")
        assert.match(await rotation.innerText(), /Pause/)
        await active(0)
        await carousel.hover()
        await page.clock.fastForward(6000)
        await active(0)
        await outside()
        await page.clock.fastForward(2999)
        await active(0)
        await page.clock.runFor(5)
        await active(1)
        assert.match(await status.innerText(), /Slide 1 of 3/)
        await page.clock.fastForward(3000)
        await active(2)
        await page.clock.fastForward(3000)
        await active(0)
        await dots.nth(2).hover()
        await active(2)
        assert.match(await status.innerText(), /Slide 3 of 3/)
        await rotation.focus()
        await outside()
        await page.clock.fastForward(9000)
        await active(2)
        assert.match(await rotation.innerText(), /Start/)
        await rotation.press("Enter")
        await page.clock.fastForward(3000)
        await active(0)
        results.push(
          `${framework}/${preset}: hover, full restart, wrap, silent ticks, keyboard pause and restart`,
        )

        // Keep real clock time paused across each story. Dispatching the arrow
        // resets independently of focus, then hover must not reset the timer.
        await open("autoplay-without-hover-pause")
        await next.dispatchEvent("click")
        await active(1)
        await page.clock.fastForward(2000)
        await dots.nth(0).hover()
        await active(0)
        await page.clock.fastForward(1000)
        await active(1)
        await page.clock.fastForward(2000)
        await next.dispatchEvent("click")
        await active(2)
        await page.clock.fastForward(2999)
        await active(2)
        await page.clock.runFor(5)
        await active(0)
        results.push(
          `${framework}/${preset}: hover without pause and arrow timer reset`,
        )

        await open("throttled-navigation", false)
        await next.click()
        await active(1)
        await next.click()
        await next.click()
        await active(1)
        await page.clock.runFor(300)
        await active(2)
        // After an idle interval, a fresh gesture leads immediately even
        // when the previous burst has just delivered its trailing target.
        await prev.click()
        await active(1)
        await page.clock.runFor(300)
        await next.click()
        await active(2)
        await next.click()
        await prev.click()
        await active(2)
        await page.clock.runFor(300)
        await active(1)
        await outside()
        await dots.nth(0).hover()
        await active(0)
        await dots.nth(1).hover()
        await dots.nth(2).hover()
        await active(0)
        await page.clock.runFor(300)
        await active(2)
        await prev.press("Enter")
        await active(1)
        results.push(
          `${framework}/${preset}: absolute trailing arrow and hover targets; keyboard bypass`,
        )

        await open("disabled-autoplay", false)
        assert.equal(await rotation.count(), 0)
        await outside()
        await page.clock.runFor(9000)
        await active(0)
        await next.click()
        await active(1)
        results.push(
          `${framework}/${preset}: zero interval stops rotation without disabling manual navigation`,
        )

        await page.emulateMedia({ reducedMotion: "reduce" })
        await open("element-plus-autoplay")
        assert.match(await rotation.innerText(), /Start/)
        await page.clock.fastForward(9000)
        await active(0)
        results.push(`${framework}/${preset}: reduced-motion starts paused`)
        assert.deepEqual(errors, [])
      } finally {
        await page.close()
      }
    }
} finally {
  await browser.close()
}
await writeFile(
  resolve(output, "results.json"),
  JSON.stringify(results, null, 2),
)
console.log(`${browserName}: ${results.length} Carousel rotation cases passed`)
