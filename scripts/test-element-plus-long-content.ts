/** Verify legitimate long consumer strings never force a narrow document to scroll horizontally. */
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { mkdir, readFile, realpath, writeFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium } from "playwright"
import { mountCatalogSample } from "./catalog-mount.ts"

const built = await realpath("artifacts/system-catalog-element-plus/dist")
const output = resolve("artifacts/element-plus-reference/long-content")
await mkdir(output, { recursive: true })
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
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
const long =
  "DesignSystemWorkspaceInternationalizationAccessibilityResponsiveComponentName".repeat(
    3,
  )
const cases = {
  Breadcrumbs: { items: [{ label: long, href: "#one" }, { label: long }] },
  Checkbox: { label: long, description: long },
  Switch: { label: long, description: long },
  Field: { label: long, description: long, error: long },
  RadioGroup: {
    label: long,
    orientation: "horizontal",
    items: [
      { label: long, value: "weekly" },
      { label: long, value: "daily" },
    ],
  },
  Select: {
    label: long,
    defaultValue: "a",
    options: [
      { label: long, value: "a" },
      { label: long + "B", value: "b" },
    ],
  },
  Combobox: {
    label: long,
    defaultValue: "a",
    options: [
      { label: long, value: "a" },
      { label: long + "B", value: "b" },
    ],
  },
  Dynamic: { label: long, defaultValue: [long, long + "B"], maxLength: 400 },
  Menu: {
    trigger: long,
    items: [
      { label: long, value: "a" },
      { label: long + "B", value: "b" },
    ],
  },
  NavigationMenu: {
    items: [
      { id: "one", label: long, href: "#one" },
      {
        id: "two",
        label: long,
        links: [{ id: "nested", label: long, href: "#two" }],
      },
    ],
  },
  Tabs: {
    items: [
      { value: "one", label: long, content: long },
      { value: "two", label: long + "B", content: long },
    ],
  },
  Tree: {
    items: [
      {
        value: "root",
        label: long,
        children: [{ value: "child", label: long }],
      },
    ],
    defaultExpandedValue: ["root"],
  },
  Collapse: {
    items: [{ value: "one", label: long, content: long }],
    defaultValue: ["one"],
  },
  Collapsible: { trigger: long, defaultOpen: true },
  Dialog: { trigger: long, title: long, description: long, defaultOpen: true },
  Popover: { trigger: long, title: long, description: long, defaultOpen: true },
  Tooltip: { trigger: long, text: long },
  HoverCard: { label: long, title: long, description: long },
  Steps: {
    items: [
      { id: "one", label: long, description: long },
      { id: "two", label: long, description: long },
    ],
  },
  Edit: { label: long, defaultValue: long, maxLength: 400 },
}
const popupScopes = {
  Select: "select",
  Combobox: "combobox",
  Menu: "menu",
  NavigationMenu: "navigation-menu",
  Dialog: "dialog",
  Popover: "popover",
  Tooltip: "tooltip",
  HoverCard: "hover-card",
}
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const results = []
try {
  for (const framework of ["react", "vue", "svelte", "solid"]) {
    for (const theme of ["default", "dark"]) {
      const page = await browser.newPage({
        viewport: { width: 320, height: 800 },
        reducedMotion: "reduce",
      })
      const errors: string[] = []
      page.on("pageerror", (error) => errors.push(error.message))
      for (const [family, options] of Object.entries(cases)) {
        const key = framework + "-" + theme + "-" + family
        await page.goto(origin)
        await page.waitForFunction(() =>
          Boolean(Reflect.get(window, "catalogNames")),
        )
        await page.locator("#app").evaluate((element, theme) => {
          element.style.width = "280px"
          element.style.maxWidth = "100%"
          document.documentElement.dataset.rdTheme = theme
        }, theme)
        await mountCatalogSample(page, { framework, family, options })
        await page
          .locator("#app .rd-component")
          .first()
          .waitFor({ state: "visible" })
        if (
          family === "Select" ||
          family === "Menu" ||
          family === "NavigationMenu"
        )
          await page.locator("#app [data-part=trigger]").first().click()
        if (family === "Combobox")
          await page.locator("#app [data-part=trigger]").click()
        if (family === "Tooltip" || family === "HoverCard")
          await page.locator("#app [data-part=trigger]").first().hover()
        const scope = popupScopes[family]
        if (scope) {
          const panel = page
            .locator("[data-scope=" + scope + "][data-part=content]:visible")
            .first()
          await panel.waitFor()
          await panel.evaluate(
            (node) =>
              new Promise<void>((done) =>
                requestAnimationFrame(() =>
                  requestAnimationFrame(() => done()),
                ),
              ),
          )
          const rect = await panel.boundingBox()
          assert.ok(rect, key + " has rendered panel")
          assert.ok(
            rect.x >= -1 && rect.x + rect.width <= 321,
            key + " panel escapes viewport: " + JSON.stringify(rect),
          )
          assert.ok(
            await panel.evaluate(
              (node) => node.scrollWidth <= node.clientWidth + 1,
            ),
            key + " panel clips horizontal content",
          )
        }
        if (family === "Tabs") {
          const first = page.getByRole("tab").first()
          const last = page.getByRole("tab").last()
          for (const tab of [first, last]) {
            const metrics = await tab.evaluate((node) => ({
              width: node.getBoundingClientRect().width,
              overflow: getComputedStyle(
                node.querySelector("[data-rd-tab-label]")!,
              ).textOverflow,
            }))
            assert.ok(metrics.width <= 281, key + " long tab too wide")
            assert.equal(metrics.overflow, "ellipsis")
          }
          await first.focus()
          await page.keyboard.press("ArrowRight")
          await page
            .getByRole("tab", { selected: true, name: long + "B" })
            .waitFor()
          assert.equal(
            await last.getAttribute("aria-selected"),
            "true",
            key + " keyboard reaches next tab",
          )
        }
        const state = await page.evaluate(() => ({
          viewport: innerWidth,
          scroll: document.documentElement.scrollWidth,
          x: scrollX,
        }))
        assert.ok(
          state.scroll <= state.viewport + 1 && Math.abs(state.x) <= 1,
          key + " horizontal document overflow: " + JSON.stringify(state),
        )
        assert.deepEqual(errors, [], key)
        results.push({ framework, theme, family, ...state })
        if (
          ["Checkbox", "Select", "Menu", "Tabs", "Dialog", "Tooltip"].includes(
            family,
          )
        )
          await page.screenshot({ path: resolve(output, key + ".png") })
      }
      await page.close()
      console.log(
        framework +
          "/" +
          theme +
          ": " +
          Object.keys(cases).length +
          " long-content cases passed",
      )
    }
  }
} finally {
  await browser.close()
  server.close()
  await writeFile(
    resolve(output, "results.json"),
    JSON.stringify(results, null, 2),
  )
}
assert.equal(results.length, Object.keys(cases).length * 8)
console.log(
  "Element Plus " +
    results.length +
    " actual native long-content cases passed.",
)
