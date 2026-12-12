/** Native catalog visual evidence. This checks adapter consistency, not official Element Plus parity. */
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { mkdir, readFile, realpath, writeFile } from "node:fs/promises"
import { extname, join, resolve, sep } from "node:path"
import { chromium, type Page } from "playwright"
import { readyRecipeContracts } from "../packages/system/dist/index.js"

const root = resolve("artifacts/system-catalog-element-plus/dist")
const dist = await realpath(root)
const output = resolve("artifacts/element-plus-reference/comparisons/catalog")
await mkdir(output, { recursive: true })
const upstream = JSON.parse(
  await readFile("packages/presets/element-plus/UPSTREAM.json", "utf8"),
)
const server = createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url ?? "/", "http://127.0.0.1").pathname
    const file = await realpath(
      resolve(dist, "." + (pathname === "/" ? "/index.html" : pathname)),
    )
    if (!file.startsWith(dist + sep)) return res.writeHead(404).end()
    res.setHeader(
      "Content-Type",
      {
        ".html": "text/html",
        ".js": "text/javascript",
        ".css": "text/css",
        ".svg": "image/svg+xml",
        ".woff2": "font/woff2",
      }[extname(file)] ?? "application/octet-stream",
    )
    res.end(await readFile(file))
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise<void>((done) => server.listen(0, "127.0.0.1", done))
const origin = "http://127.0.0.1:" + (server.address() as { port: number }).port
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const frameworks = ["react", "vue", "svelte", "solid"] as const
// All families in both color modes and widths; filter knobs are only for local diagnostics.
const widths = process.argv.includes("--quick") ? [360] : [900, 360]
const themes = ["light", "dark"] as const
const selected = new Set(
  process.argv
    .find((argument) => argument.startsWith("--families="))
    ?.slice("--families=".length)
    .split(",") ?? [],
)
type Framework = (typeof frameworks)[number]
type Theme = (typeof themes)[number]
type Metric = {
  width: number
  height: number
  color: string
  backgroundColor: string
  borderColor: string
  borderWidth: string
  borderRadius: string
  fontSize: string
  fontWeight: string
  lineHeight: string
  boxShadow: string
}
type Entry = {
  framework: Framework
  family: string
  recipe: string
  classification: string
  sources: string[]
  theme: Theme
  width: number
  state: string
  screenshot: string
  viewportOverflow: number
  slots: Record<string, Metric[]>
}
const entries: Entry[] = []
const errors: string[] = []
const differences: {
  family: string
  theme: Theme
  width: number
  state: string
  framework: Framework
  slot: string
  metric: string
  expected: unknown
  actual: unknown
}[] = []

function recipeName(name: string) {
  return name
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase()
}

const overlayOpeners: Record<string, string> = {
  FloatingPanel: "Open notes",
  Popover: "Notification settings",
  Tour: "Start workspace tour",
  Dialog: "Review settings",
  Menu: "Document actions",
  NavigationMenu: "Resources",
  Collapsible: "Advanced settings",
  Toast: "Show notification",
}
const additionalOpen = new Set(["Tooltip", "HoverCard", "Select", "Combobox"])
const hasOpen = (name: string) =>
  !!overlayOpeners[name] || additionalOpen.has(name)

async function openSample(page: Page, name: string, recipe: string) {
  if (overlayOpeners[name]) {
    await page
      .getByRole("button", { name: overlayOpeners[name], exact: true })
      .click()
  } else if (name === "HoverCard") {
    await page
      .getByRole("link", { name: "Studio workspace", exact: true })
      .hover()
  } else if (name === "Tooltip") {
    await page.getByRole("button", { name: "Archive", exact: true }).hover()
  } else if (name === "Select") {
    await page
      .locator('[data-scope="select"][data-part="trigger"]')
      .first()
      .click()
  } else if (name === "Combobox") {
    await page
      .getByRole("combobox", { name: "Assignee", exact: true })
      .fill("Ada")
  }
  if (name === "Toast") {
    await page.getByText("Settings saved", { exact: true }).waitFor()
  } else {
    await page
      .locator('[data-scope="' + recipe + '"][data-part="content"]')
      .first()
      .waitFor({ state: "visible" })
  }
}

