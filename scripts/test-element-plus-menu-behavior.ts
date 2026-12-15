/** Actual Storybook: opt-in Element Plus-style pointer intent and native link selection. */
import assert from "node:assert/strict"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import { extname, resolve, sep } from "node:path"
import { chromium, firefox, webkit, type Page, type Locator } from "playwright"

const root = resolve(process.env.STORYBOOK_DIR ?? "artifacts/storybook")
const output = resolve("artifacts/menu-behavior")
await mkdir(output, { recursive: true })
const routeMode = process.argv.includes("--route")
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
if (!routeMode)
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
const origin =
  "http://127.0.0.1:" +
  (routeMode ? 8765 : (server.address() as AddressInfo).port)
const browserName = process.env.BROWSER ?? "chromium"
const engines = { chromium, firefox, webkit }
if (!(browserName in engines))
  throw new Error("Unsupported BROWSER: " + browserName)
const browser = await engines[browserName as keyof typeof engines].launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const errors: string[] = []
const results: string[] = []
async function ambientFocus(page: Page) {
  await page.evaluate(() => {
    document.querySelector("[data-test-ambient]")?.remove()
    const outside = document.createElement("button")
    outside.dataset.testAmbient = ""
    outside.type = "button"
    outside.style.cssText = "position:fixed;left:4px;top:4px"
    outside.textContent = "Outside focus"
    document.body.append(outside)
    outside.focus({ preventScroll: true })
  })
}
const ambientFocused = (page: Page) =>
  page.evaluate(() => document.activeElement?.hasAttribute("data-test-ambient"))
async function expanded(trigger: Locator, value: boolean) {
  await trigger.evaluate(
    (node, expected) =>
      new Promise<void>((resolve, reject) => {
        const start = performance.now()
        function frame() {
          if ((node.getAttribute("aria-expanded") === "true") === expected)
            resolve()
          else if (performance.now() - start > 3000)
            reject(new Error("expanded did not become " + expected))
          else requestAnimationFrame(frame)
        }
        frame()
      }),
    value,
  )
}
async function hidden(content: Locator) {
  await content.waitFor({ state: "hidden" })
}
async function visible(content: Locator) {
  await content.waitFor({ state: "visible" })
  await content.evaluate(async (node) => {
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    )
    await Promise.allSettled(
      node
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished),
    )
  })
}
async function openStory(
  framework: string,
  preset: string,
  id: string,
  touch = false,
) {
  const page = await browser.newPage({
    viewport: { width: 900, height: 600 },
    hasTouch: touch,
    reducedMotion: "no-preference",
  })
  page.on("pageerror", (error) =>
    errors.push([framework, preset, id].join("/") + ": " + error.message),
  )
  if (routeMode)
    await page.route(origin + "/**", async (route) => {
      try {
        await route.fulfill({
          status: 200,
          ...(await asset(route.request().url())),
        })
      } catch {
        await route.abort()
      }
    })
  await page.goto(
    `${origin}/iframe.html?id=${framework}-${id}&viewMode=story&globals=readyPreset:${preset}`,
  )
  await page
    .locator('[data-ready-story][data-status="ready"] [data-rd-recipe]')
    .first()
    .waitFor()
  assert.equal(
    await page.locator("html").getAttribute("data-rd-preset"),
    preset,
  )
  return page
}

async function immediateEscape(framework: string, preset: string) {
  const page = await openStory(framework, preset, "menu--default")
  try {
    const trigger = page.locator(
      '[data-ready-story] [data-scope="menu"][data-part="trigger"]',
    )
    await trigger.hover()
    await page.waitForTimeout(370)
    assert.notEqual(await trigger.getAttribute("aria-expanded"), "true")
    await trigger.click()
    await expanded(trigger, true)
    await page.keyboard.press("Escape")
    await expanded(trigger, false)
    await page.waitForFunction(
      (node) => node === document.activeElement,
      await trigger.elementHandle(),
    )
  } finally {
    await page.close()
  }
}

