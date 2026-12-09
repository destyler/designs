/** User-facing static Storybook: real pointer/keyboard actions and painted motion.
 * Unlike the independent source fixture, this runs the shipped native story.
 */
import assert from "node:assert/strict"
import { mkdir, readFile, realpath } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, type Locator, type Page } from "playwright"

const storybook = await realpath(
  process.argv.find((arg) => arg.startsWith("--storybook-dir="))?.slice(16) ??
    "artifacts/storybook",
)
const output = resolve("artifacts/storybook-element-plus-overlays")
await mkdir(output, { recursive: true })
const origin = "http://127.0.0.1:8765"
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
}
const families = {
  dialog: ["Review settings", '[data-scope="dialog"][data-part="content"]'],
  popover: [
    "Notification settings",
    '[data-scope="popover"][data-part="content"]',
  ],
  tooltip: ["Archive", '[data-scope="tooltip"][data-part="content"]'],
  hovercard: [
    "Studio workspace",
    '[data-scope="hover-card"][data-part="content"]',
  ],
  toast: ["Show notification", '[data-scope="toast"][data-part="root"]'],
  tour: ["Start workspace tour", "dialog"],
  floatingpanel: [
    "Open notes",
    '[data-scope="floating-panel"][data-part="content"]',
  ],
  collapsible: [
    "Advanced settings",
    '[data-scope="collapsible"][data-part="content"]',
  ],
} as const
const selected = Object.keys(families).filter(
  (family) =>
    !process.argv.some((arg) => arg.startsWith("--family=")) ||
    process.argv.includes("--family=" + family),
) as (keyof typeof families)[]
function filtered<T extends string | number>(axis: string, values: T[]): T[] {
  const prefix = "--" + axis + "="
  const requested = process.argv.filter((arg) => arg.startsWith(prefix))
  return requested.length
    ? values.filter((value) => requested.includes(prefix + value))
    : values
}
const frameworks = filtered("framework", ["react", "vue", "solid", "svelte"])
type Frame = { opacity: number; x: number; height: number; visible: boolean }
async function startSample(page: Page, selector: string) {
  await page.evaluate((selector) => {
    const frames: Frame[] = []
    const state = { active: true, frames }
    Reflect.set(window, "overlayMotion", state)
    function sample() {
      const element = document.querySelector<HTMLElement>(selector)
      const css = element && getComputedStyle(element)
      state.frames.push({
        opacity: Number(css?.opacity ?? 0),
        x: element?.getBoundingClientRect().x ?? 0,
        height: element?.getBoundingClientRect().height ?? 0,
        visible: Boolean(element && css?.display !== "none" && !element.hidden),
      })
      if (state.active) requestAnimationFrame(sample)
    }
    sample()
  }, selector)
}
async function stopSample(page: Page) {
  return await page.evaluate(() => {
    const state = Reflect.get(window, "overlayMotion") as {
      active: boolean
      frames: Frame[]
    }
    state.active = false
    return state.frames
  })
}
function intermediate(frames: Frame[], family: string, entering = false) {
  if (family === "toast" && entering) {
    const visible = frames.filter((frame) => frame.visible)
    const positions = new Set(visible.map((frame) => Math.round(frame.x)))
    assert.ok(
      visible.every((frame) => frame.opacity === 1),
      "Theme Chalk notification slides in without fading",
    )
    return positions.size - 2
  }
  const max = Math.max(...frames.map((frame) => frame.height))
  return new Set(
    frames
      .filter(
        (frame) =>
          frame.visible &&
          (family === "collapsible"
            ? frame.height > 2 && frame.height < max - 2
            : frame.opacity > 0.01 && frame.opacity < 0.99),
      )
      .map((frame) =>
        family === "collapsible" ? frame.height : frame.opacity,
      ),
  ).size
}
async function assertBounds(panel: Locator, width: number, label: string) {
  const box = (await panel.boundingBox())!
  assert.ok(
    box.x >= -1 && box.x + box.width <= width + 1,
    label + " overflows horizontally",
  )
}
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
let groups = 0
try {
  for (const theme of filtered("theme", ["default", "dark"]))
    for (const width of filtered("width", [360, 900]))
      for (const framework of frameworks) {
        for (const family of selected) {
          const label = [theme, width, framework, family].join("-")
          const [name, selector] = families[family]
          const page = await browser.newPage({
            viewport: { width, height: 640 },
            reducedMotion: "no-preference",
          })
          const errors: string[] = []
          page.on("pageerror", (error) => errors.push(error.message))
          await page.route(origin + "/**", async (route) => {
            try {
              const url = new URL(route.request().url())
              const file = await realpath(
                resolve(storybook, "." + url.pathname),
              )
              if (!file.startsWith(storybook + sep)) return await route.abort()
              await route.fulfill({
                body: await readFile(file),
                contentType: mime[extname(file)] ?? "application/octet-stream",
              })
            } catch {
              await route.abort()
            }
          })
          page.setDefaultTimeout(8000)
          try {
            await page.goto(
              origin +
                "/iframe.html?id=" +
                framework +
                "-" +
                family +
                "--default&viewMode=story&globals=readyPreset:element-plus;readyTheme:" +
                theme,
            )
            const trigger = page.getByRole(
              family === "hovercard" ? "link" : "button",
              { name, exact: true },
            )
            const panel = page.locator(selector).first()
            await trigger.waitFor()
            assert.equal(
              await page.locator("html").getAttribute("data-rd-preset"),
              "element-plus",
            )
            assert.equal(
              await page.locator("html").getAttribute("data-rd-theme"),
              theme,
            )
            await page.mouse.move(2, 2)
            // Allow the real native mount to attach its pointer/focus handlers.
            await page.waitForTimeout(100)
            await startSample(page, selector)
            if (family === "tooltip" || family === "hovercard")
              await trigger.hover()
            else await trigger.click()
            await panel.waitFor({ state: "visible" })
            await page.waitForTimeout(400)
            assert.ok(
              intermediate(await stopSample(page), family, true) >= 3,
              label + " enter must render intermediate frames",
            )
            await assertBounds(panel, width, label)
            if (family === "tooltip") {
              const anchor = (await trigger.boundingBox())!
              const surface = (await panel.boundingBox())!
              assert.ok(
                Math.abs(anchor.y - surface.y - surface.height - 12) <= 1,
                label + " tooltip gap must be 12px",
              )
              const arrow = page.locator(
                '[data-scope="tooltip"][data-part="arrow-tip"]',
              )
              const tip = (await arrow.boundingBox())!
              assert.ok(
                tip.y + tip.height < anchor.y,
                label + " tooltip arrow must not overlap trigger",
              )
              assert.ok(
                Math.abs(
                  tip.x + tip.width / 2 - (anchor.x + anchor.width / 2),
                ) <= 1,
                label + " tooltip arrow must align with trigger",
              )
              assert.equal(
                await arrow.evaluate((node) => getComputedStyle(node).width),
                "10px",
              )
            }
            if (family === "tour") {
              await page
                .getByRole("button", { name: "Next", exact: true })
                .click()
              await page
                .getByText("Invite teammates", { exact: true })
                .waitFor()
              await page
                .getByRole("button", { name: "Back", exact: true })
                .click()
              await page
                .getByText("Find your projects", { exact: true })
                .waitFor()
            }
            if (family === "floatingpanel") {
              const initial = (await panel.boundingBox())!
              await page.keyboard.press("ArrowRight")
              await page.waitForFunction(
                ({ selector, x }) =>
                  (document.querySelector(selector)?.getBoundingClientRect()
                    .x ?? 0) > x,
                { selector, x: initial.x },
              )
              await assertBounds(panel, width, label + " keyboard moved")
            }
            await page.screenshot({ path: resolve(output, label + ".png") })
            await startSample(page, selector)
            if (family === "toast")
              await page
                .getByRole("button", { name: "Dismiss Settings saved" })
                .click()
            else if (family === "collapsible") await trigger.click()
            else if (family === "tooltip" || family === "hovercard")
              await page.mouse.move(2, 2)
            else {
              if (
                family === "dialog" ||
                family === "tour" ||
                family === "floatingpanel"
              ) {
                await panel
                  .locator(":focus")
                  .or(panel.and(page.locator(":focus")))
                  .waitFor()
              }
              await page.keyboard.press("Escape")
            }
            await panel.waitFor({ state: "hidden" })
            await page.waitForTimeout(50)
            assert.ok(
              intermediate(await stopSample(page), family) >= 3,
              label + " exit must render intermediate frames",
            )
            if (
              family === "dialog" ||
              family === "tour" ||
              family === "floatingpanel"
            ) {
              await trigger.focus()
              await trigger.press("Enter")
              await panel.waitFor({ state: "visible" })
              await panel
                .locator(":focus")
                .or(panel.and(page.locator(":focus")))
                .waitFor()
              await page.keyboard.press("Escape")
              await panel.waitFor({ state: "hidden" })
            }
            if (family === "tooltip" || family === "hovercard") {
              await page.keyboard.press("Tab")
              await panel.waitFor({ state: "visible" })
              await page.keyboard.press("Escape")
              await panel.waitFor({ state: "hidden" })
              assert.ok(
                await trigger.evaluate(
                  (node) => node === document.activeElement,
                ),
                label + " Escape preserves trigger focus",
              )
            }
            assert.deepEqual(errors, [], label + " runtime errors")
            groups++
            console.log(label, "OK")
          } catch (error) {
            throw new Error(label + ": failed", { cause: error })
          } finally {
            await page.close()
          }
        }
      }
  console.log(
    "Element Plus Storybook: " +
      groups +
      " actual pointer, keyboard, geometry and motion groups passed.",
  )
} finally {
  await browser.close()
}
