/** Real Canvas popup position and hit testing during viewport and scroll changes. */
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { mkdir, readFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, firefox, webkit, type Page } from "playwright"

const dist = resolve(process.env.STORYBOOK_DIST ?? "artifacts/storybook")
const origin = "http://storybook-autocomplete-positioning.test"
const querySize = process.argv.includes("--query-size")
const reference =
  process.env.EP_REFERENCE_DIR ??
  (querySize
    ? resolve("artifacts/element-plus-autocomplete-reference")
    : undefined)
const upstream = {
  "/vue.js": resolve("node_modules/vue/dist/vue.global.prod.js"),
  "/upstream.js": reference + "/package/dist/index.full.min.js",
  "/upstream.css": reference + "/package/dist/index.css",
}
if (reference) {
  const pin = JSON.parse(
    await readFile("packages/presets/element-plus/UPSTREAM.json", "utf8"),
  )
  const archivePath = reference + "/element-plus-" + pin.version + ".tgz"
  if (!process.env.EP_REFERENCE_DIR) {
    await mkdir(reference, { recursive: true })
    execFileSync(
      "npm",
      [
        "pack",
        "element-plus@" + pin.version,
        "--ignore-scripts",
        "--pack-destination",
        reference,
        "--quiet",
      ],
      { stdio: "inherit" },
    )
  }
  const archive = await readFile(archivePath)
  assert.equal(
    "sha512-" + createHash("sha512").update(archive).digest("base64"),
    pin.tarballIntegrity,
  )
  if (!process.env.EP_REFERENCE_DIR) {
    execFileSync("tar", [
      "-xzf",
      archivePath,
      "-C",
      reference,
      "package/dist/index.full.min.js",
      "package/dist/index.css",
    ])
  }
}
const mime: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
}
const browserName = (process.argv
  .find((arg) => arg.startsWith("--browser="))
  ?.slice(10) ?? "chromium") as "chromium" | "firefox" | "webkit"
assert.ok(["chromium", "firefox", "webkit"].includes(browserName))
const browser = await { chromium, firefox, webkit }[browserName].launch({
  executablePath: process.env[browserName.toUpperCase() + "_PATH"],
})
const probe = process.argv.includes("--probe")
const cities = ["Paris", "Porto", "Seattle", "Tokyo", "東京"]
const suggestions = querySize
  ? `(${JSON.stringify(cities)}).filter(value=>value.toLowerCase().startsWith(q.toLowerCase()))`
  : JSON.stringify(cities)