async function collect(
  page: Page,
  framework: Framework,
  family: string,
  theme: Theme,
  width: number,
  state: string,
) {
  const recipe = recipeName(family)
  const contract = readyRecipeContracts[recipe]
  assert.ok(contract, recipe + " is missing an anatomy contract")
  const mapping = upstream.components[recipe]
  assert.ok(mapping, recipe + " is missing its upstream classification")
  const component = page
    .locator('#app [data-rd-recipe="' + recipe + '"]')
    .first()
  // Wait two actual rendering frames after framework mounting / open state.
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise<void>((done) =>
      requestAnimationFrame(() => requestAnimationFrame(() => done())),
    )
  })
  const measured = await component.evaluate(
    (element, { recipe, contract }) => {
      const slots: Record<string, Metric[]> = {}
      for (const slot of contract.slots) {
        const selector =
          contract.targets[slot] ??
          '[data-scope="' +
            recipe +
            '"][data-part="' +
            slot.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()) +
            '"]'
        const nodes =
          selector === ":scope"
            ? [element]
            : [
                ...(element.matches(selector) ? [element] : []),
                ...Array.from(element.querySelectorAll(selector)),
              ].filter((node) => node.closest("[data-rd-recipe]") === element)
        slots[slot] = nodes.flatMap((node) => {
          const bounds = node.getBoundingClientRect()
          const style = getComputedStyle(node)
          if (
            bounds.width <= 0 ||
            bounds.height <= 0 ||
            style.visibility === "hidden" ||
            style.display === "none"
          )
            return []
          return [
            {
              width: bounds.width,
              height: bounds.height,
              color: style.color,
              backgroundColor: style.backgroundColor,
              borderColor: style.borderTopColor,
              borderWidth: style.borderTopWidth,
              borderRadius: style.borderRadius,
              fontSize: style.fontSize,
              fontWeight: style.fontWeight,
              lineHeight: style.lineHeight,
              boxShadow: style.boxShadow,
            },
          ]
        })
      }
      return {
        slots,
        viewportOverflow: Math.max(
          0,
          document.documentElement.scrollWidth - window.innerWidth,
        ),
      }
    },
    { recipe, contract },
  )
  // Some families (e.g. Label) use roots without data-scope attributes; the existing
  // recipe contract is authoritative. Toast is intentionally empty before triggering.
  assert.ok(
    (family === "Toast" && state === "default") ||
      Object.values(measured.slots).some((nodes) => nodes.length > 0),
    "No visible contract slots: " +
      [framework, family, theme, width, state].join("/"),
  )
  const folder = join(output, theme, String(width), family)
  await mkdir(folder, { recursive: true })
  const screenshot = join(folder, framework + "-" + state + ".png")
  // Viewport captures intentionally include surrounding overlay/backdrop and clipping.
  await page.screenshot({ path: screenshot, animations: "disabled" })
  entries.push({
    framework,
    family,
    recipe,
    classification:
      mapping.kind === "extension"
        ? "independent-extension"
        : "source-mapped-reference",
    sources: mapping.files,
    theme,
    width,
    state,
    screenshot: screenshot.slice(output.length + 1),
    ...measured,
  })
}

async function runProfile(framework: Framework, theme: Theme, width: number) {
  const page = await browser.newPage({ viewport: { width, height: 720 } })
  page.setDefaultTimeout(8_000)
  let context = ""
  page.on("pageerror", (error) => errors.push(context + ": " + error.message))
  await page.emulateMedia({ reducedMotion: "reduce" })
  const init = async () => {
    await page.goto(origin)
    await page.waitForFunction(() => Boolean(window.catalogNames))
    await page.evaluate((theme) => {
      document.documentElement.dataset.rdTheme =
        theme === "dark" ? "dark" : "default"
      document.querySelector<HTMLElement>("#app")!.style.width =
        "min(640px, 100%)"
    }, theme)
  }
  try {
    await init()
    const names: string[] = await page.evaluate(() => window.catalogNames)
    assert.equal(names.length, 47)
    for (const family of names) {
      if (selected.size && !selected.has(family)) continue
      const recipe = recipeName(family)
      context = [framework, theme, width, family].join("/")
      try {
        // Fresh document for all floating content to isolate focus, timers, and locks.
        if (hasOpen(family)) await init()
        await page.mouse.move(0, 0)
        await page.evaluate(
          ({ framework, family }) => window.mountSample(framework, family),
          { framework, family },
        )
        await page
          .locator('#app [data-rd-recipe="' + recipe + '"]')
          .first()
          .waitFor({ state: "attached" })
        await collect(page, framework, family, theme, width, "default")
        if (hasOpen(family)) {
          await openSample(page, family, recipe)
          await collect(page, framework, family, theme, width, "open")
        }
      } catch (error) {
        errors.push(context + ": " + String(error))
        // A broken overlay must not poison the next family.
        await init()
      }
    }
    console.log("Element Plus evidence", framework, theme, width, "finished")
  } finally {
    await page.close()
  }
}

