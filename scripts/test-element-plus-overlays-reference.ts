/** Render pinned Element Plus overlays and compare mapped slots with all four real Ready adapters. */
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { createServer } from "node:http"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { extname, join, resolve, sep } from "node:path"
import { chromium, type Page, type Locator } from "playwright"

const shadcnOnly = process.argv.includes("--shadcn-arrow-only")
const source = JSON.parse(
  readFileSync("packages/presets/element-plus/UPSTREAM.json", "utf8"),
)
const root = resolve("artifacts/element-plus-reference")
mkdirSync(root, { recursive: true })
const archive = join(root, "element-plus-" + source.version + ".tgz")
if (!shadcnOnly && !existsSync(archive))
  execFileSync(
    "npm",
    [
      "pack",
      "element-plus@" + source.version,
      "--ignore-scripts",
      "--pack-destination",
      root,
    ],
    { stdio: "inherit" },
  )
if (!shadcnOnly)
  assert.equal(
    "sha512-" +
      createHash("sha512").update(readFileSync(archive)).digest("base64"),
    source.tarballIntegrity,
  )
if (!shadcnOnly)
  execFileSync("tar", [
    "-xzf",
    archive,
    "-C",
    root,
    "package/dist/index.full.min.js",
    "package/dist/index.css",
    "package/theme-chalk/dark/css-vars.css",
  ])
const official = join(root, "package")
const ready = resolve("artifacts/system-catalog-element-plus/dist")
const shadcn = resolve("artifacts/system-catalog-nova/dist")
const shadcnArrow = shadcnOnly || process.argv.includes("--shadcn-arrow")
if (shadcnArrow)
  assert.ok(
    existsSync(join(shadcn, "index.html")),
    "Build the Shadcn catalog before --shadcn-arrow",
  )
if (!shadcnOnly)
  assert.ok(
    existsSync(join(ready, "index.html")),
    "Build the Element Plus catalog browser fixture first",
  )

const upstream =
  '<!doctype html><html><head><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/ep.css"><link rel="stylesheet" href="/dark.css"></head><body><div id="app" style="width:min(320px,100%)"></div><script src="/vue.js"></script><script src="/ep.js"></script><script>' +
  `
const { h, createApp, ref } = Vue;
const E = ElementPlus;
let app, notification;
window.mountOfficial = (family, size) => {
  notification?.close();
  app?.unmount();
  const open = ref(false);
  const current = ref(0);
  const button = label => h(E.ElButton, {size}, () => label);
  const samples = {
    Tooltip: () => h(E.ElTooltip,{content:"Move this item out of your inbox.",placement:"top"}, {default:()=>button("Archive")}),
    Popover: () => h(E.ElPopover,{title:"Notifications", placement:"bottom", trigger:"click", width:150}, {
      reference:()=>button("Notification settings"),
      default:()=>[h("p",{style:{margin:0}},"Control what appears in your inbox."), h("p",{style:{margin:0}},"You can dismiss this popover by pressing Escape.")]
    }),
    Toast: () => h(E.ElButton,{onClick:()=>{notification = E.ElNotification({
      title:"Settings saved",message:"Your preferences are up to date.",type:"success",duration:0,position:"bottom-right"
    })}},()=>"Show notification"),
    Tour: () => [h(E.ElButton,{onClick:()=>open.value=true},()=>"Start workspace tour"),
      h(E.ElTour,{modelValue:open.value, "onUpdate:modelValue":v=>open.value=v,current:current.value,"onUpdate:current":v=>current.value=v},()=>[
        h(E.ElTourStep,{title:"Find your projects",description:"All your projects are in the workspace."}),
        h(E.ElTourStep,{title:"Invite teammates",description:"Share a workspace with the people you work with."})
      ])
    ]
  };
  app=createApp({setup(){return()=>samples[family]()}});
  app.use(E);app.mount("#app");
};
` +
  "</script></body></html>"
