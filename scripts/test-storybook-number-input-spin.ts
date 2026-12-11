/** Trusted mouse hold/release against the built native-framework Storybook. */
import assert from "node:assert/strict"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium } from "playwright"

const root = resolve(process.env.STORYBOOK_DIST ?? "artifacts/storybook")
const output = resolve("artifacts/storybook-number-input-spin")
await mkdir(output, { recursive: true })
const origin = "http://storybook-number-input-spin.test"
const mime: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
}
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const cases = [
  "default",
  "long-press",
  "long-press-controlled-veto",
  "single-step",
] as const
const results: object[] = []
try {
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    for (const preset of ["shadcn", "element-plus"]) {
      for (const story of cases) {
        const name = [framework, preset, story].join("/")
        const page = await browser.newPage({
          viewport: { width: 900, height: 840 },
        })
        const errors: string[] = []
        page.on("pageerror", (error) => errors.push(error.message))
        try {
          await page.route(origin + "/**", async (route) => {
            const path = resolve(
              root,
              "." + new URL(route.request().url()).pathname,
            )
            if (!path.startsWith(root + sep)) return route.abort()
            try {
              await route.fulfill({
                status: 200,
                body: await readFile(path),
                contentType: mime[extname(path)] ?? "application/octet-stream",
              })
            } catch {
              await route.abort()
            }
          })
          await page.goto(
            origin +
              "/iframe.html?id=" +
              framework +
              "-numberinput--" +
              story +
              "&viewMode=story&globals=readyPreset:" +
              preset +
              ";readyTheme:default",
          )
          const host = page.locator('[data-ready-story][data-status="ready"]')
          const input = host.getByRole("spinbutton")
          await input.waitFor()
          assert.equal(
            await page.locator("html").getAttribute("data-rd-preset"),
            preset,
          )
          const veto = story === "long-press-controlled-veto"
          const long = story === "long-press"
          const single = story === "single-step"
          const trigger = host.locator(
            veto
              ? '[data-part="decrement-trigger"]'
              : '[data-part="increment-trigger"]',
          )
          const initial = Number(await input.inputValue())
          assert.equal(initial, veto ? 10 : 2)
          assert.equal(await trigger.isEnabled(), true)
          const box = await trigger.boundingBox()
          assert.ok(box)
          await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
          await page.evaluate(() => {
            const el = document.querySelector<HTMLInputElement>(
              '[data-ready-story] [role="spinbutton"]',
            )!
            const events: Array<{ value: string; elapsed: number }> = []
            let started = 0
            let previous = el.value
            document.addEventListener(
              "pointerdown",
              (event) => {
                if (event.isTrusted) started = performance.now()
              },
              { capture: true, once: true },
            )
            function observe() {
              if (el.value !== previous) {
                previous = el.value
                events.push({
                  value: previous,
                  elapsed: performance.now() - started,
                })
              }
              requestAnimationFrame(observe)
            }
            requestAnimationFrame(observe)
            Object.assign(window, { spinEvents: events })
          })
          await page.mouse.down()
          if (veto) {
            await page.waitForTimeout(850)
            assert.equal(Number(await input.inputValue()), initial)
          } else {
            await page.waitForFunction(
              (expected) =>
                Number(
                  document.querySelector<HTMLInputElement>(
                    '[data-ready-story] [role="spinbutton"]',
                  )?.value,
                ) === expected,
              initial + 1,
            )
            if (long) {
              await page.mouse.move(5, 5)
              await page.waitForTimeout(450)
              assert.equal(
                Number(await input.inputValue()),
                initial + 1,
                "No early repeat",
              )
              await page.waitForFunction(
                (expected) =>
                  Number(
                    document.querySelector<HTMLInputElement>(
                      '[data-ready-story] [role="spinbutton"]',
                    )?.value,
                  ) >= expected,
                initial + 3,
              )
            } else if (single) {
              await page.waitForTimeout(850)
              assert.equal(Number(await input.inputValue()), initial + 1)
            } else {
              await page.waitForFunction(
                (expected) =>
                  Number(
                    document.querySelector<HTMLInputElement>(
                      '[data-ready-story] [role="spinbutton"]',
                    )?.value,
                  ) >= expected,
                initial + 2,
              )
              await page.mouse.move(5, 5)
              const stopped = await input.inputValue()
              await page.waitForTimeout(400)
              assert.equal(
                await input.inputValue(),
                stopped,
                "Default leave stops repeats",
              )
            }
          }
          await page.mouse.up()
          const released = await input.inputValue()
          await page.waitForTimeout(350)
          assert.equal(
            await input.inputValue(),
            released,
            "Pointer release stops repeats",
          )
          const events = await page.evaluate(
            () =>
              (
                window as unknown as {
                  spinEvents: Array<{ value: string; elapsed: number }>
                }
              ).spinEvents,
          )
          if (long) {
            assert.ok(events.length >= 3, "Immediate and two repeats observed")
            assert.ok(
              events[1].elapsed >= 620 && events[1].elapsed < 1300,
              "First 600+100ms repeat",
            )
            assert.ok(
              events[2].elapsed - events[1].elapsed >= 50 &&
                events[2].elapsed - events[1].elapsed < 400,
              "100ms interval",
            )
          } else if (!single && !veto) {
            assert.ok(events.length >= 2, "Default repeat observed")
            assert.ok(
              events[1].elapsed >= 270 && events[1].elapsed < 800,
              "Default 300+50ms repeat",
            )
          }
          assert.deepEqual(errors, [])
          results.push({ case: name, released, events })
          console.log("PASS", name, released, JSON.stringify(events))
        } finally {
          await page.close()
        }
      }
    }
  }
} finally {
  await browser.close()
  await writeFile(
    resolve(output, "results.json"),
    JSON.stringify(results, null, 2),
  )
}
assert.equal(results.length, 32)
