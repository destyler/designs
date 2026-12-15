/** Real Element Plus active-bar motion and native four-framework Tabs regression. */
import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { createServer } from "node:http"
import { readFile, realpath, mkdir, writeFile } from "node:fs/promises"
import { extname, join, resolve, sep } from "node:path"
import { chromium, type Page } from "playwright"

const onlyShadcn = process.argv.includes("--shadcn-only")
const root = resolve("artifacts/element-plus-reference")
const output = join(
  root,
  onlyShadcn ? "comparisons/tabs-motion-shadcn" : "comparisons/tabs-motion",
)
await mkdir(output, { recursive: true })
const source = JSON.parse(
  await readFile("packages/presets/element-plus/UPSTREAM.json", "utf8"),
)
if (!onlyShadcn)
  assert.equal(
    "sha512-" +
      createHash("sha512")
        .update(
          await readFile(join(root, "element-plus-" + source.version + ".tgz")),
        )
        .digest("base64"),
    source.tarballIntegrity,
  )
const native = onlyShadcn
  ? null
  : await realpath("artifacts/system-catalog-element-plus/dist")
const shadcn =
  onlyShadcn || process.argv.includes("--shadcn")
    ? await realpath("artifacts/system-catalog-nova/dist")
    : null
const official = join(root, "package")
const paths: Record<string, string> = {
  "/vue.js": resolve("node_modules/vue/dist/vue.global.prod.js"),
  "/upstream.js": join(official, "dist/index.full.min.js"),
  "/upstream.css": join(official, "dist/index.css"),
  "/upstream-dark.css": join(official, "theme-chalk/dark/css-vars.css"),
}
const items = [
  { value: "first", label: "Short", content: "First panel" },
  { value: "middle", label: "A much longer tab", content: "Middle panel" },
  { value: "disabled", label: "Off", content: "Unavailable", disabled: true },
  { value: "last", label: "Last tab", content: "Last panel" },
]
const html = `<!doctype html><html><head><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/upstream.css"><link rel="stylesheet" href="/upstream-dark.css"></head><body><div id="app" style="width:min(640px,100%)"></div><script src="/vue.js"></script><script src="/upstream.js"></script><script>
const { h, createApp, ref } = Vue;
window.mountOfficial = orientation => {
  const value = ref("first");
  const items = ${JSON.stringify(items)};
  createApp({setup:()=>()=>h(ElementPlus.ElTabs,{
    modelValue:value.value, "onUpdate:modelValue":v=>value.value=v,
    tabPosition:orientation==="vertical"?"left":"top",
  },()=>items.map(item=>h(ElementPlus.ElTabPane,{
    key:item.value,name:item.value,label:item.label,disabled:item.disabled,
  },()=>item.content)))}).use(ElementPlus).mount("#app");
}
</script></body></html>`
const server = createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url ?? "/", "http://127.0.0.1").pathname
    if (pathname === "/official") {
      res.setHeader("Content-Type", "text/html")
      return res.end(html)
    }
    const useShadcn = Boolean(shadcn && pathname.startsWith("/shadcn/"))
    const base = useShadcn ? shadcn! : native
    if (!base) return res.writeHead(404).end()
    const relative = useShadcn ? pathname.slice("/shadcn".length) : pathname
    const file =
      paths[pathname] ??
      (await realpath(
        resolve(base, "." + (relative === "/" ? "/index.html" : relative)),
      ))
    if (!paths[pathname] && !file.startsWith(base + sep))
      return res.writeHead(404).end()
    res.setHeader(
      "Content-Type",
      {
        ".html": "text/html",
        ".js": "text/javascript",
        ".css": "text/css",
        ".woff2": "font/woff2",
      }[extname(file)] ?? "application/octet-stream",
    )
    res.end(await readFile(file))
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise<void>((done) => server.listen(0, "127.0.0.1", done))
const url = "http://127.0.0.1:" + (server.address() as { port: number }).port
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const frameworks = ["react", "vue", "svelte", "solid"]
const results: unknown[] = []
const orientations = ["horizontal", "vertical"]
const close = (a: number, b: number, message: string) =>
  assert.ok(Math.abs(a - b) <= 1.25, message + ": " + a + " vs " + b)