const referenceHtml = `<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="/upstream.css"><div id="ref" style="width:320px"></div><script src="/vue.js"></script><script src="/upstream.js"></script>
<script>const {h, ref, createApp}=Vue;const v=ref("");createApp({render:()=>h(ElementPlus.ElAutocomplete,{modelValue:v.value,"onUpdate:modelValue":s=>v.value=s,placeholder:"City",fetchSuggestions:(q,cb)=>cb(${suggestions}.map(value=>({value})))})}).use(ElementPlus).mount("#ref");</script>`
const measures = []
async function install(page: Page) {
  page.setDefaultTimeout(25_000)
  await page.route(origin + "/**", async (route) => {
    const path = new URL(route.request().url()).pathname
    if (reference && path === "/ref.html")
      return route.fulfill({ body: referenceHtml, contentType: "text/html" })
    const file =
      upstream[path as keyof typeof upstream] ?? resolve(dist, "." + path)
    if (
      !upstream[path as keyof typeof upstream] &&
      !file.startsWith(dist + sep)
    )
      return route.abort()
    try {
      await route.fulfill({
        body: await readFile(file),
        contentType: mime[extname(file)] ?? "application/octet-stream",
      })
    } catch {
      await route.abort()
    }
  })
}
const toolkit = {
  input: "[data-scope=autocomplete][data-part=input]",
  content: "[data-scope=autocomplete][data-part=content]",
  row: "[data-scope=autocomplete][data-part=item]",
}
const official = {
  input: "#ref input",
  content: ".el-autocomplete-suggestion",
  row: ".el-autocomplete-suggestion [role=option]",
}
async function measure(page: Page, selectors: typeof toolkit) {
  return page.evaluate(({ input, content, row }) => {
    const control = document.querySelector(input)!
    const list = document.querySelector(content)!
    const first = document.querySelector(row)!
    const i = control.getBoundingClientRect()
    const l = list.getBoundingClientRect()
    const r = first.getBoundingClientRect()
    const target = document.elementFromPoint(r.left + 20, r.top + r.height / 2)
    return {
      inputTop: Math.round(i.top),
      inputBottom: Math.round(i.bottom),
      listTop: Math.round(l.top),
      listBottom: Math.round(l.bottom),
      firstTop: Math.round(r.top),
      firstHit: Boolean(target && first.contains(target)),
      viewport: innerHeight,
      focused: document.activeElement === control,
      color: getComputedStyle(list).backgroundColor,
      documentWidth: document.documentElement.scrollWidth,
    }
  }, selectors)
}
async function run(
  framework: string,
  preset: string,
  theme: string,
  mode: "resize" | "scroll",
) {
  const isReference = framework === "official"
  const selectors = isReference ? official : toolkit
  const page = await browser.newPage({
    viewport: { width: 900, height: 720 },
    reducedMotion: "reduce",
  })
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await install(page)
  try {
    await page.goto(
      isReference
        ? origin + "/ref.html"
        : `${origin}/iframe.html?id=${framework}-autocomplete--default&viewMode=story&globals=readyPreset:${preset};readyTheme:${theme}`,
      { waitUntil: "domcontentloaded" },
    )
    await page.locator(selectors.input).waitFor()
    const hostSelector = isReference
      ? "#ref"
      : '[data-ready-story="Autocomplete"]'
    await page.evaluate(
      ({ hostSelector, mode }) => {
        const host = document.querySelector<HTMLElement>(hostSelector)!
        if (mode === "resize") {
          Object.assign(host.style, {
            position: "fixed",
            top: "244px",
            left: "20px",
            width: "320px",
            margin: "0",
            padding: "0",
          })
        } else {
          const scroll = document.createElement("section")
          scroll.id = "autocomplete-scroll-fixture"
          Object.assign(scroll.style, {
            position: "fixed",
            top: "100px",
            left: "20px",
            width: "360px",
            height: "96px",
            overflow: "auto",
          })
          const wrapper = document.createElement("div")
          Object.assign(wrapper.style, {
            padding: "26px 6px 240px",
            minHeight: "360px",
          })
          host.before(scroll)
          scroll.append(wrapper)
          wrapper.append(host)
          Object.assign(host.style, {
            display: "block",
            width: "320px",
            margin: "0",
            padding: "0",
          })
        }
      },
      { hostSelector, mode },
    )
    const input = page.locator(selectors.input)
    await input.focus()
    await page.locator(selectors.row).first().waitFor()
    await page.waitForTimeout(360)
    const before = await measure(page, selectors)
    if (mode === "resize")
      await page.setViewportSize({ width: 900, height: 350 })
    else
      await page.locator("#autocomplete-scroll-fixture").evaluate((node) => {
        node.scrollTop = 16
      })
    if (probe) {
      await page.waitForTimeout(750)
    } else {
      // setViewportSize changes viewport values synchronously in WebKit,
      // then delivers resize + RAF later. Wait for actual rendered geometry.
      await page.waitForFunction(
        ({ selectors, mode, before }) => {
          const control = document.querySelector(selectors.input)
          const list = document.querySelector(selectors.content)
          if (!control || !list) return false
          const anchor = control.getBoundingClientRect()
          const popup = list.getBoundingClientRect()
          if (mode === "resize")
            return innerHeight === 350 && popup.bottom <= anchor.top + 1
          const movement = before.inputTop - anchor.top
          return (
            movement > 1 &&
            Math.abs(movement - (before.listTop - popup.top)) <= 2
          )
        },
        { selectors, mode, before },
        { timeout: 10_000 },
      )
    }
    const after = await measure(page, selectors)
    const record = { framework, preset, theme, mode, before, after }
    measures.push(record)
    console.log(JSON.stringify(record))
    if (probe) return
    assert.equal(after.focused, true)
    assert.equal(
      after.firstHit,
      true,
      "option must remain physically reachable",
    )
    assert.ok(
      after.listTop >= 0 && after.listBottom <= after.viewport + 1,
      "list must remain in viewport",
    )
    if (!isReference) {
      assert.equal(
        await page.locator("html").getAttribute("data-rd-preset"),
        preset,
      )
      assert.equal(
        await page.locator("html").getAttribute("data-rd-theme"),
        theme,
      )
      assert.notEqual(after.color, "rgba(0, 0, 0, 0)")
      assert.equal(
        after.color,
        before.color,
        "repositioning must not escape preset scope",
      )
    }
    if (mode === "resize") {
      assert.ok(before.listTop >= before.inputBottom)
      assert.ok(
        after.listBottom <= after.inputTop,
        "open list must flip, not wait for blur",
      )
    } else {
      assert.ok(
        before.firstHit,
        "ordinary scroll ancestor must not clip suggestions",
      )
      assert.equal(
        Math.abs(
          before.inputTop - after.inputTop - (before.listTop - after.listTop),
        ) <= 2,
        true,
        "track live scrolling anchor",
      )
    }
    if (!isReference) {
      assert.equal(
        await input.getAttribute("aria-controls"),
        await page.locator(selectors.content).getAttribute("id"),
      )
      await input.press("ArrowDown")
      assert.equal(
        await input.getAttribute("aria-activedescendant"),
        await page.locator(selectors.row).first().getAttribute("id"),
      )
      await input.press("Escape")
      await page.locator(selectors.content).waitFor({ state: "hidden" })
      assert.equal(
        await input.evaluate((node) => node === document.activeElement),
        true,
      )
      assert.equal(await input.getAttribute("aria-expanded"), "false")
    }
    assert.deepEqual(errors, [])
  } finally {
    await page.close()
  }
}
async function runQuerySize(framework: string, preset: string, theme: string) {
  const isReference = framework === "official"
  const selectors = isReference ? official : toolkit
  const page = await browser.newPage({
    viewport: { width: 900, height: 360 },
    reducedMotion: "reduce",
  })
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await install(page)
  try {
    await page.goto(
      isReference
        ? origin + "/ref.html"
        : `${origin}/iframe.html?id=${framework}-autocomplete--default&viewMode=story&globals=readyPreset:${preset};readyTheme:${theme}`,
      { waitUntil: "domcontentloaded" },
    )
    const input = page.locator(selectors.input)
    await input.waitFor()
    await page.evaluate(
      ({ hostSelector, inputSelector }) => {
        const host = document.querySelector<HTMLElement>(hostSelector)!
        Object.assign(host.style, {
          position: "fixed",
          top: "0",
          left: "20px",
          width: "320px",
          margin: "0",
          padding: "0",
        })
        const anchor = document
          .querySelector(inputSelector)!
          .getBoundingClientRect()
        host.style.top = `${235 - anchor.top}px`
      },
      {
        hostSelector: isReference
          ? "#ref"
          : '[data-ready-story="Autocomplete"]',
        inputSelector: selectors.input,
      },
    )
    await input.focus()
    const trace = []
    for (const query of ["", "Tokyo", ""]) {
      if (query || trace.length) await input.fill(query)
      const expected = cities.filter((city) => city.startsWith(query))
      await page.waitForFunction(
        ({ row, expected }) => {
          const rows = [...document.querySelectorAll<HTMLElement>(row)].filter(
            (el) =>
              el.getClientRects().length &&
              getComputedStyle(el).visibility === "visible",
          )
          return (
            JSON.stringify(rows.map((el) => el.textContent?.trim())) ===
            JSON.stringify(expected)
          )
        },
        { row: selectors.row, expected },
      )
      const measurement = await page.evaluate(
        async ({ input, content, row }) => {
          const field = document.querySelector(input)!
          const list = document.querySelector(content)!
          const popup =
            list.closest("[data-popper-placement], [data-part=positioner]") ??
            list
          let previous = ""
          let stable = 0
          for (let frame = 0; frame < 120 && stable < 4; frame++) {
            await new Promise(requestAnimationFrame)
            const rect = list.getBoundingClientRect()
            const now = [
              rect.top,
              rect.bottom,
              list.scrollHeight,
              popup.getAttribute("data-popper-placement"),
              popup.getAttribute("data-placement"),
            ].join(":")
            const animating = popup
              .getAnimations({ subtree: true })
              .some(
                (animation) =>
                  animation.pending || animation.playState === "running",
              )
            stable = now === previous && !animating ? stable + 1 : 0
            previous = now
          }
          const anchor = field.getBoundingClientRect()
          const box = list.getBoundingClientRect()
          const rows = [...document.querySelectorAll(row)]
          const hit = (element: Element) => {
            const rect = element.getBoundingClientRect()
            return element.contains(
              document.elementFromPoint(
                rect.left + 20,
                rect.top + rect.height / 2,
              ),
            )
          }
          return {
            stable: stable >= 4,
            side:
              box.bottom <= anchor.top + 1
                ? "top"
                : box.top >= anchor.bottom - 1
                  ? "bottom"
                  : "overlap",
            placement:
              popup.getAttribute("data-popper-placement") ??
              popup.getAttribute("data-placement"),
            anchor: [anchor.top, anchor.bottom],
            popup: [box.top, box.bottom],
            names: rows.map((el) => el.textContent?.trim()),
            firstHit: hit(rows[0]!),
            lastHit: hit(rows.at(-1)!),
            focused: document.activeElement === field,
          }
        },
        selectors,
      )
      trace.push(measurement)
    }
    console.log(
      JSON.stringify({ framework, preset, theme, mode: "query-size", trace }),
    )
    measures.push(trace)
    if (!probe) {
      assert.deepEqual(
        trace.map((item) => item.side),
        ["top", "bottom", "top"],
        "reposition when results shrink and grow",
      )
      for (const item of trace) {
        assert.ok(item.stable, "popup geometry should settle")
        assert.ok(item.focused, "reposition without blurring the input")
        assert.ok(
          item.firstHit && item.lastHit,
          "first and last results should both be reachable",
        )
      }
      assert.deepEqual(errors, [])
    }
  } finally {
    await page.close()
  }
}

try {
  const filter = (name: string, value: string) =>
    !process.argv.some((arg) => arg.startsWith("--" + name + "=")) ||
    process.argv.includes("--" + name + "=" + value)
  const modes = querySize
    ? (["query-size"] as const)
    : (["resize", "scroll"] as const)
  for (const mode of modes) {
    const check = (framework: string, preset: string, theme: string) =>
      mode === "query-size"
        ? runQuerySize(framework, preset, theme)
        : run(framework, preset, theme, mode)
    if (reference) await check("official", "element-plus", "default")
    for (const framework of ["react", "vue", "solid", "svelte"])
      if (filter("framework", framework))
        for (const preset of ["element-plus", "shadcn"])
          if (filter("preset", preset))
            for (const theme of ["default", "dark"])
              if (filter("theme", theme)) await check(framework, preset, theme)
  }
} finally {
  await browser.close()
}
assert.ok(measures.length)
console.log(
  "Autocomplete " +
    browserName +
    ": " +
    measures.length +
    " positioning profiles",
)
