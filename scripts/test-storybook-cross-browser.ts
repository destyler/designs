/** Exercise the deployed Storybook on real browser engines, not just Chromium. */
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { mkdir, readFile, realpath, writeFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, firefox, webkit } from "playwright"
import { catalog } from "../playground/catalog.ts"
import { storyId } from "../playground/scenarios.ts"

const engines = { chromium, firefox, webkit }
const name =
  process.argv.find((arg) => arg.startsWith("--browser="))?.split("=")[1] ??
  "chromium"
assert.ok(Object.hasOwn(engines, name), "Unknown browser: " + name)
const built = await realpath(process.env.STORYBOOK_DIR ?? "artifacts/storybook")
const output = resolve("artifacts/storybook-cross-browser", name)
await mkdir(output, { recursive: true })
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
}
const server = createServer(async (request, response) => {
  try {
    const route = new URL(request.url ?? "/", "http://localhost").pathname
    const file = await realpath(
      resolve(built, "." + (route === "/" ? "/index.html" : route)),
    )
    if (!file.startsWith(built + sep)) return response.writeHead(404).end()
    response.setHeader(
      "Content-Type",
      mime[extname(file)] ?? "application/octet-stream",
    )
    response.end(await readFile(file))
  } catch {
    response.writeHead(404).end()
  }
})
await new Promise<void>((done, reject) =>
  server.once("error", reject).listen(0, "127.0.0.1", done),
)
const origin = "http://127.0.0.1:" + (server.address() as { port: number }).port
const executablePath =
  name === "chromium"
    ? process.env.CHROMIUM_PATH
    : name === "webkit"
      ? process.env.WEBKIT_PATH
      : process.env.FIREFOX_PATH
const browser = await engines[name].launch({
  timeout: 30000,
  ...(executablePath ? { executablePath } : {}),
})
const results = []
const failures = []
const frameworks = ["react", "vue", "svelte", "solid"]
const presets = ["element-plus", "shadcn"]
const longStories = ["Checkbox", "Select", "Menu", "Tabs"].map((family) => ({
  family,
  scenario: "LongContent",
}))
const stories = process.argv.includes("--focus-only")
  ? ["Tour", "ToggleGroup"].map((family) => ({ family, scenario: "Default" }))
  : process.argv.includes("--long-only")
    ? longStories
    : [
        ...Object.keys(catalog).map((family) => ({
          family,
          scenario: "Default",
        })),
        ...longStories,
      ]