function selectors(upstream: boolean) {
  return upstream
    ? {
        indicator: ".el-tabs__active-bar",
        list: ".el-tabs__nav-wrap",
        trigger: '[role="tab"]',
      }
    : {
        indicator: '[data-scope="tabs"][data-part="indicator"]',
        list: '[data-scope="tabs"][data-part="list"]',
        trigger: '[role="tab"]',
      }
}

async function measure(page: Page, upstream: boolean) {
  return await page.evaluate(({ indicator, list, trigger }) => {
    const bar = document.querySelector<HTMLElement>(indicator)!
    const listNode = document.querySelector<HTMLElement>(list)!
    const selected = document.querySelector<HTMLElement>(
      trigger + '[aria-selected="true"]',
    )!
    const barRect = bar.getBoundingClientRect()
    const listRect = listNode.getBoundingClientRect()
    const rect = selected.getBoundingClientRect()
    const css = getComputedStyle(selected)
    return {
      x: barRect.x,
      y: barRect.y,
      width: barRect.width,
      height: barRect.height,
      selectedX: rect.x + Number.parseFloat(css.paddingLeft),
      selectedWidth:
        rect.width -
        Number.parseFloat(css.paddingLeft) -
        Number.parseFloat(css.paddingRight),
      selectedY: rect.y,
      selectedHeight: rect.height,
      listX: listRect.x,
      listY: listRect.y,
      listRight: listRect.right,
      listBottom: listRect.bottom,
      triggerLeftPadding: css.paddingLeft,
      triggerRightPadding: css.paddingRight,
      background: getComputedStyle(bar).backgroundColor,
      orientation: selected
        .closest("[role=tablist]")!
        .getAttribute("aria-orientation"),
    }
  }, selectors(upstream))
}

async function capture(page: Page, upstream: boolean, label: string) {
  const { indicator, trigger } = selectors(upstream)
  // Record animation events and actual rendered rects before the real click.
  await page.evaluate(
    ({ indicator }) => {
      const node = document.querySelector<HTMLElement>(indicator)!
      const rect = () => {
        const r = node.getBoundingClientRect()
        return { x: r.x, y: r.y, width: r.width, height: r.height }
      }
      const state = {
        begin: performance.now(),
        initial: rect(),
        frames: [] as {
          time: number
          x: number
          y: number
          width: number
          height: number
        }[],
        transitions: [] as {
          type: string
          property: string
          elapsed: number
          duration: string
          timing: string
        }[],
      }
      const listener = (e: TransitionEvent) => {
        const css = getComputedStyle(node)
        state.transitions.push({
          type: e.type,
          property: e.propertyName,
          elapsed: e.elapsedTime,
          duration: css.transitionDuration,
          timing: css.transitionTimingFunction,
        })
      }
      for (const name of [
        "transitionrun",
        "transitionstart",
        "transitionend",
        "transitioncancel",
      ])
        node.addEventListener(name, listener)
      const sample = () => {
        state.frames.push({ time: performance.now() - state.begin, ...rect() })
        if (performance.now() - state.begin < 850) requestAnimationFrame(sample)
        else
          for (const name of [
            "transitionrun",
            "transitionstart",
            "transitionend",
            "transitioncancel",
          ])
            node.removeEventListener(name, listener)
      }
      requestAnimationFrame(sample)
      window.__tabsMotion = state
    },
    { indicator },
  )
  await page.locator(trigger).filter({ hasText: label }).click()
  await page.waitForFunction(
    () => performance.now() - window.__tabsMotion.begin >= 880,
  )
  return await page.evaluate(() => window.__tabsMotion)
}

