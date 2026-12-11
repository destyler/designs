/** Trusted mouse hold/release against the built native-framework Storybook. */
import assert from "node:assert/strict"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, firefox, webkit } from "playwright"

const root = resolve(process.env.STORYBOOK_DIST ?? "artifacts/storybook")
const engines = { chromium, firefox, webkit }
const requestedBrowser =
  process.argv.find((arg) => arg.startsWith("--browser="))?.slice(10) ??
  "chromium"
assert.ok(
  Object.hasOwn(engines, requestedBrowser),
  `Unknown browser ${requestedBrowser}`,
)
const browserName = requestedBrowser as keyof typeof engines
const output = resolve("artifacts/storybook-number-input-spin", browserName)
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
const browser = await engines[browserName].launch({
  executablePath: process.env[browserName.toUpperCase() + "_PATH"] || undefined,
})
const browserVersion = browser.version()
const cases = [
  "default",
  "long-press",
  "long-press-controlled-veto",
  "long-press-controlled-veto-min",
  "single-step",
] as const
const results: object[] = []
const failures: string[] = []
type RequestEvent = { value: string; timestamp: number }
try {
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    for (const preset of ["shadcn", "element-plus"]) {
      for (const story of cases) {
        const name = [framework, preset, story].join("/")
        const page = await browser.newPage({
          viewport: { width: 900, height: 840 },
        })
        page.setDefaultTimeout(10000)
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
          const vetoMax = story === "long-press-controlled-veto"
          const vetoMin = story === "long-press-controlled-veto-min"
          const veto = vetoMax || vetoMin
          const long = story === "long-press"
          const single = story === "single-step"
          const trigger = host.locator(
            vetoMax
              ? '[data-part="decrement-trigger"]'
              : '[data-part="increment-trigger"]',
          )
          const initial = Number(await input.inputValue())
          assert.equal(initial, vetoMax ? 10 : vetoMin ? 1 : 2)
          const requestLog = host.locator("[data-number-input-requests]")
          const requests = async (): Promise<RequestEvent[]> =>
            JSON.parse(
              (await requestLog.getAttribute("data-number-input-requests"))!,
            )
          if (veto)
            assert.deepEqual(
              await requests(),
              [],
              "No requests before user input",
            )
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
                if (event.isTrusted) {
                  started = performance.now()
                  Object.assign(window, { spinStart: started })
                }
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
          let heldRequests: RequestEvent[] = []
          let spinStartedAt: number | undefined
          if (veto) {
            // Observe actual callback requests. An unchanged controlled value
            // alone cannot prove either valid direction or continued repeat.
            await page.waitForFunction(
              () =>
                JSON.parse(
                  document.querySelector<HTMLElement>(
                    "[data-number-input-requests]",
                  )!.dataset.numberInputRequests!,
                ).length >= 1,
            )
            assert.equal(
              (await requests())[0].value,
              String(initial + (vetoMax ? -1 : 1)),
            )
            await page.waitForTimeout(450)
            assert.equal(
              (await requests()).length,
              1,
              "Vetoed hold does not repeat early",
            )
            assert.equal(Number(await input.inputValue()), initial)
            await page.waitForFunction(
              () =>
                JSON.parse(
                  document.querySelector<HTMLElement>(
                    "[data-number-input-requests]",
                  )!.dataset.numberInputRequests!,
                ).length >= 3,
            )
            heldRequests = await requests()
            assert.equal(Number(await input.inputValue()), initial)
            const directionValue = String(initial + (vetoMax ? -1 : 1))
            assert.ok(
              heldRequests.every((request) => request.value === directionValue),
              "Every repeat requests exactly one valid step from the controlled boundary",
            )
            const spinStart = await page.evaluate(
              () => Reflect.get(window, "spinStart") as number,
            )
            assert.ok(spinStart > 0, "Pointer start was trusted")
            spinStartedAt = spinStart
            assert.ok(
              heldRequests[0].timestamp - spinStart >= 0 &&
                heldRequests[0].timestamp - spinStart < 300,
              "Immediate request",
            )
            assert.ok(
              heldRequests[1].timestamp - spinStart >= 620 &&
                heldRequests[1].timestamp - spinStart < 1300,
              "First 600+100ms callback repeat",
            )
            assert.ok(
              heldRequests[2].timestamp - heldRequests[1].timestamp >= 50 &&
                heldRequests[2].timestamp - heldRequests[1].timestamp < 400,
              "100ms callback interval",
            )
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
          const releasedRequests = veto ? await requests() : []
          await page.waitForTimeout(350)
          if (veto) {
            assert.equal(
              Number(released),
              initial,
              "Consumer veto preserves controlled value",
            )
            // Check count immediately after trusted release, not pre-release
            // snapshots where another callback can race the automation.
            assert.deepEqual(
              await requests(),
              releasedRequests,
              "No callbacks after pointer release",
            )
            assert.ok(releasedRequests.length >= heldRequests.length)
            const directionValue = String(initial + (vetoMax ? -1 : 1))
            assert.ok(
              releasedRequests.every(
                (request) => request.value === directionValue,
              ),
            )
          }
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
          let unmountRequestCount: number | undefined
          if (veto) {
            // Start another trusted hold, including repeated callback requests,
            // then detach the actual native consumer while the interval is active.
            const again = await trigger.boundingBox()
            assert.ok(again)
            await page.mouse.move(
              again.x + again.width / 2,
              again.y + again.height / 2,
            )
            await page.mouse.down()
            await page.waitForFunction(
              (expected) =>
                JSON.parse(
                  document.querySelector<HTMLElement>(
                    "[data-number-input-requests]",
                  )!.dataset.numberInputRequests!,
                ).length >= expected,
              releasedRequests.length + 3,
            )
            unmountRequestCount = await host.evaluate((node) => {
              const output = node.querySelector<HTMLElement>(
                "[data-number-input-requests]",
              )!
              Reflect.set(window, "detachedSpinLog", output)
              node.remove()
              return JSON.parse(output.dataset.numberInputRequests!)
                .length as number
            })
            await host.waitFor({ state: "detached" })
            await page.waitForTimeout(350)
            await page.mouse.up()
            await page.waitForTimeout(150)
            const detachedCount = await page.evaluate(
              () =>
                JSON.parse(
                  Reflect.get(window, "detachedSpinLog").dataset
                    .numberInputRequests,
                ).length as number,
            )
            assert.equal(
              detachedCount,
              unmountRequestCount,
              "No callbacks after unmount during an active repeat",
            )
          }
          assert.deepEqual(errors, [])
          results.push({
            case: name,
            released,
            events,
            spinStartedAt,
            requests: releasedRequests.map((request) => ({
              ...request,
              elapsed: request.timestamp - spinStartedAt!,
            })),
            unmountRequestCount,
          })
          console.log(
            "PASS",
            browserName,
            name,
            released,
            JSON.stringify(veto ? releasedRequests : events),
          )
        } catch (error) {
          const message = `${name}: ${String(error)}`
          failures.push(message)
          console.error("FAIL", browserName, message)
          await page
            .screenshot({
              path: resolve(output, name.replaceAll("/", "-") + ".png"),
            })
            .catch(() => {})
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
    JSON.stringify(
      { browser: browserName, browserVersion, results, failures },
      null,
      2,
    ),
  )
}
assert.deepEqual(failures, [])
assert.equal(results.length, 40)