try {
  // Run adapters concurrently within a profile; deterministic order in the saved report.
  for (const theme of themes) {
    for (const width of widths) {
      await Promise.all(
        frameworks.map((framework) => runProfile(framework, theme, width)),
      )
    }
  }
  // Compare identical Ready fixture states across frameworks, not to upstream Vue.
  const groups = new Map<string, Entry[]>()
  for (const entry of entries) {
    const key = [entry.family, entry.theme, entry.width, entry.state].join("/")
    const group = groups.get(key) ?? []
    group.push(entry)
    groups.set(key, group)
  }
  for (const group of groups.values()) {
    const expected = group.find((entry) => entry.framework === "react")
    if (!expected) continue
    for (const actual of group) {
      if (actual === expected) continue
      const add = (
        slot: string,
        metric: string,
        left: unknown,
        right: unknown,
      ) =>
        differences.push({
          family: actual.family,
          theme: actual.theme,
          width: actual.width,
          state: actual.state,
          framework: actual.framework,
          slot,
          metric,
          expected: left,
          actual: right,
        })
      for (const [slot, left] of Object.entries(expected.slots)) {
        const right = actual.slots[slot] ?? []
        if (left.length !== right.length)
          add(slot, "visibleCount", left.length, right.length)
        for (let i = 0; i < Math.min(left.length, right.length); i++) {
          for (const key of Object.keys(left[i]) as (keyof Metric)[]) {
            const a = left[i][key],
              b = right[i][key]
            // A single physical pixel is tolerated for rounding. Color and other CSS
            // values must match exactly. Differences are report findings, not hidden.
            const mismatch =
              typeof a === "number" && typeof b === "number"
                ? Math.abs(a - b) > 1
                : a !== b
            if (mismatch) add(slot + "[" + i + "]", key, a, b)
          }
        }
      }
    }
  }
} finally {
  entries.sort((a, b) =>
    [a.family, a.theme, a.width, a.state, a.framework]
      .join("/")
      .localeCompare(
        [b.family, b.theme, b.width, b.state, b.framework].join("/"),
      ),
  )
  differences.sort((a, b) =>
    [a.family, a.theme, a.width, a.state, a.framework, a.slot, a.metric]
      .join("/")
      .localeCompare(
        [
          b.family,
          b.theme,
          b.width,
          b.state,
          b.framework,
          b.slot,
          b.metric,
        ].join("/"),
      ),
  )
  const overflow = entries
    .filter((entry) => entry.viewportOverflow > 1)
    .map(({ family, framework, theme, width, state, viewportOverflow }) => ({
      family,
      framework,
      theme,
      width,
      state,
      viewportOverflow,
    }))
  await writeFile(
    join(output, "results.json"),
    JSON.stringify(
      {
        methodology:
          "Actual native Ready catalog with generated Element Plus CSS only; static settled screenshot and slot comparison across React, Vue, Svelte, Solid. independent-extension denotes Element Plus design-language adaptation, not upstream implementation parity. Upstream comparisons and actual animation lifecycle are separate suites.",
        baseline: "react",
        profiles: { themes, widths, height: 720 },
        familyCount: new Set(entries.map((entry) => entry.family)).size,
        screenshotCount: entries.length,
        runtimeErrors: errors,
        overflow,
        differences,
        entries,
      },
      null,
      2,
    ),
  )
  await browser.close()
  server.close()
}
assert.deepEqual(errors, [], "Catalog evidence encountered runtime failures")
if (process.argv.includes("--strict")) {
  assert.deepEqual(
    differences,
    [],
    "Native adapter parity mismatches; see results.json",
  )
  assert.ok(
    entries.every((entry) => entry.viewportOverflow <= 1),
    "Viewport overflow; see results.json",
  )
}
console.log(
  "Catalog visual evidence:",
  entries.length,
  "screenshots;",
  differences.length,
  "cross-adapter discrepancies;",
  entries.filter((entry) => entry.viewportOverflow > 1).length,
  "overflow entries. See artifacts/element-plus-reference/comparisons/catalog/results.json",
)