try {
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    if (
      process.argv.some((arg) => arg.startsWith("--framework=")) &&
      !process.argv.includes("--framework=" + framework)
    )
      continue
    for (const preset of ["element-plus", "shadcn"]) {
      if (
        process.argv.some((arg) => arg.startsWith("--preset=")) &&
        !process.argv.includes("--preset=" + preset)
      )
        continue
      const key = framework + "/" + preset
      if (process.argv.includes("--immediate-only")) {
        await immediateEscape(framework, preset)
        results.push(key + "/menu-default-click")
        console.log(key, "immediate Escape and trigger focus passed")
        continue
      }
      if (!process.argv.includes("--navigation-only")) {
        const hover = await openStory(framework, preset, "menu--hover")
        try {
          const host = hover.locator('[data-ready-story][data-status="ready"]')
          const trigger = host.locator(
            '[data-scope="menu"][data-part="trigger"]',
          )
          const content = host.locator(
            '[data-scope="menu"][data-part="content"]',
          )
          await ambientFocus(hover)
          await trigger.hover()
          await hover.waitForTimeout(60)
          await hover.mouse.move(5, 80)
          await hover.waitForTimeout(240)
          assert.notEqual(
            await trigger.getAttribute("aria-expanded"),
            "true",
            key + ": cancelled short hover opened menu",
          )
          await trigger.hover()
          await expanded(trigger, true)
          await visible(content)
          assert.equal(
            await ambientFocused(hover),
            true,
            key + ": mouse hover stole ambient focus",
          )
          await content.hover()
          await hover.waitForTimeout(200)
          assert.equal(
            await trigger.getAttribute("aria-expanded"),
            "true",
            key + ": trigger/content gap closed menu",
          )
          assert.equal(await ambientFocused(hover), true)
          await hover.mouse.move(5, 80)
          await expanded(trigger, false)
          await hidden(content)
          assert.equal(
            await ambientFocused(hover),
            true,
            key + ": hover exit stole ambient focus",
          )
          await trigger.focus()
          await hover.keyboard.press("ArrowDown")
          await expanded(trigger, true)
          await visible(content)
          assert.equal(
            await content.evaluate((node) => node === document.activeElement),
            true,
            key + ": keyboard failed to focus menu",
          )
          await trigger.hover()
          await hover.mouse.move(5, 80)
          await hover.waitForTimeout(350)
          assert.equal(
            await trigger.getAttribute("aria-expanded"),
            "true",
            key + ": pointer leave hid keyboard-focused menu",
          )
          await hover.keyboard.press("Escape")
          await expanded(trigger, false)
          await hidden(content)
          assert.equal(
            await trigger.evaluate((node) => node === document.activeElement),
            true,
          )
          await ambientFocus(hover)
          await trigger.hover()
          await expanded(trigger, true)
          await visible(content)
          await host.getByRole("menuitem", { name: "Rename" }).click()
          await expanded(trigger, false)
          await hidden(content)
          await trigger.evaluate(
            (node) =>
              new Promise<void>((resolve, reject) => {
                const start = performance.now()
                const frame = () => {
                  if (node === document.activeElement) resolve()
                  else if (performance.now() - start > 1000)
                    reject(
                      new Error("deliberate selection did not return focus"),
                    )
                  else requestAnimationFrame(frame)
                }
                frame()
              }),
          )
          results.push(key + "/menu-hover")
        } finally {
          await hover.close()
        }
        await immediateEscape(framework, preset)
        results.push(key + "/menu-default-click")
        const touch = await openStory(framework, preset, "menu--hover", true)
        try {
          const trigger = touch.locator(
            '[data-ready-story] [data-scope="menu"][data-part="trigger"]',
          )
          await trigger.tap()
          await expanded(trigger, true)
          await trigger.tap()
          await expanded(trigger, false)
          results.push(key + "/menu-touch-fallback")
        } finally {
          await touch.close()
        }
      }
      if (!process.argv.includes("--menu-only")) {
        const nav = await openStory(framework, preset, "navigationmenu--hover")
        try {
          const host = nav.locator('[data-ready-story][data-status="ready"]')
          const resources = host.getByRole("button", { name: /Resources/ })
          const tools = host.getByRole("button", { name: /Tools/ })
          const unavailable = host.getByRole("button", { name: /Unavailable/ })
          const resourcesPanel = host.locator(
            '[data-scope="navigation-menu"][data-part="content"][data-value="resources"]',
          )
          const toolsPanel = host.locator(
            '[data-scope="navigation-menu"][data-part="content"][data-value="tools"]',
          )
          await ambientFocus(nav)
          await resources.hover()
          await nav.waitForTimeout(100)
          await nav.mouse.move(5, 80)
          await nav.waitForTimeout(380)
          assert.notEqual(
            await resources.getAttribute("aria-expanded"),
            "true",
            key + ": phantom opening after quick leave",
          )
          await resources.hover()
          await expanded(resources, true)
          await visible(resourcesPanel)
          await resourcesPanel.hover()
          await nav.waitForTimeout(350)
          assert.equal(
            await resources.getAttribute("aria-expanded"),
            "true",
            key + ": popup gap falsely closed disclosure",
          )
          assert.equal(
            await ambientFocused(nav),
            true,
            key + ": navigation hover stole ambient focus",
          )
          await nav.mouse.move(5, 80)
          await expanded(resources, false)
          await hidden(resourcesPanel)
          assert.equal(await ambientFocused(nav), true)
          await resources.hover()
          await expanded(resources, true)
          await visible(resourcesPanel)
          await tools.hover()
          await expanded(tools, true)
          await expanded(resources, false)
          await visible(toolsPanel)
          await hidden(resourcesPanel)
          await host.getByRole("link", { name: "Settings" }).click()
          await expanded(tools, false)
          await hidden(toolsPanel)
          assert.equal(
            await host
              .getByRole("link", { name: "Overview" })
              .getAttribute("aria-current"),
            null,
            key + ": previous active leaf retained",
          )
          assert.equal(
            await toolsPanel
              .locator('a[href="#settings"]')
              .getAttribute("aria-current"),
            "page",
            key + ": chosen leaf did not persist",
          )
          assert.equal(await nav.evaluate(() => location.hash), "#settings")
          await ambientFocus(nav)
          await unavailable.hover({ force: true })
          await nav.waitForTimeout(380)
          assert.notEqual(
            await unavailable.getAttribute("aria-expanded"),
            "true",
            key + ": disabled hover opened group",
          )
          await resources.focus()
          await nav.keyboard.press("ArrowDown")
          await expanded(resources, true)
          await visible(resourcesPanel)
          const design = resourcesPanel.getByRole("link", {
            name: "Design",
            exact: true,
          })
          assert.equal(
            await design.evaluate((node) => node === document.activeElement),
            true,
            key + ": keyboard failed to enter disclosure",
          )
          await tools.hover()
          await nav.waitForTimeout(380)
          assert.equal(
            await resources.getAttribute("aria-expanded"),
            "true",
            key + ": hover hid a focused link",
          )
          assert.notEqual(await tools.getAttribute("aria-expanded"), "true")
          await nav.keyboard.press("Escape")
          await expanded(resources, false)
          await hidden(resourcesPanel)
          assert.equal(
            await resources.evaluate((node) => node === document.activeElement),
            true,
          )
          results.push(key + "/navigation-hover")
        } finally {
          await nav.close()
        }

        for (const [variant, controlled] of [
          ["active-selection", false],
          ["active-controlled", true],
        ] as const) {
          const active = await openStory(
            framework,
            preset,
            "navigationmenu--" + variant,
          )
          try {
            const host = active.locator(
              '[data-ready-story][data-status="ready"]',
            )
            const overview = host.getByRole("link", { name: "Overview" })
            const resources = host.getByRole("button", { name: /Resources/ })
            const panel = host.locator(
              '[data-scope="navigation-menu"][data-part="content"][data-value="resources"]',
            )
            await resources.hover()
            await active.waitForTimeout(380)
            assert.notEqual(
              await resources.getAttribute("aria-expanded"),
              "true",
              key + ": click disclosure policy changed",
            )
            await resources.click()
            await expanded(resources, true)
            await visible(panel)
            const design = panel.getByRole("link", {
              name: "Design",
              exact: true,
            })
            await design.click()
            await expanded(resources, false)
            await hidden(panel)
            assert.equal(
              await overview.getAttribute("aria-current"),
              controlled ? "page" : null,
            )
            const leaf = panel.locator('a[href="#design"]')
            assert.equal(
              await leaf.getAttribute("aria-current"),
              controlled ? null : "page",
            )
            assert.equal(await active.evaluate(() => location.hash), "#design")
            await overview.click()
            assert.equal(await overview.getAttribute("aria-current"), "page")
            assert.equal(await leaf.getAttribute("aria-current"), null)
            results.push(key + "/navigation-" + variant)
          } finally {
            await active.close()
          }
        }
      }
      console.log(key, "selected Menu/NavigationMenu behavior checks passed")
    }
  }
  assert.deepEqual(errors, [])
  await writeFile(
    resolve(
      output,
      browserName === "chromium" && !process.argv.includes("--immediate-only")
        ? "results.json"
        : `results-${browserName}${process.argv.includes("--immediate-only") ? "-immediate" : ""}.json`,
    ),
    JSON.stringify(results, null, 2),
  )
  console.log(
    "Actual Storybook Menu and NavigationMenu behavior checks passed:",
    results.length,
  )
} finally {
  await browser.close()
  if (server.listening)
    await new Promise<void>((resolve) => server.close(() => resolve()))
}