function geometry(
  rect: Awaited<ReturnType<typeof measure>>,
  orientation: string,
  context: string,
) {
  assert.equal(rect.background, "rgb(64, 158, 255)", context + " primary bar")
  if (orientation === "horizontal") {
    close(rect.x, rect.selectedX, context + " horizontal bar starts at label")
    close(
      rect.width,
      rect.selectedWidth,
      context + " horizontal bar covers label",
    )
    close(
      rect.y + rect.height,
      rect.listBottom,
      context + " horizontal bar sits at bottom",
    )
    close(rect.height, 2, context + " horizontal bar 2px")
  } else {
    close(
      rect.x + rect.width,
      rect.listRight,
      context + " vertical bar sits at right",
    )
    close(
      rect.y,
      rect.selectedY,
      context + " vertical bar starts at selected tab",
    )
    close(
      rect.height,
      rect.selectedHeight,
      context + " vertical bar covers selected tab",
    )
    close(rect.width, 2, context + " vertical bar 2px")
  }
}

function verifyMotion(
  trace: Awaited<ReturnType<typeof capture>>,
  end: Awaited<ReturnType<typeof measure>>,
  orientation: string,
  context: string,
) {
  const axis = orientation === "horizontal" ? "x" : "y"
  const initial = trace.initial[axis]
  const final = end[axis]
  assert.ok(Math.abs(final - initial) > 10, context + " selected tab must move")
  const movingFrames = trace.frames.filter(
    (frame) =>
      frame[axis] > Math.min(initial, final) + 1 &&
      frame[axis] < Math.max(initial, final) - 1,
  )
  assert.ok(
    movingFrames.length >= 3,
    context + " active bar must render intermediate positions",
  )
  assert.ok(
    trace.transitions.some(
      (e) =>
        e.type === "transitionend" &&
        e.property === "transform" &&
        Math.abs(e.elapsed - 0.3) < 0.025,
    ),
    context + " transform transition must complete after 300ms",
  )
  assert.ok(
    trace.transitions.some(
      (e) =>
        e.type === "transitionstart" &&
        e.timing.includes("cubic-bezier(0.645, 0.045, 0.355, 1)"),
    ),
    context + " official easing",
  )
  if (orientation === "horizontal") {
    assert.ok(
      trace.transitions.some(
        (e) =>
          e.type === "transitionend" &&
          e.property === "width" &&
          Math.abs(e.elapsed - 0.3) < 0.025,
      ),
      context + " width must animate too",
    )
  }
}

async function mount(
  page: Page,
  framework: string,
  orientation: string,
  upstream = false,
  old = false,
) {
  await page.goto(url + (upstream ? "/official" : old ? "/shadcn/" : "/"))
  if (upstream) {
    await page.waitForFunction(() => typeof window.mountOfficial === "function")
    await page.evaluate(
      (orientation) => window.mountOfficial(orientation),
      orientation,
    )
  } else {
    await page.waitForFunction(() => Boolean(window.catalogNames))
    await page.evaluate(
      ({ framework, orientation, items }) => {
        document.documentElement.dataset.rdTheme = "default"
        document.querySelector<HTMLElement>("#app")!.style.width =
          "min(640px,100%)"
        return window.mountSample(framework, "Tabs", {
          orientation,
          items,
          defaultValue: "first",
          slotProps: { indicator: { className: "ready-tab-motion" } },
        })
      },
      { framework, orientation, items },
    )
  }
  if (!old) {
    await page
      .locator(selectors(upstream).indicator)
      .waitFor({ state: "visible" })
    await page.waitForFunction(
      ({ indicator, orientation }) => {
        const box = document
          .querySelector<HTMLElement>(indicator)!
          .getBoundingClientRect()
        return orientation === "horizontal" ? box.width > 5 : box.height > 5
      },
      { indicator: selectors(upstream).indicator, orientation },
    )
  }
  await page.waitForTimeout(100)
}

