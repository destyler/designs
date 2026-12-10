/** Exercise the actual native Storybook canvases and Element Plus disabled interaction states. */
import assert from "node:assert/strict"
import { mkdir, readFile } from "node:fs/promises"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import { extname, resolve, sep } from "node:path"
import { chromium, type Locator, type Page } from "playwright"

const root = resolve(process.env.STORYBOOK_DIR ?? "artifacts/storybook")
const output = resolve("artifacts/element-plus-storybook-extensions")
await mkdir(output, { recursive: true })
const routeMode = process.argv.includes("--route")
const index: { entries: Record<string, unknown> } = JSON.parse(
  await readFile(resolve(root, "index.json"), "utf8"),
)
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
}
async function asset(url: string) {
  const path = resolve(root, "." + new URL(url, "http://127.0.0.1").pathname)
  if (!path.startsWith(root + sep)) throw new Error("Invalid static path")
  return {
    body: await readFile(path),
    contentType: mime[extname(path)] ?? "application/octet-stream",
  }
}
const server = createServer(async (request, response) => {
  try {
    const { body, contentType } = await asset(request.url ?? "/")
    response.writeHead(200, { "Content-Type": contentType }).end(body)
  } catch {
    response.writeHead(404).end()
  }
})
if (!routeMode) {
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
}
const origin =
  "http://127.0.0.1:" +
  (routeMode ? 8765 : (server.address() as AddressInfo).port)
const families = [
  "Clipboard",
  "ColorPicker",
  "Dynamic",
  "Edit",
  "Fieldset",
  "FileUpload",
  "Label",
  "Signature",
  "Toggle",
  "ToggleGroup",
] as const
const disabledScenario: Partial<Record<(typeof families)[number], string>> = {
  Clipboard: "empty",
  ColorPicker: "disabled",
  Dynamic: "disabled",
  Edit: "disabled",
  Fieldset: "disabled",
  FileUpload: "disabled",
  Signature: "disabled",
  Toggle: "disabled",
  ToggleGroup: "disabled",
}
const selected = (key: string, value: string) =>
  !process.argv.some((arg) => arg.startsWith(`--${key}=`)) ||
  process.argv.includes(`--${key}=${value}`)
const paint = (locator: Locator) =>
  locator.evaluate((node) => {
    const style = getComputedStyle(node)
    return {
      background: style.backgroundColor,
      color: style.color,
      border: style.borderColor,
      shadow: style.boxShadow,
      opacity: style.opacity,
    }
  })
