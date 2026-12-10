import assert from "node:assert/strict"
import { mkdir, readFile, realpath, writeFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, webkit, firefox } from "playwright"

const root = await realpath(process.env.STORYBOOK_DIR ?? "artifacts/storybook")
const browserName =
  process.argv.find((arg) => arg.startsWith("--browser="))?.slice(10) ??
  "chromium"
const engines = { chromium, webkit, firefox }
const executablePath = process.env[browserName.toUpperCase() + "_PATH"]
const browser = await engines[browserName].launch({
  ...(executablePath ? { executablePath } : {}),
})
const output = resolve("artifacts/color-picker-storybook", browserName)
await mkdir(output, { recursive: true })
const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
}
const origin = "http://127.0.0.1:8765"
const failures: string[] = []
const results = []
const filter = (axis: string, value: string | number) =>
  !process.argv.some((arg) => arg.startsWith("--" + axis + "=")) ||
  process.argv.includes("--" + axis + "=" + value)
try {
  for (const framework of ["react", "vue", "solid", "svelte"])
    for (const preset of ["element-plus", "shadcn"])
      for (const theme of ["default", "dark"])
        for (const width of [320, 900]) {
          if (
            !filter("framework", framework) ||
            !filter("preset", preset) ||
            !filter("theme", theme) ||
            !filter("width", width)
          )
            continue
          const key = [framework, preset, theme, width].join("-")
          const page = await browser.newPage({
            viewport: { width, height: 700 },
            reducedMotion: "reduce",
          })
          page.setDefaultTimeout(8000)
          await page.route(origin + "/**", async (route) => {
            try {
              const file = await realpath(
                resolve(root, "." + new URL(route.request().url()).pathname),
              )
              if (!file.startsWith(root + sep)) throw Error("outside build")
              await route.fulfill({
                body: await readFile(file),
                contentType: mime[extname(file)] ?? "application/octet-stream",
              })
            } catch {
              await route.abort()
            }
          })
          const part = (name: string) =>
            page.locator(`[data-scope="color-picker"][data-part="${name}"]`)
          const input = page.locator(".rd-color-hex")
          const go = (story: string) =>
            page.goto(
              `${origin}/iframe.html?id=${framework}-colorpicker--${story}&viewMode=story&globals=readyPreset:${preset};readyTheme:${theme}`,
            )
          const open = async () => {
            await part("trigger").click()
            await part("content").waitFor()
            await page.waitForFunction(() =>
              document.activeElement?.matches(".rd-color-hex"),
            )
          }
          const close = async () => {
            await input.press("Escape")
            await part("content").waitFor({ state: "hidden" })
            await page.waitForFunction(() =>
              document.activeElement?.matches(
                '[data-scope="color-picker"][data-part="trigger"]',
              ),
            )
          }
          const checkBounds = async () => {
            const box = await part("content").boundingBox()
            assert.ok(
              box && box.x >= -1 && box.x + box.width <= width + 1,
              "popup overflow",
            )
            assert.ok(
              await page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth + 1,
              ),
            )
          }
          try {
            await go("default")
            await part("trigger").waitFor()
            await part("content").waitFor({ state: "hidden" })
            const trigger = await part("trigger").boundingBox()
            assert.ok(
              trigger &&
                Math.abs(trigger.height - trigger.width) <= 0.5 &&
                Math.abs(trigger.width - 32) <= 0.5,
              `trigger must be 32 × 32 CSS pixels: ${JSON.stringify(trigger)}`,
            )
            await open()
            await checkBounds()
            const area = await part("area").boundingBox()
            const hue = await page
              .locator('[data-part="channel-slider"][data-channel="hue"]')
              .boundingBox()
            assert.ok(
              area &&
                hue &&
                area.height === 180 &&
                hue.height === 180 &&
                hue.width === 12,
            )
            if (width === 900 && preset === "element-plus")
              assert.equal(area.width, 280)
            assert.equal(await input.inputValue(), "#409EFF")
            await page.screenshot({ path: resolve(output, key + "-open.png") })
            const hueTrack = page.locator(
              '[data-part="channel-slider-track"][data-channel="hue"]',
            )
            const gradient = await hueTrack.evaluate(
              (node) => getComputedStyle(node).backgroundImage,
            )
            assert.ok(!gradient.includes("to top"), gradient)
            assert.ok(
              gradient.indexOf("rgb(255, 255, 0)") >= 0 &&
                gradient.indexOf("rgb(255, 255, 0)") <
                  gradient.indexOf("rgb(255, 0, 255)"),
              "vertical hue palette must run red → yellow → green → cyan → blue → magenta",
            )
            await page.mouse.click(
              hue.x + hue.width / 2,
              hue.y + hue.height / 6,
            )
            await page.waitForFunction(() => {
              const thumb = document.querySelector(
                '[data-part="channel-slider-thumb"][data-channel="hue"]',
              )
              const value = Number(thumb?.getAttribute("aria-valuenow"))
              return value >= 53 && value <= 68
            })
            await page.mouse.click(
              area.x + area.width * 0.45,
              area.y + area.height * 0.5,
            )
            await page.waitForFunction(
              () =>
                document.querySelector<HTMLInputElement>(".rd-color-hex")
                  ?.value !== "#409EFF",
            )
            const color = await input.inputValue()
            assert.match(color, /^#[0-9A-F]{6}$/)
            await close()
            await open()
            assert.equal(
              await input.inputValue(),
              "#409EFF",
              "cancel did not rollback",
            )
            await input.fill("#AA00BB")
            await input.press("Enter")
            await page.mouse.click(2, 2)
            await part("content").waitFor({ state: "hidden" })
            await open()
            assert.equal(
              await input.inputValue(),
              "#409EFF",
              "outside click did not rollback",
            )
            await input.fill("#123456")
            await input.press("Enter")
            await page.getByRole("button", { name: "OK", exact: true }).click()
            await part("content").waitFor({ state: "hidden" })
            await open()
            assert.equal(
              await input.inputValue(),
              "#123456",
              "confirm not committed",
            )
            await page
              .getByRole("button", { name: "Clear", exact: true })
              .click()
            await part("content").waitFor({ state: "hidden" })
            assert.ok(
              (await part("swatch").getAttribute("data-empty")) !== null,
            )
            await open()
            assert.equal(await input.inputValue(), "")
            await close()
            await go("predefined")
            await open()
            await page
              .getByRole("button", { name: "Select #7C3AED", exact: true })
              .click()
            assert.equal(await input.inputValue(), "#7C3AED")
            await close()
            await open()
            assert.equal(
              await input.inputValue(),
              "#2563EB",
              "preset cancellation failed",
            )
            await close()
            await go("transparency")
            await open()
            const alpha = page.locator(
              '[data-part="channel-slider"][data-channel="alpha"]',
            )
            const ab = await alpha.boundingBox()
            assert.ok(ab && ab.height === 12)
            await page.mouse.click(ab.x + ab.width * 0.4, ab.y + 6)
            await page.waitForFunction(
              () =>
                document.querySelector<HTMLInputElement>(".rd-color-hex")
                  ?.value !== "#27AE60CC",
            )
            assert.match(await input.inputValue(), /^#[0-9A-F]{8}$/)
            await checkBounds()
            await close()
            await go("disabled")
            assert.ok(await part("trigger").isDisabled())
            await part("content").waitFor({ state: "hidden" })
            if (
              preset === "element-plus" &&
              theme === "dark" &&
              width === 900
            ) {
              await page.emulateMedia({ reducedMotion: "no-preference" })
              await go("default")
              await part("trigger").waitFor()
              const sample = async () =>
                page.evaluate(() => {
                  const state = { running: true, values: [] as number[] }
                  Reflect.set(window, "colorPickerMotion", state)
                  function frame() {
                    const panel = document.querySelector<HTMLElement>(
                      '[data-scope="color-picker"][data-part="content"]',
                    )
                    if (panel && !panel.hidden)
                      state.values.push(Number(getComputedStyle(panel).opacity))
                    if (state.running) requestAnimationFrame(frame)
                  }
                  frame()
                })
              const finish = async () =>
                page.evaluate(() => {
                  const state = Reflect.get(window, "colorPickerMotion")
                  state.running = false
                  return new Set(
                    state.values.filter(
                      (value: number) => value > 0.01 && value < 0.99,
                    ),
                  ).size
                })
              await sample()
              await open()
              await page.waitForTimeout(350)
              assert.ok(
                (await finish()) >= 3,
                "opening must paint intermediate motion frames",
              )
              await sample()
              await close()
              assert.ok(
                (await finish()) >= 3,
                "closing must paint intermediate motion frames",
              )
            }
            results.push({ key, trigger, area, hue })
            console.log(key, "PASS")
          } catch (error) {
            failures.push(key + ": " + error)
            console.error(key, error)
            await page
              .screenshot({ path: resolve(output, key + "-failure.png") })
              .catch(() => {})
          } finally {
            await page.close()
          }
        }
} finally {
  await browser.close()
  await writeFile(
    resolve(output, "results.json"),
    JSON.stringify({ results, failures }, null, 2),
  )
}
assert.deepEqual(failures, [])
if (!process.argv.some((arg) => /^--(framework|preset|theme|width)=/.test(arg)))
  assert.equal(results.length, 32)