try {
  for (const framework of frameworks) {
    const page = await browser.newPage({
      viewport: { width: 360, height: 800 },
      reducedMotion: "reduce",
    })
    page.setDefaultTimeout(8000)
    let errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    for (const preset of presets) {
      const theme = preset === "element-plus" ? "dark" : "default"
      for (const { family, scenario } of stories) {
        const id = storyId(family, framework, scenario)
        const key = preset + "/" + id
        errors = []
        try {
          const response = await page.goto(
            origin +
              "/iframe.html?id=" +
              id +
              "&viewMode=story&globals=readyPreset:" +
              preset +
              ";readyTheme:" +
              theme,
            { waitUntil: "domcontentloaded" },
          )
          assert.ok(response?.ok(), key)
          const host = page.locator(
            '[data-ready-story="' +
              family +
              '"][data-framework="' +
              framework +
              '"][data-status="ready"]',
          )
          await host.locator(":scope > div > *:visible").first().waitFor()
          const state = await page.evaluate(() => ({
            preset: document.documentElement.dataset.rdPreset,
            theme: document.documentElement.dataset.rdTheme,
            viewport: innerWidth,
            scrollWidth: document.documentElement.scrollWidth,
          }))
          assert.equal(state.preset, preset)
          assert.equal(state.theme, theme)
          assert.ok(
            state.scrollWidth <= state.viewport + 1,
            key + " document overflow",
          )
          // Browser-specific CSS support must produce actual control geometry,
          // not merely a successful native framework mount.
          if (family === "Checkbox") {
            const control = host.locator(
              '[data-scope="checkbox"][data-part="control"]',
            )
            assert.equal(
              await control.evaluate(
                (node) => node.getBoundingClientRect().width,
              ),
              preset === "element-plus" ? 14 : 16,
            )
            const checkbox = host.getByRole("checkbox")
            await checkbox.focus()
            await page.keyboard.press("Space")
            await host
              .getByRole("checkbox", { checked: true })
              .waitFor({ state: "attached" })
            await control.click()
            await host
              .getByRole("checkbox", { checked: false })
              .waitFor({ state: "attached" })
          }
          if (family === "Switch") {
            const control = host.locator(
              '[data-scope="switch"][data-part="control"]',
            )
            assert.equal(
              await control.evaluate(
                (node) => node.getBoundingClientRect().width,
              ),
              preset === "element-plus" ? 40 : 32,
            )
            await control.click()
            await host
              .getByRole("switch", { checked: true })
              .waitFor({ state: "attached" })
          }
          if (family === "Select") {
            const trigger = host.getByRole("combobox")
            await trigger.focus()
            await page.keyboard.press("Enter")
            const option = page.getByRole("option", {
              name: "Studio",
              exact: true,
            })
            await option.waitFor()
            await option.click()
            await page.getByRole("listbox").waitFor({ state: "hidden" })
            assert.ok((await trigger.innerText()).includes("Studio"))
          }
          if (family === "Tour") {
            const trigger = host.getByRole("button", {
              name: "Start workspace tour",
            })
            const dialog = host.locator("dialog")
            const next = dialog.getByRole("button", {
              name: "Next",
              exact: true,
            })
            const back = dialog.locator('[data-rd-slot="tour-back"]')
            await trigger.focus()
            await trigger.press("Enter")
            await dialog.waitFor()
            await page.waitForFunction(() =>
              Boolean(document.activeElement?.closest("dialog")),
            )
            await next.focus()
            await next.press("Enter")
            await dialog
              .getByText("Invite teammates", { exact: true })
              .waitFor()
            await back.focus()
            await back.press("Enter")
            await dialog
              .getByText("Find your projects", { exact: true })
              .waitFor()
            assert.ok(await back.isDisabled())
            await page.waitForFunction(() => {
              const focused = document.activeElement
              return (
                focused?.matches('[data-rd-slot="tour-next"]:not(:disabled)') &&
                Boolean(focused.closest("dialog[open]"))
              )
            })
            await page.keyboard.press("Escape")
            await dialog.waitFor({ state: "hidden" })
            await page.waitForFunction(
              (node) => document.activeElement === node,
              await trigger.elementHandle(),
            )
          }
          if (family === "ToggleGroup") {
            const items = host.locator(
              '[data-scope="toggle-group"][data-part="item"]',
            )
            const current = items.nth(1)
            const next = items.nth(2)
            const value = await next.getAttribute("aria-pressed")
            await current.focus()
            await current.press("ArrowRight")
            await page.waitForFunction(
              (node) => document.activeElement === node,
              await next.elementHandle(),
            )
            assert.equal(await next.getAttribute("aria-pressed"), value)
          }
          if (family === "Field") {
            const input = host.getByRole("textbox")
            const style = await input.evaluate((node) => ({
              height: node.getBoundingClientRect().height,
              boxShadow: getComputedStyle(node).boxShadow,
              border: getComputedStyle(node).borderTopWidth,
            }))
            assert.ok(
              style.height >= 24 && style.height <= 44,
              key + " unstyled input geometry",
            )
            assert.ok(
              style.boxShadow !== "none" || style.border !== "0px",
              key + " unstyled native field",
            )
            await input.fill("mail@example.com")
            assert.equal(await input.inputValue(), "mail@example.com")
          }
          if (scenario === "LongContent" && family === "Menu") {
            await host.locator('[data-part="trigger"]').click()
            const panel = page.getByRole("menu")
            await panel.waitFor()
            const box = await panel.boundingBox()
            assert.ok(
              box && box.x >= -1 && box.x + box.width <= 361,
              key + " menu escapes viewport",
            )
          }
          if (scenario === "LongContent" && family === "Tabs") {
            const tabs = host.getByRole("tab")
            await tabs.first().focus()
            await page.keyboard.press("ArrowRight")
            await host
              .getByRole("tab", { name: "Members", selected: true })
              .waitFor()
          }
          assert.ok(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth + 1,
            ),
            key + " post-interaction overflow",
          )
          assert.deepEqual(errors, [], key)
          results.push({ framework, preset, family, scenario, ...state })
        } catch (error) {
          failures.push({ key, error: String(error) })
          console.error(key, String(error))
          await page
            .screenshot({ path: resolve(output, preset + "-" + id + ".png") })
            .catch(() => {})
        }
      }
      console.log(
        name +
          " " +
          framework +
          "/" +
          preset +
          ": " +
          results.filter(
            (r) => r.framework === framework && r.preset === preset,
          ).length +
          " stories passed",
      )
    }
    await page.close()
  }
} finally {
  await browser.close()
  server.close()
  await writeFile(
    resolve(output, "results.json"),
    JSON.stringify(
      { browser: name, version: browser.version(), results, failures },
      null,
      2,
    ),
  )
}
assert.deepEqual(failures, [])
assert.equal(
  results.length,
  frameworks.length * presets.length * stories.length,
)
console.log(
  name + ": " + results.length + " real Storybook families/presets passed.",
)