const paths: Record<string, string> = {
  "/vue.js": resolve("node_modules/vue/dist/vue.global.prod.js"),
  "/ep.js": join(official, "dist/index.full.min.js"),
  "/ep.css": join(official, "dist/index.css"),
  "/dark.css": join(official, "theme-chalk/dark/css-vars.css"),
}
const server = createServer((req, res) => {
  try {
    const path = (req.url ?? "/").split("?")[0]
    if (path === "/upstream") {
      res.setHeader("Content-Type", "text/html")
      res.end(upstream)
      return
    }
    const isShadcn = path.startsWith("/shadcn/")
    const base = isShadcn ? shadcn : ready
    const route = isShadcn ? path.slice("/shadcn".length) : path
    const file =
      paths[path] ??
      resolve(base, "." + (route === "/" ? "/index.html" : route))
    if (!paths[path] && !file.startsWith(base + sep)) {
      res.writeHead(404).end()
      return
    }
    res.setHeader(
      "Content-Type",
      { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" }[
        extname(file)
      ] ?? "application/octet-stream",
    )
    res.end(readFileSync(file))
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise<void>((done) => server.listen(0, "127.0.0.1", done))
const origin = "http://127.0.0.1:" + server.address().port
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const output = join(root, "comparisons", "overlays")
mkdirSync(output, { recursive: true })

type Slot = readonly [
  name: string,
  readySelector: string,
  officialSelector: string,
  properties: readonly string[],
]
type Family = "Tooltip" | "Popover" | "Toast" | "Tour"
const contentStyle = [
  "fontSize",
  "lineHeight",
  "paddingTop",
  "paddingRight",
  "paddingBottom",
  "paddingLeft",
  "backgroundColor",
  "borderRadius",
  "borderTopColor",
  "borderTopWidth",
  "color",
] as const
const mapped: Record<
  Family,
  {
    button: string
    official: string
    native: string
    slots: readonly Slot[]
    limitations: string[]
  }
> = {
  Tooltip: {
    button: "Archive",
    official: ".el-popper.is-dark[role=tooltip]",
    native: "[data-scope=tooltip][data-part=content]",
    slots: [
      [
        "content",
        "[data-scope=tooltip][data-part=content]",
        ".el-popper.is-dark[role=tooltip]",
        contentStyle,
      ],
    ],
    limitations: [
      "Kit Arrow has a 16px layout square to reproduce Element Plus's 12px popper gap and a visible 10px tip; Kit remains responsible for collision handling.",
    ],
  },
  Popover: {
    button: "Notification settings",
    official: ".el-popover.el-popper",
    native: "[data-scope=popover][data-part=content]",
    slots: [
      [
        "content",
        "[data-scope=popover][data-part=content]",
        ".el-popover.el-popper",
        contentStyle,
      ],
      [
        "title",
        "[data-scope=popover][data-part=title]",
        ".el-popover__title",
        ["fontSize", "lineHeight", "marginBottom", "color"],
      ],
    ],
    limitations: [
      "Destyler's API includes a close button, adding panel height. Kit Arrow has a 16px layout square to produce the native 12px popper gap, and an actual visible 10px arrow tip, compared below.",
    ],
  },
  Toast: {
    button: "Show notification",
    official: ".el-notification",
    native: "[data-scope=toast][data-part=root]",
    slots: [
      [
        "root",
        "[data-scope=toast][data-part=root]",
        ".el-notification",
        [
          "borderRadius",
          "borderTopColor",
          "borderTopWidth",
          "backgroundColor",
          "paddingTop",
          "paddingLeft",
          "paddingRight",
          "paddingBottom",
        ],
      ],
      [
        "title",
        "[data-scope=toast][data-part=title]",
        ".el-notification__title",
        ["fontSize", "lineHeight", "color", "fontWeight"],
      ],
      [
        "description",
        "[data-scope=toast][data-part=description]",
        ".el-notification__content",
        ["fontSize", "lineHeight", "color", "marginTop"],
      ],
    ],
    limitations: [
      "Notification is the mapped Element Plus component, not Message. Stacked Destyler cards and the larger accessible close hit target are independent behavior. Compare individual card geometry.",
    ],
  },
  Tour: {
    button: "Start workspace tour",
    official: ".el-tour__content",
    native: "[data-scope=tour][data-part=content]",
    slots: [
      [
        "content",
        "[data-scope=tour][data-part=content]",
        ".el-tour__content",
        [
          "borderRadius",
          "backgroundColor",
          "paddingTop",
          "paddingRight",
          "paddingLeft",
          "paddingBottom",
          "borderTopWidth",
        ],
      ],
      [
        "title",
        "[data-scope=tour][data-part=title]",
        ".el-tour__title",
        ["fontSize", "lineHeight", "fontWeight", "color"],
      ],
      [
        "close",
        "[data-scope=tour][data-part=close-trigger]",
        ".el-tour__closebtn",
        ["width", "height", "paddingTop", "paddingRight", "borderTopWidth"],
      ],
      [
        "description",
        "[data-scope=tour][data-part=description]",
        ".el-tour__body",
        ["fontSize", "color"],
      ],
      [
        "next",
        "[data-rd-slot=tour-next]",
        ".el-tour__footer .el-button--primary",
        [
          "fontSize",
          "height",
          "paddingLeft",
          "paddingRight",
          "backgroundColor",
        ],
      ],
    ],
    limitations: [
      "This no-target centered fixture retains the native dialog and accessible text progress. Anchored target highlighting, hollow mask and indicator dots are checked separately through actual framework-native Storybook interactions.",
    ],
  },
}
const results: unknown[] = []
const errors: string[] = []
const mismatches: string[] = []
type Frame = { t: number; opacity: number; x: number; y: number; show: boolean }
const measure = (node: Locator, properties: readonly string[]) =>
  node.evaluate((element, keys) => {
    const style = getComputedStyle(element)
    return Object.fromEntries(keys.map((key) => [key, style[key]]))
  }, properties)
const getRect = (node: Locator) =>
  node.evaluate((element) => {
    const { width, height, x, y } = element.getBoundingClientRect()
    return { width, height, x, y }
  })
const startMotion = (page: Page, selector: string) =>
  page.evaluate((selector) => {
    const frames = []
    const started = performance.now()
    window.overlayMotion = frames
    const sample = () => {
      const node = document.querySelector(selector)
      const style = node ? getComputedStyle(node) : null
      const rect = node?.getBoundingClientRect()
      frames.push({
        t: performance.now() - started,
        opacity: Number(style?.opacity ?? 0),
        x: rect?.x ?? 0,
        y: rect?.y ?? 0,
        show:
          !!node &&
          style.display !== "none" &&
          style.visibility !== "hidden" &&
          rect.width > 0 &&
          rect.height > 0,
      })
      if (performance.now() - started < 1500) requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  }, selector)
const motion = (page: Page): Promise<Frame[]> =>
  page.evaluate(() => window.overlayMotion)
const compare = (key: string, actual, expected) => {
  if (actual !== expected)
    mismatches.push(
      key + ": " + JSON.stringify(actual) + " != " + JSON.stringify(expected),
    )
}
const tolerance = (
  key: string,
  actual: number,
  expected: number,
  epsilon = 1,
) => {
  if (Math.abs(actual - expected) > epsilon)
    mismatches.push(key + ": " + actual + " != " + expected)
}
const summary = (frames: Frame[]) => ({
  intermediateOpacity: frames.filter(
    (frame) => frame.show && frame.opacity > 0.01 && frame.opacity < 0.99,
  ).length,
  visibleFrames: frames.filter((frame) => frame.show).length,
  distinctHorizontalPositions: new Set(
    frames.filter((frame) => frame.show).map((frame) => Math.round(frame.x)),
  ).size,
})
async function open(page: Page, family: Family, config, reference: boolean) {
  const selector = reference ? config.official : config.native
  const trigger = page.getByRole("button", { name: config.button, exact: true })
  await trigger.waitFor({ state: "visible" })
  await startMotion(page, selector)
  if (family === "Tooltip") await trigger.hover()
  else await trigger.click()
  const panel = page.locator(selector).first()
  await panel.waitFor({ state: "visible" })
  await page.waitForTimeout(450)
  return panel
}
async function close(page: Page, family: Family, config, reference: boolean) {
  const selector = reference ? config.official : config.native
  const panel = page.locator(selector).first()
  await startMotion(page, selector)
  if (family === "Tooltip") await page.mouse.move(899, 599)
  else if (family === "Popover") {
    if (reference)
      await page
        .getByRole("button", { name: config.button, exact: true })
        .click()
    else await page.keyboard.press("Escape")
  } else if (family === "Toast") {
    await panel
      .locator(
        reference ? ".el-notification__closeBtn" : "[data-part=close-trigger]",
      )
      .click()
  } else {
    await panel
      .locator(reference ? ".el-tour__closebtn" : "[data-part=close-trigger]")
      .click()
  }
  await panel.waitFor({ state: "hidden", timeout: 3000 })
  return await motion(page)
}
try {
  for (const mode of shadcnOnly ? [] : ["light", "dark"]) {
    const reference = await browser.newPage({
      viewport: { width: 900, height: 600 },
    })
    reference.on("pageerror", (error) => errors.push(error.message))
    await reference.goto(origin + "/upstream")
    await reference.waitForFunction(
      () => typeof window.mountOfficial === "function",
    )
    await reference.evaluate((mode) => {
      document.documentElement.classList.toggle("dark", mode === "dark")
      document.body.style.backgroundColor = "var(--el-bg-color)"
      document.body.style.fontFamily = "var(--el-font-family)"
    }, mode)
    for (const family of Object.keys(mapped) as Family[]) {
      const config = mapped[family]
      await reference.mouse.move(899, 599)
      await reference.evaluate(
        (family) => window.mountOfficial(family, "default"),
        family,
      )
      const upstreamPanel = await open(reference, family, config, true)
      const upstreamSlots = {}
      for (const [name, , selector, properties] of config.slots)
        upstreamSlots[name] = await measure(
          reference.locator(selector).first(),
          properties,
        )
      const upstreamRect = await getRect(upstreamPanel)
      const upstreamArrow =
        family === "Popover" || family === "Tooltip"
          ? await reference
              .locator(config.official + " .el-popper__arrow")
              .first()
              .evaluate((node) => {
                const style = getComputedStyle(node, "::before")
                const rect = node.getBoundingClientRect()
                return {
                  width: style.width,
                  height: style.height,
                  centerX: rect.x + rect.width / 2,
                  backgroundColor: style.backgroundColor,
                }
              })
          : null
      const upstreamTrigger =
        family === "Popover" || family === "Tooltip"
          ? await getRect(
              reference.getByRole("button", {
                name: config.button,
                exact: true,
              }),
            )
          : null
      const upstreamOpen = summary(await motion(reference))
      await reference.screenshot({
        path: join(output, mode + "-" + family + "-official-open.png"),
      })
      const upstreamClose = summary(
        await close(reference, family, config, true),
      )
      for (const framework of ["react", "vue", "svelte", "solid"]) {
        // A fresh document isolates native modal focus/scroll lifecycle and
        // framework mounts; any unexpected main-frame navigation is an error.
        const native = await browser.newPage({
          viewport: { width: 900, height: 600 },
        })
        native.on("pageerror", (error) => errors.push(error.message))
        await native.goto(origin)
        await native.waitForFunction(() => Boolean(window.catalogNames))
        native.on("framenavigated", (frame) => {
          if (frame === native.mainFrame())
            errors.push(
              mode +
                "/" +
                framework +
                "/" +
                family +
                " unexpected navigation: " +
                frame.url(),
            )
        })
        await native.evaluate((mode) => {
          document.documentElement.dataset.rdTheme =
            mode === "dark" ? "dark" : "default"
          document.body.style.backgroundColor =
            "var(--rd-system-colors--surface)"
          document.querySelector("#app").style.width = "min(320px,100%)"
        }, mode)
        await native.mouse.move(899, 599)
        await native.evaluate(
          ({ framework, family }) =>
            window.mountSample(framework, family, { size: "md" }),
          { framework, family },
        )
        const nativePanel = await open(native, family, config, false)
        const nativeSlots = {}
        const key = mode + "/" + framework + "/" + family
        for (const [name, selector, , properties] of config.slots) {
          nativeSlots[name] = await measure(
            native.locator(selector).first(),
            properties,
          )
          for (const property of properties)
            compare(
              key + "/" + name + "/" + property,
              nativeSlots[name][property],
              upstreamSlots[name][property],
            )
        }
        const nativeRect = await getRect(nativePanel)
        let nativeArrow = null
        if (family === "Popover" || family === "Tooltip") {
          const scope = family.toLowerCase()
          const arrow = native.locator(
            "[data-scope=" + scope + "][data-part=arrow]",
          )
          await arrow.waitFor({ state: "visible" })
          const tip = native.locator(
            "[data-scope=" + scope + "][data-part=arrow-tip]",
          )
          nativeArrow = await tip.evaluate((node) => {
            const style = getComputedStyle(node)
            const rect = node.getBoundingClientRect()
            return {
              width: style.width,
              height: style.height,
              centerX: rect.x + rect.width / 2,
              backgroundColor: style.backgroundColor,
            }
          })
          assert.ok(upstreamArrow && upstreamTrigger)
          for (const property of ["width", "height", "backgroundColor"])
            compare(
              key + "/arrowTip/" + property,
              nativeArrow[property],
              upstreamArrow[property],
            )
          const nativeTrigger = await getRect(
            native.getByRole("button", { name: config.button, exact: true }),
          )
          tolerance(
            key + "/gap",
            Math.max(
              nativeTrigger.y - nativeRect.y - nativeRect.height,
              nativeRect.y - nativeTrigger.y - nativeTrigger.height,
            ),
            Math.max(
              upstreamTrigger.y - upstreamRect.y - upstreamRect.height,
              upstreamRect.y - upstreamTrigger.y - upstreamTrigger.height,
            ),
          )
          tolerance(
            key + "/arrowAlignment",
            nativeArrow.centerX - nativeTrigger.x - nativeTrigger.width / 2,
            upstreamArrow.centerX -
              upstreamTrigger.x -
              upstreamTrigger.width / 2,
          )
        }
        if (family === "Tour") {
          const backdrop = await nativePanel.evaluate(
            (node) => getComputedStyle(node, "::backdrop").backgroundColor,
          )
          compare(key + "/backdrop", backdrop, "rgba(0, 0, 0, 0.5)")
          assert.equal(
            await native.locator("[data-rd-slot=tour-back]").isVisible(),
            false,
            key + " first step omits Back",
          )
        }
        if (family === "Tooltip") {
          tolerance(key + "/height", nativeRect.height, upstreamRect.height)
          tolerance(key + "/width", nativeRect.width, upstreamRect.width)
        } else tolerance(key + "/width", nativeRect.width, upstreamRect.width)
        const nativeOpen = summary(await motion(native))
        await native.screenshot({
          path: join(
            output,
            mode + "-" + family + "-" + framework + "-open.png",
          ),
        })
        const nativeClose = summary(await close(native, family, config, false))
        if (family === "Popover" || family === "Tooltip")
          await native
            .locator(
              "[data-scope=" + family.toLowerCase() + "][data-part=arrow]",
            )
            .waitFor({ state: "hidden" })
        if (family === "Toast") {
          assert.ok(
            nativeOpen.distinctHorizontalPositions >= 2 &&
              nativeOpen.intermediateOpacity === 0,
            key + " real sliding enter frames",
          )
          assert.ok(
            upstreamOpen.distinctHorizontalPositions >= 2 &&
              upstreamOpen.intermediateOpacity === 0,
            key + " upstream sliding enter frames",
          )
        } else if (family !== "Tour") {
          assert.ok(
            nativeOpen.intermediateOpacity >= 1,
            key + " real fade enter frame",
          )
          assert.ok(
            upstreamOpen.intermediateOpacity >= 1,
            key + " upstream fade enter frame",
          )
        }
        assert.ok(
          nativeClose.intermediateOpacity >= 1,
          key + " real fade exit frame",
        )
        if (family !== "Tour")
          assert.ok(
            upstreamClose.intermediateOpacity >= 1,
            key + " upstream fade exit frame",
          )
        results.push({
          family,
          framework,
          mode,
          nativeSlots,
          upstreamSlots,
          nativeRect,
          upstreamRect,
          nativeArrow,
          upstreamArrow,
          nativeMotion: { open: nativeOpen, close: nativeClose },
          upstreamMotion: { open: upstreamOpen, close: upstreamClose },
          limitations: config.limitations,
        })
        await native.close()
      }
    }
    await reference.close()
  }
  // Verify adding Kit's decorative arrow to all framework adapters did not
  // alter Base Nova's deliberately arrowless popup or measured gap.
  if (shadcnArrow) {
    const page = await browser.newPage({
      viewport: { width: 900, height: 600 },
    })
    await page.goto(origin + "/shadcn/")
    await page.waitForFunction(() => Boolean(window.catalogNames))
    for (const framework of ["react", "vue", "svelte", "solid"]) {
      await page.evaluate(
        (framework) => window.mountSample(framework, "Popover", { size: "md" }),
        framework,
      )
      const trigger = page.getByRole("button", {
        name: "Notification settings",
        exact: true,
      })
      await trigger.click()
      const panel = page.locator("[data-scope=popover][data-part=content]")
      await panel.waitFor({ state: "visible" })
      await page.waitForTimeout(180)
      const a = await getRect(trigger),
        b = await getRect(panel)
      const arrow = page.locator("[data-scope=popover][data-part=arrow]")
      assert.equal(
        await arrow.count(),
        1,
        framework + " Shadcn arrow slot exists",
      )
      assert.equal(
        await arrow.isVisible(),
        false,
        framework + " Shadcn arrow hidden",
      )
      tolerance("Shadcn/" + framework + "/gap", b.y - a.y - a.height, 4)
      await page.screenshot({
        path: join(output, "shadcn-" + framework + "-popover-unchanged.png"),
      })
      await page.keyboard.press("Escape")
      await panel.waitFor({ state: "hidden" })
      results.push({
        family: "Popover",
        preset: "shadcn",
        framework,
        gap: b.y - a.y - a.height,
        arrowHidden: true,
      })
    }
    for (const framework of ["react", "vue", "svelte", "solid"]) {
      for (const expectedPlacement of ["top", "bottom"]) {
        await page.goto(origin + "/shadcn/")
        await page.waitForFunction(() => Boolean(window.catalogNames))
        await page.mouse.move(899, 599)
        await page.evaluate(
          (framework) =>
            window.mountSample(framework, "Tooltip", { size: "md" }),
          framework,
        )
        const trigger = page.getByRole("button", {
          name: "Archive",
          exact: true,
        })
        if (expectedPlacement === "top")
          await page.locator("#app").evaluate((node) => {
            node.style.paddingTop = "160px"
          })
        await trigger.hover()
        const panel = page.locator("[data-scope=tooltip][data-part=content]")
        await panel.waitFor({ state: "visible" })
        await page.waitForTimeout(180)
        const a = await getRect(trigger),
          b = await getRect(panel)
        const arrow = page.locator("[data-scope=tooltip][data-part=arrow]")
        assert.equal(
          await arrow.count(),
          1,
          framework + " Shadcn tooltip arrow slot exists",
        )
        assert.equal(
          await arrow.isVisible(),
          false,
          framework + " Shadcn native arrow hidden",
        )
        assert.notEqual(
          await panel.evaluate(
            (node) => getComputedStyle(node, "::after").content,
          ),
          "none",
        )
        const placement = await panel.getAttribute("data-placement")
        assert.equal(
          placement,
          expectedPlacement,
          framework + " tooltip placement",
        )
        const gap =
          placement === "top" ? a.y - b.y - b.height : b.y - a.y - a.height
        tolerance("Shadcn/" + framework + "/tooltip-gap/" + placement, gap, 4)
        await page.mouse.move(899, 599)
        await panel.waitFor({ state: "hidden" })
        results.push({
          family: "Tooltip",
          preset: "shadcn",
          framework,
          placement,
          gap,
          arrowHidden: true,
        })
      }
    }
    await page.close()
  }
} finally {
  writeFileSync(
    join(output, shadcnOnly ? "shadcn-arrow-results.json" : "results.json"),
    JSON.stringify({ results, mismatches, errors }, null, 2),
  )
  await browser.close()
  server.close()
}
assert.deepEqual(errors, [])
assert.deepEqual(mismatches, [])
console.log(
  shadcnOnly
    ? "Shadcn overlays: " +
        results.length +
        " real hidden-arrow and unchanged-gutter checks passed."
    : "Element Plus overlays: " +
        results.length +
        " mapped groups passed (including real enter/exit animation samples).",
)