try {
  if (!onlyShadcn)
    for (const orientation of orientations) {
      for (const framework of ["upstream", ...frameworks]) {
        const upstream = framework === "upstream"
        const context = framework + "/" + orientation
        const page = await browser.newPage({
          viewport: { width: 900, height: 500 },
        })
        page.setDefaultTimeout(8_000)
        try {
          await mount(page, framework, orientation, upstream)
          const initial = await measure(page, upstream)
          geometry(initial, orientation, context + "/first")
          if (orientation === "horizontal")
            assert.equal(initial.triggerLeftPadding, "0px")
          if (!upstream) {
            assert.equal(
              await page
                .locator(selectors(false).indicator)
                .getAttribute("aria-hidden"),
              "true",
            )
            assert.ok(await page.locator(".ready-tab-motion").count())
          }
          const middle = await capture(page, upstream, "A much longer tab")
          const middleEnd = await measure(page, upstream)
          geometry(middleEnd, orientation, context + "/middle")
          verifyMotion(middle, middleEnd, orientation, context + "/middle")
          await page.screenshot({
            path: join(output, context.replace("/", "-") + "-middle.png"),
          })
          const last = await capture(page, upstream, "Last tab")
          const lastEnd = await measure(page, upstream)
          geometry(lastEnd, orientation, context + "/last")
          verifyMotion(last, lastEnd, orientation, context + "/last")
          if (orientation === "horizontal")
            assert.equal(lastEnd.triggerRightPadding, "0px")
          await page.screenshot({
            path: join(output, context.replace("/", "-") + "-last.png"),
          })
          results.push({
            framework,
            orientation,
            initial,
            middle,
            middleEnd,
            last,
            lastEnd,
          })

          if (!upstream) {
            await page.emulateMedia({ reducedMotion: "reduce" })
            const trace = await capture(page, false, "Short")
            const end = await measure(page, false)
            geometry(end, orientation, context + "/reduced")
            assert.ok(
              !trace.transitions.some(
                (event) =>
                  event.type === "transitionrun" &&
                  event.property === "transform",
              ),
              context + " reduced motion must not start a transform transition",
            )
            results.push({
              framework,
              orientation,
              state: "reduced-motion",
              trace,
              end,
            })
          }
        } finally {
          await page.close()
        }
      }
    }
  if (shadcn) {
    for (const framework of frameworks) {
      const page = await browser.newPage({
        viewport: { width: 900, height: 500 },
      })
      try {
        await mount(page, framework, "horizontal", false, true)
        const bar = page.locator(selectors(false).indicator)
        await bar.waitFor({ state: "attached" })
        assert.equal(
          await bar.evaluate((node) => getComputedStyle(node).display),
          "none",
        )
        const first = page.getByRole("tab", { name: "Short", exact: true })
        const middle = page.getByRole("tab", {
          name: "A much longer tab",
          exact: true,
        })
        assert.equal(await first.getAttribute("aria-selected"), "true")
        assert.notEqual(
          await first.evaluate((node) => getComputedStyle(node).boxShadow),
          "none",
        )
        await middle.click()
        assert.equal(await middle.getAttribute("aria-selected"), "true")
        assert.notEqual(
          await middle.evaluate((node) => getComputedStyle(node).boxShadow),
          "none",
        )
        assert.equal(
          await bar.evaluate((node) => getComputedStyle(node).display),
          "none",
        )
        results.push({
          framework,
          preset: "shadcn",
          state: "static-selection-preserved",
        })
      } finally {
        await page.close()
      }
    }
  }
} finally {
  await writeFile(
    join(output, "results.json"),
    JSON.stringify(results, null, 2),
  )
  await browser.close()
  server.close()
}
console.log(
  onlyShadcn
    ? "Shadcn Tabs: hidden native indicator and existing static selected trigger verified."
    : "Element Plus Tabs: actual upstream and four-framework 300ms transforms, dimensions, vertical and reduced-motion verified.",
  results.length,
  "records",
)