async function settled(page: Page) {
  await page.waitForTimeout(380)
}
async function checkDisabled(page: Page, host: Locator, key: string) {
  // Real pointer events must not brighten disabled button/input paint.
  const controls = host.locator(
    "button:disabled:visible, input:disabled:visible",
  )
  assert.ok(await controls.count(), `${key}: missing visible disabled controls`)
  for (const control of await controls.all()) {
    await page.mouse.move(0, 0)
    await settled(page)
    const before = await paint(control)
    await control.hover({ force: true })
    await settled(page)
    assert.deepEqual(
      await paint(control),
      before,
      `${key}: disabled hover paint changed`,
    )
    await page.mouse.down()
    await settled(page)
    assert.deepEqual(
      await paint(control),
      before,
      `${key}: disabled active paint changed`,
    )
    await page.mouse.up()
  }
}
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const errors: string[] = []
let scenarios = 0
try {
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    if (!selected("framework", framework)) continue
    for (const theme of ["default", "dark"]) {
      if (!selected("theme", theme)) continue
      const context = await browser.newContext({
        viewport: { width: 360, height: 640 },
        reducedMotion: "no-preference",
        permissions: ["clipboard-read", "clipboard-write"],
      })
      // Serve the real static build from disk. Route fulfillment keeps this
      // browser-only test independent of shell socket availability, without
      // modifying any rendered component, CSS, DOM, or event behavior.
      if (routeMode)
        await context.route(origin + "/**", async (route) => {
          try {
            await route.fulfill({
              status: 200,
              ...(await asset(route.request().url())),
            })
          } catch {
            await route.abort()
          }
        })
      try {
        for (const family of families) {
          if (!selected("family", family)) continue
          for (const scenario of [
            "default",
            ...[disabledScenario[family]].filter((x): x is string => !!x),
          ]) {
            const key = [framework, theme, family, scenario].join("-")
            const page = await context.newPage()
            page.on("pageerror", (error) =>
              errors.push(`${key}: ${error.message}`),
            )
            const id = framework + "-" + family.toLowerCase() + "--" + scenario
            assert.ok(
              index.entries[id],
              `${key}: missing actual Storybook story`,
            )
            try {
              await page.goto(
                `${origin}/iframe.html?id=${id}&viewMode=story&globals=readyPreset:element-plus;readyTheme:${theme}`,
              )
              const host = page.locator(
                '[data-ready-story][data-status="ready"]',
              )
              await host.locator("[data-rd-recipe]").first().waitFor()
              assert.equal(
                await page.locator("html").getAttribute("data-rd-preset"),
                "element-plus",
              )
              assert.equal(
                await page.locator("html").getAttribute("data-rd-theme"),
                theme,
              )
              const part = (name: string) =>
                host.locator(`[data-part="${name}"]`)
              const buttons = host.getByRole("button")
              await settled(page)
              if (scenario !== "default") {
                await checkDisabled(page, host, key)
                if (family === "ColorPicker") {
                  assert.equal((await paint(part("swatch"))).opacity, "0.3")
                  assert.equal(await part("trigger").isDisabled(), true)
                } else if (family === "Edit") {
                  assert.equal(
                    (await paint(part("preview"))).color,
                    (await paint(part("edit-trigger"))).color,
                  )
                } else if (family === "Signature") {
                  assert.equal(
                    (await paint(part("control"))).background,
                    (await paint(part("clear-trigger"))).background,
                  )
                  assert.equal(
                    (await paint(part("label"))).color,
                    (await paint(part("clear-trigger"))).color,
                  )
                }
              } else if (family === "Clipboard") {
                await buttons.first().click()
                await host
                  .getByText("Copied to clipboard", { exact: true })
                  .waitFor()
                assert.equal(
                  await page.evaluate(() => navigator.clipboard.readText()),
                  "design-system-demo",
                )
              } else if (family === "ColorPicker") {
                await part("trigger").click()
                await part("content").waitFor()
                assert.equal(
                  await host.locator("input").inputValue(),
                  "#409EFF",
                )
                await host.locator("input").fill("#123456")
                await host.locator("input").press("Enter")
                assert.equal(
                  await host.locator("input").inputValue(),
                  "#123456",
                )
                await settled(page)
                const ring = await paint(host.locator("input"))
                assert.ok(
                  ring.shadow.includes("64, 158, 255"),
                  `${key}: input focus disappeared`,
                )
                await host
                  .getByRole("button", { name: "OK", exact: true })
                  .click()
                await part("content").waitFor({ state: "hidden" })
                await part("trigger").click()
                assert.equal(
                  await host.locator("input").inputValue(),
                  "#123456",
                )
                await host.locator("input").press("Escape")
                await part("content").waitFor({ state: "hidden" })
              } else if (family === "Dynamic") {
                const input = part("input")
                await input.fill("New tag")
                await input.press("Enter")
                await host.getByText("New tag", { exact: true }).waitFor()
                await part("item-delete-trigger").last().click()
                await host
                  .getByText("New tag", { exact: true })
                  .waitFor({ state: "detached" })
              } else if (family === "Edit") {
                await part("edit-trigger").click()
                await part("input").fill("Updated")
                await part("input").press("Enter")
                await host.getByText("Updated", { exact: true }).waitFor()
                await part("edit-trigger").click()
                await part("input").fill("Canceled")
                await part("input").press("Escape")
                assert.equal(await part("preview").innerText(), "Updated")
              } else if (family === "Fieldset") {
                await host.locator("input").click()
                await settled(page)
                assert.ok(
                  (await paint(host.locator("input"))).shadow.includes(
                    "64, 158, 255",
                  ),
                )
              } else if (family === "FileUpload") {
                const name =
                  "very-long-filename-" +
                  "abcdefghijklmnopqrstuvwxyz-".repeat(3) +
                  ".txt"
                await host.locator("input[type=file]").setInputFiles({
                  name,
                  mimeType: "text/plain",
                  buffer: Buffer.from("extension audit"),
                })
                await part("item-name").waitFor()
                await part("item").evaluate(async (node) => {
                  await new Promise<void>((done) =>
                    requestAnimationFrame(() =>
                      requestAnimationFrame(() => done()),
                    ),
                  )
                  await Promise.allSettled(
                    node
                      .getAnimations({ subtree: true })
                      .filter(
                        (animation) =>
                          animation.effect?.getComputedTiming().iterations !==
                          Infinity,
                      )
                      .map((animation) => animation.finished),
                  )
                })
                const [filename, remove] = await Promise.all([
                  part("item-name").boundingBox(),
                  part("item-delete-trigger").boundingBox(),
                ])
                assert.ok(filename && remove)
                assert.ok(
                  filename.x + filename.width <= remove.x,
                  `${key}: filename overlaps remove action`,
                )
                assert.ok(
                  remove.x + remove.width <= 360,
                  `${key}: remove action clipped`,
                )
                await page.screenshot({
                  path: resolve(output, key + "-selected.png"),
                })
                await part("item-delete-trigger").click()
                await host.getByText("No files selected.").waitFor()
                await part("item").waitFor({ state: "detached" })
              } else if (family === "Label") {
                await host.locator("label").click()
                assert.equal(
                  await host
                    .locator("input")
                    .evaluate((node) => node === document.activeElement),
                  true,
                )
              } else if (family === "Signature") {
                const control = await part("control").boundingBox()
                assert.ok(control)
                await page.mouse.move(control.x + 30, control.y + 30)
                await page.mouse.down()
                await page.mouse.move(control.x + 100, control.y + 80, {
                  steps: 6,
                })
                await page.mouse.up()
                await host.getByText("1 stroke drawn.").waitFor()
                assert.equal(await part("segment-path").count(), 1)
                await part("clear-trigger").click()
                await host.getByText("No drawing yet.").waitFor()
                assert.equal(await part("segment-path").count(), 0)
              } else if (family === "Toggle" || family === "ToggleGroup") {
                const target =
                  family === "Toggle" ? buttons.first() : part("item").nth(1)
                const before = await paint(target)
                await target.hover()
                await settled(page)
                assert.notDeepEqual(
                  await paint(target),
                  before,
                  `${key}: no enabled hover feedback`,
                )
                await target.click()
                await settled(page)
                assert.equal(await target.getAttribute("aria-pressed"), "true")
                assert.notDeepEqual(
                  await paint(target),
                  before,
                  `${key}: no pressed visual state`,
                )
                if (family === "ToggleGroup") {
                  await target.press("ArrowRight")
                  // The core roving-focus machine schedules DOM focus in RAF.
                  await page.waitForFunction(
                    (node) => node === document.activeElement,
                    await part("item").nth(2).elementHandle(),
                  )
                }
              }
              assert.equal(
                await page.evaluate(() => document.documentElement.scrollWidth),
                360,
                `${key}: horizontal overflow`,
              )
              await page.screenshot({ path: resolve(output, key + ".png") })
              scenarios++
            } catch (error) {
              throw new Error(key + ": " + String(error), { cause: error })
            } finally {
              await page.close()
            }
          }
        }
      } finally {
        await context.close()
      }
    }
  }
  assert.deepEqual(errors, [])
  console.log(
    `Element Plus actual Storybook extensions: ${scenarios} scenarios; no disabled pointer feedback, clipping or functional regressions.`,
  )
} finally {
  await browser.close()
  if (server.listening)
    await new Promise<void>((resolve) => server.close(() => resolve()))
}
