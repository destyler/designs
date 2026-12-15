/** Compare real Element Plus Vue renders against the corresponding native Ready slots. */
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { createServer } from "node:http"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join, resolve, extname, sep } from "node:path"
import { chromium, type Page } from "playwright"

const source = JSON.parse(
  readFileSync("packages/presets/element-plus/UPSTREAM.json", "utf8"),
)
const root = resolve("artifacts/element-plus-reference")
mkdirSync(root, { recursive: true })
const archive = join(root, "element-plus-" + source.version + ".tgz")
if (!existsSync(archive))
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
assert.equal(
  "sha512-" +
    createHash("sha512").update(readFileSync(archive)).digest("base64"),
  source.tarballIntegrity,
)
const official = join(root, "package")
execFileSync("tar", [
  "-xzf",
  archive,
  "-C",
  root,
  "package/dist/index.full.min.js",
  "package/dist/index.css",
  "package/theme-chalk/dark/css-vars.css",
])
const ready = resolve("artifacts/system-catalog-element-plus/dist")
assert.ok(
  existsSync(join(ready, "index.html")),
  "Run catalog browser tests with --preset=element-plus first",
)
const upstreamHtml =
  '<!doctype html><html><head><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/upstream.css"><link rel="stylesheet" href="/upstream-dark.css"></head><body><div id="app" style="width:min(320px,100%)"></div><script src="/vue.js"></script><script src="/upstream.js"></script><script>' +
  `
const { h, createApp, ref } = Vue;
const E = ElementPlus;
let app;
window.mountOfficial = (name, size) => {
  app?.unmount();
  const value = ref(name === "Switch" || name === "Checkbox" ? false : name === "RadioGroup" ? "weekly" : name === "Slider" ? 50 : "");
  const model = { get modelValue(){return value.value}, "onUpdate:modelValue": v => value.value=v };
  const samples = {
    Dialog: () => h("div",null,[h(E.ElButton,{type:"primary",size:size === "sm" ? "small" : size === "lg" ? "large" : "default",onClick:()=>value.value=true},()=>"Review settings"),h(E.ElDialog, {modelValue:Boolean(value.value),title:"Workspace settings", width:size === "sm" ? "320px" : size === "lg" ? "640px" : "50%", "onUpdate:modelValue":v=>value.value=v}, () => [
      h("div", {style:{lineHeight:1.5}},"Review the settings before returning to your workspace."),
      h("div", {style:{lineHeight:1.5}},"Only workspace owners can change these settings.")
    ])]),
    Collapse: () => h(E.ElCollapse, {modelValue: value.value || ["getting-started"], "onUpdate:modelValue": v => value.value = v}, () => [
      h(E.ElCollapseItem,{name:"getting-started",title:"Getting started"},()=>"Install Ready and import a component for your framework."),
      h(E.ElCollapseItem,{name:"themes",title:"Themes"},()=>"Use the shared Ready theme or customize its tokens."),
      h(E.ElCollapseItem,{name:"next",title:"Coming soon",disabled:true},()=>"This section is unavailable.")
    ]),
    Avatar: () => h(E.ElAvatar, {size}, () => "AL"),
    Checkbox: () => h(E.ElCheckbox, {...model,size, label:"Email me product updates"}),
    Switch: () => h(E.ElSwitch, {...model,size, activeText:"Email notifications"}),
    Field: () => h(E.ElInput, {...model,size, placeholder:"name@example.com",type:"email"}),
    Select: () => h(E.ElSelect, {...model,size, placeholder:"Choose a workspace"}, () => [
      h(E.ElOption,{value:"personal",label:"Personal"}),h(E.ElOption,{value:"studio",label:"Studio"}),h(E.ElOption,{value:"enterprise",label:"Enterprise (unavailable)",disabled:true})
    ]),
    RadioGroup: () => h(E.ElRadioGroup, {...model}, () => [h(E.ElRadio,{value:"daily"},()=>"Daily"),h(E.ElRadio,{value:"weekly"},()=>"Weekly"),h(E.ElRadio,{value:"monthly",disabled:true},()=>"Monthly (unavailable)")]),
    Slider: () => h(E.ElSlider, {...model,min:0,max:100,step:5}),
    Progress: () => h(E.ElProgress, {percentage:64}),
    Tabs: () => h(E.ElTabs, {modelValue:value.value||"overview","onUpdate:modelValue":v=>value.value=v}, () => [
      h(E.ElTabPane,{label:"Overview",name:"overview"},()=>"See recent activity."),
      h(E.ElTabPane,{label:"Members",name:"members"},()=>"Manage workspace members."),
      h(E.ElTabPane,{label:"Billing",name:"billing",disabled:true})
    ]),
  };
  app=createApp({setup(){return()=>samples[name]()}});
  app.use(E);
  app.mount("#app");
};
` +
  "</script></body></html>"
const paths: Record<string, string> = {
  "/vue.js": resolve("node_modules/vue/dist/vue.global.prod.js"),
  "/upstream.js": join(official, "dist/index.full.min.js"),
  "/upstream.css": join(official, "dist/index.css"),
  "/upstream-dark.css": join(official, "theme-chalk/dark/css-vars.css"),
}
const server = createServer((req, res) => {
  try {
    const path = (req.url ?? "/").split("?")[0]
    if (path === "/upstream") {
      res.setHeader("Content-Type", "text/html")
      res.end(upstreamHtml)
      return
    }
    const file =
      paths[path] ?? resolve(ready, "." + (path === "/" ? "/index.html" : path))
    if (!paths[path] && !file.startsWith(ready + sep)) {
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
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
const origin = "http://127.0.0.1:" + server.address().port
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const output = join(root, "comparisons")
mkdirSync(output, { recursive: true })
const samples = [
  [
    "Avatar",
    "[data-rd-recipe=avatar]",
    ".el-avatar",
    ["width", "height", "borderRadius", "backgroundColor"],
  ],
  [
    "Checkbox",
    "[data-scope=checkbox][data-part=control]",
    ".el-checkbox__inner",
    ["width", "height", "borderRadius", "backgroundColor", "borderTopColor"],
  ],
  [
    "Switch",
    "[data-scope=switch][data-part=control]",
    ".el-switch__core",
    ["width", "height", "backgroundColor"],
  ],
  [
    "Field",
    "[data-scope=field][data-part=input]",
    ".el-input__wrapper",
    ["height", "borderRadius", "backgroundColor", "boxShadow"],
  ],
  [
    "Select",
    "[data-scope=select][data-part=trigger]",
    ".el-select__wrapper",
    ["height", "borderRadius", "backgroundColor", "boxShadow"],
  ],
  [
    "RadioGroup",
    "[data-scope=radio-group][data-part=item-control]",
    ".el-radio__inner",
    ["width", "height", "borderRadius", "backgroundColor", "borderTopColor"],
  ],
  [
    "Slider",
    "[data-scope=slider][data-part=thumb]",
    ".el-slider__button",
    ["width", "height", "borderRadius", "borderTopWidth", "borderTopColor"],
  ],
  [
    "Progress",
    "[data-scope=progress][data-part=track]",
    ".el-progress-bar__outer",
    ["width", "height", "borderRadius", "backgroundColor"],
  ],
  [
    "Tabs",
    "[data-scope=tabs][data-part=trigger]",
    ".el-tabs__item",
    ["height", "fontWeight"],
  ],
] as const
const results = []
const mismatches: string[] = []
try {
  for (const mode of ["light", "dark"]) {
    const officialPage = await browser.newPage({
      viewport: { width: 900, height: 600 },
    })
    const native = await browser.newPage({
      viewport: { width: 900, height: 600 },
    })
    const errors: string[] = []
    for (const page of [officialPage, native])
      page.on("pageerror", (e) => errors.push(e.message))
    await officialPage.goto(origin + "/upstream")
    await native.goto(origin)
    await officialPage.waitForFunction(
      () => typeof window.mountOfficial === "function",
    )
    await native.waitForFunction(() => Boolean(window.catalogNames))
    await officialPage.evaluate(
      (mode) =>
        document.documentElement.classList.toggle("dark", mode === "dark"),
      mode,
    )
    await native.evaluate((mode) => {
      document.documentElement.dataset.rdTheme =
        mode === "dark" ? "dark" : "default"
    }, mode)
    await native.evaluate(() => {
      document.querySelector<HTMLElement>("#app")!.style.width =
        "min(320px,100%)"
      document.body.style.backgroundColor = "var(--rd-system-colors--surface)"
    })
    await officialPage.evaluate(() => {
      document.body.style.backgroundColor = "var(--el-bg-color)"
      document.body.style.fontFamily = "var(--el-font-family)"
    })
    for (const [
      family,
      readySelector,
      officialSelector,
      properties,
    ] of process.argv.some((arg) =>
      ["--collapse-only", "--dialog-only"].includes(arg),
    )
      ? []
      : samples) {
      await native.mouse.move(899, 599)
      await officialPage.mouse.move(899, 599)
      await native.evaluate(
        (family) => window.mountSample("vue", family),
        family,
      )
      await officialPage.evaluate((name) => window.mountOfficial(name), family)
      const actual = native.locator(readySelector).first(),
        reference = officialPage.locator(officialSelector).first()
      await actual.waitFor()
      await reference.waitFor()
      await native.waitForTimeout(300)
      const measure = async (locator) =>
        locator.evaluate(
          (node, props) =>
            Object.fromEntries(
              props.map((p) => [
                p,
                p === "width" || p === "height"
                  ? node.getBoundingClientRect()[p] + "px"
                  : getComputedStyle(node)[p],
              ]),
            ),
          properties,
        )
      const actualStyle = await measure(actual),
        officialStyle = await measure(reference)
      results.push({ family, mode, actualStyle, officialStyle })
      await native.screenshot({
        path: join(output, mode + "-" + family + "-ready.png"),
      })
      await officialPage.screenshot({
        path: join(output, mode + "-" + family + "-official.png"),
      })
      for (const property of properties)
        if (actualStyle[property] !== officialStyle[property])
          mismatches.push(
            mode +
              " " +
              family +
              " " +
              property +
              ": " +
              actualStyle[property] +
              " != " +
              officialStyle[property],
          )
      if (family === "Progress") {
        const textStyle = async (locator) =>
          locator.evaluate((node) => {
            const css = getComputedStyle(node)
            return {
              text: node.textContent,
              width: node.getBoundingClientRect().width,
              fontSize: css.fontSize,
              lineHeight: css.lineHeight,
              color: css.color,
              minWidth: css.minWidth,
            }
          })
        const actualValue = await textStyle(
          native.locator(".rd-progress-value"),
        )
        const officialValue = await textStyle(
          officialPage.locator(".el-progress__text"),
        )
        assert.deepEqual(actualValue, officialValue, mode + " Progress percent")
        const actualBox = (await actual.boundingBox())!
        const valueBox = (await native
          .locator(".rd-progress-value")
          .boundingBox())!
        const referenceBox = (await reference.boundingBox())!
        const officialBox = (await officialPage
          .locator(".el-progress__text")
          .boundingBox())!
        assert.equal(
          valueBox.x - (actualBox.x + actualBox.width),
          officialBox.x - (referenceBox.x + referenceBox.width),
        )
        assert.ok(
          Math.abs(
            valueBox.y +
              valueBox.height / 2 -
              actualBox.y -
              actualBox.height / 2,
          ) < 1,
        )
        results.push({
          family,
          mode,
          state: "value",
          actualStyle: actualValue,
          officialStyle: officialValue,
        })
      }
      if (family === "Checkbox" || family === "Switch") {
        await actual.click()
        await reference.click()
        await native.waitForTimeout(350)
        await officialPage.waitForTimeout(350)
        const checked = async (locator) =>
          locator.evaluate((node) => ({
            backgroundColor: getComputedStyle(node).backgroundColor,
            borderTopColor: getComputedStyle(node).borderTopColor,
          }))
        const actualChecked = await checked(actual)
        const officialChecked = await checked(reference)
        results.push({
          family,
          mode,
          state: "checked",
          actualStyle: actualChecked,
          officialStyle: officialChecked,
        })
        assert.equal(actualChecked.backgroundColor, "rgb(64, 158, 255)")
        assert.deepEqual(
          actualChecked,
          officialChecked,
          mode + " " + family + " checked",
        )
      }
      if (family === "Field") {
        await actual.focus()
        await officialPage.locator(".el-input__inner").focus()
        await native.waitForTimeout(300)
        await officialPage.waitForTimeout(300)
        const actualFocus = await actual.evaluate(
          (node) => getComputedStyle(node).boxShadow,
        )
        const officialFocus = await reference.evaluate(
          (node) => getComputedStyle(node).boxShadow,
        )
        results.push({
          family,
          mode,
          state: "focus",
          actualStyle: { boxShadow: actualFocus },
          officialStyle: { boxShadow: officialFocus },
        })
        assert.match(actualFocus, /rgb\(64, 158, 255\)/)
        assert.equal(actualFocus, officialFocus)
      }
      if (family === "Select") {
        assert.equal(
          await native
            .locator("[data-scope=select][data-part=value-text]")
            .evaluate((node) => getComputedStyle(node).color),
          await officialPage
            .locator(".el-select__placeholder")
            .first()
            .evaluate((node) => getComputedStyle(node).color),
        )

        await actual.click()
        await reference.click()
        const readyOption = native.getByRole("option", {
          name: "Personal",
          exact: true,
        })
        const officialOption = officialPage
          .locator(".el-select-dropdown__item")
          .filter({ hasText: "Personal" })
          .first()
        await readyOption.waitFor()
        await officialOption.waitFor()
        await native.waitForTimeout(350)
        await officialPage.waitForTimeout(350)
        const optionMeasure = async (locator) =>
          locator.evaluate((node) => ({
            height: node.getBoundingClientRect().height,
            paddingLeft: getComputedStyle(node).paddingLeft,
            paddingRight: getComputedStyle(node).paddingRight,
          }))
        const actualOpen = await optionMeasure(readyOption)
        const officialOpen = await optionMeasure(officialOption)
        results.push({
          family,
          mode,
          state: "open",
          actualStyle: actualOpen,
          officialStyle: officialOpen,
        })
        assert.deepEqual(actualOpen, officialOpen)
        await readyOption.click()
        await officialOption.click()
        await actual.click()
        await reference.click()
        await readyOption.waitFor()
        await officialOption.waitFor()
        await native.waitForTimeout(350)
        await officialPage.waitForTimeout(350)
        const actualSelected = await readyOption.evaluate(
          (node) => getComputedStyle(node).color,
        )
        const officialSelected = await officialOption.evaluate(
          (node) => getComputedStyle(node).color,
        )
        results.push({
          family,
          mode,
          state: "selected",
          actualStyle: { color: actualSelected },
          officialStyle: { color: officialSelected },
        })
        assert.equal(actualSelected, "rgb(64, 158, 255)")
        assert.equal(actualSelected, officialSelected)
      }
    }
    for (const family of [
      "Avatar",
      "Checkbox",
      "Switch",
      "Field",
      "Select",
    ] as const) {
      if (
        process.argv.some((arg) =>
          ["--collapse-only", "--dialog-only"].includes(arg),
        )
      )
        break
      const sample = samples.find((entry) => entry[0] === family)!
      const [, readySelector, officialSelector] = sample
      for (const [size, upstreamSize] of [
        ["sm", "small"],
        ["lg", "large"],
      ] as const) {
        await native.mouse.move(899, 599)
        await officialPage.mouse.move(899, 599)
        await native.evaluate(
          ({ family, size }) => window.mountSample("vue", family, { size }),
          { family, size },
        )
        await officialPage.evaluate(
          ({ family, upstreamSize }) =>
            window.mountOfficial(family, upstreamSize),
          { family, upstreamSize },
        )
        const actual = native.locator(readySelector).first(),
          reference = officialPage.locator(officialSelector).first()
        await actual.waitFor()
        await reference.waitFor()
        await native.waitForTimeout(350)
        await officialPage.waitForTimeout(350)
        const dimensions = async (locator) =>
          locator.evaluate((node) => ({
            height: node.getBoundingClientRect().height,
            width: node.getBoundingClientRect().width,
          }))
        const actualBox = await dimensions(actual),
          officialBox = await dimensions(reference)
        const actualStyle =
          family === "Field" || family === "Select"
            ? { height: actualBox.height }
            : actualBox
        const officialStyle =
          family === "Field" || family === "Select"
            ? { height: officialBox.height }
            : officialBox
        results.push({ family, mode, state: size, actualStyle, officialStyle })
        assert.deepEqual(
          actualStyle,
          officialStyle,
          mode + " " + family + " " + size,
        )
      }
    }
    if (!process.argv.includes("--dialog-only")) {
      // Collapse has no upstream size variants. Verify all native consumers and
      // explicitly compare the header, arrow, content and outer border.
      await officialPage.evaluate(() => window.mountOfficial("Collapse"))
      const measureCollapse = async (page: Page, upstream: boolean) =>
        page.evaluate((upstream) => {
          const selector = (part: string) =>
            upstream
              ? {
                  root: ".el-collapse",
                  header: ".el-collapse-item__header",
                  arrow: ".el-collapse-item__arrow",
                  content: ".el-collapse-item__content",
                }[part]
              : '[data-scope="collapse"][data-part="' + part + '"]'
          const header = document.querySelectorAll(
            selector(upstream ? "header" : "item-trigger"),
          )
          const root = document.querySelector(selector("root"))!
          const arrow = document.querySelectorAll(
            selector(upstream ? "arrow" : "item-indicator"),
          )
          const content = document.querySelector(
            selector(upstream ? "content" : "item-content"),
          )!
          const measure = (node: Element, properties: string[]) => {
            const style = getComputedStyle(node)
            return Object.fromEntries(
              properties.map((p) => [
                p,
                p === "height" || p === "width"
                  ? node.getBoundingClientRect()[p]
                  : style[p],
              ]),
            )
          }
          return {
            root: measure(root, ["borderTopColor", "borderBottomColor"]),
            header: measure(header[1], [
              "height",
              "fontSize",
              "fontWeight",
              "lineHeight",
              "paddingRight",
              "borderBottomWidth",
              "borderBottomColor",
              "backgroundColor",
              "color",
            ]),
            disabled: measure(header[2], [
              "color",
              "cursor",
              "backgroundColor",
            ]),
            arrow: measure(arrow[1], [
              "width",
              "height",
              "transform",
              "transitionDuration",
              "transitionTimingFunction",
            ]),
            content: measure(content, [
              "fontSize",
              "lineHeight",
              "paddingBottom",
              "color",
            ]),
          }
        }, upstream)
      await officialPage.waitForTimeout(350)
      const collapseMotion = async (
        page: Page,
        upstream: boolean,
        opening: boolean,
      ) =>
        page.evaluate(
          async ({ upstream, opening }) => {
            const trigger = document.querySelector<HTMLElement>(
              upstream
                ? ".el-collapse-item__header"
                : '[data-scope="collapse"][data-part="item-trigger"]',
            )!
            const root = trigger.closest(
              upstream
                ? ".el-collapse-item"
                : '[data-scope="collapse"][data-part="item"]',
            )!
            const arrow = root.querySelector(
              upstream
                ? ".el-collapse-item__arrow"
                : '[data-part="item-indicator"]',
            )!
            const panel = () =>
              root.querySelector(
                upstream
                  ? ".el-collapse-item__wrap"
                  : '[data-part="item-content"]',
              )
            const height = () => panel()?.getBoundingClientRect().height ?? 0
            trigger.focus()
            await new Promise<void>((resolve) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve()),
              ),
            )
            const start = height()
            trigger.click()
            const frames: number[] = []
            const startTime = performance.now()
            await new Promise<void>((resolve) => {
              const sample = () => {
                frames.push(height())
                if (performance.now() - startTime >= 400) resolve()
                else requestAnimationFrame(sample)
              }
              requestAnimationFrame(sample)
            })
            const end = height()
            const intermediate = frames.filter(
              (h) => h > 2 && h < Math.max(start, end) - 2,
            )
            return {
              start,
              end,
              intermediate: intermediate.length,
              angle: getComputedStyle(arrow).transform,
              opening,
            }
          },
          { upstream, opening },
        )
      const assertCollapseMotion = (
        motion: Awaited<ReturnType<typeof collapseMotion>>,
      ) => {
        assert.ok(
          motion.intermediate >= 3,
          "Collapse must render intermediate height frames",
        )
        assert.ok(
          motion.opening
            ? motion.start < 2 && motion.end > 25
            : motion.start > 25 && motion.end < 2,
        )
        assert.equal(
          motion.angle,
          motion.opening ? "matrix(0, 1, -1, 0, 0, 0)" : "none",
        )
      }
      const referenceCollapse = await measureCollapse(officialPage, true)
      await officialPage.screenshot({
        path: join(output, mode + "-Collapse-official.png"),
      })
      const officialClose = await collapseMotion(officialPage, true, false)
      const officialOpen = await collapseMotion(officialPage, true, true)
      assertCollapseMotion(officialClose)
      assertCollapseMotion(officialOpen)
      for (const framework of ["react", "vue", "svelte", "solid"]) {
        for (const size of ["sm", "md", "lg"]) {
          await native.evaluate(
            ({ framework, size }) =>
              window.mountSample(framework, "Collapse", { size }),
            { framework, size },
          )
          await native
            .locator('[data-scope="collapse"][data-part="item-trigger"]')
            .first()
            .waitFor()
          await native.waitForTimeout(350)
          const actualCollapse = await measureCollapse(native, false)
          results.push({
            family: "Collapse",
            mode,
            framework,
            size,
            actualStyle: actualCollapse,
            officialStyle: referenceCollapse,
          })
          // Official Element Plus exposes only one collapse density. Native
          // md remains exact; sm/lg intentionally change header and content
          // density, not their colors, borders, arrow or motion contract.
          const expectedCollapse =
            size === "md"
              ? referenceCollapse
              : {
                  ...referenceCollapse,
                  header: {
                    ...referenceCollapse.header,
                    height: size === "sm" ? 41 : 57,
                    lineHeight: size === "sm" ? "40px" : "56px",
                    fontSize: size === "sm" ? "12px" : "14px",
                  },
                  content: {
                    ...referenceCollapse.content,
                    fontSize: size === "sm" ? "12px" : "14px",
                    lineHeight: size === "sm" ? "21.2308px" : "24.7692px",
                    paddingBottom: size === "sm" ? "20px" : "30px",
                  },
                }
          assert.deepEqual(
            actualCollapse,
            expectedCollapse,
            mode + " Collapse " + framework + " " + size,
          )
          if (size === "md")
            await native.screenshot({
              path: join(
                output,
                mode + "-Collapse-" + framework + "-ready.png",
              ),
            })
          const actualClose = await collapseMotion(native, false, false)
          const actualOpen = await collapseMotion(native, false, true)
          assertCollapseMotion(actualClose)
          assertCollapseMotion(actualOpen)
          if (size === "md")
            assert.ok(
              Math.abs(actualOpen.end - officialOpen.end) <= 1,
              "Default expanded panel height must match upstream",
            )
          else
            assert.ok(
              size === "sm"
                ? actualOpen.end < officialOpen.end
                : actualOpen.end > officialOpen.end,
              "Explicit density changes the expanded panel height",
            )
          results.push({
            family: "Collapse",
            mode,
            size,
            framework,
            state: "animated",
            actualStyle: { close: actualClose, open: actualOpen },
            officialStyle: { close: officialClose, open: officialOpen },
          })
        }
      }
    }
    if (!process.argv.includes("--collapse-only")) {
      const measureDialog = async (page: Page, upstream: boolean) =>
        page.evaluate((upstream) => {
          const get = (native: string, official: string) =>
            document.querySelector<HTMLElement>(upstream ? official : native)!
          const panel = get(
            '[data-scope="dialog"][data-part="content"]',
            ".el-dialog",
          )
          const title = get(
            '[data-scope="dialog"][data-part="title"]',
            ".el-dialog__title",
          )
          const close = get(
            '[data-scope="dialog"][data-part="close-trigger"]',
            ".el-dialog__headerbtn",
          )
          const content = get(
            '[data-rd-slot="body"],.rd-dialog-body',
            ".el-dialog__body",
          )
          const rect = panel.getBoundingClientRect()
          const hit = close.getBoundingClientRect()
          const titleRange = document.createRange()
          titleRange.selectNodeContents(title)
          const titleRect = titleRange.getBoundingClientRect()
          const style = (element: HTMLElement, props: string[]) =>
            Object.fromEntries(
              props.map((name) => [name, getComputedStyle(element)[name]]),
            )
          return {
            panel: {
              ...style(panel, [
                "backgroundColor",
                "borderRadius",
                "boxShadow",
                "paddingTop",
                "paddingLeft",
              ]),
              width: rect.width,
              top: rect.top,
            },
            title: {
              ...style(title, [
                "fontSize",
                "lineHeight",
                "color",
                "fontWeight",
              ]),
              x: titleRect.left - rect.left,
              y: titleRect.top - rect.top,
            },
            close: {
              ...style(close, [
                "paddingTop",
                "paddingLeft",
                "paddingRight",
                "paddingBottom",
                "backgroundColor",
              ]),
              width: hit.width,
              height: hit.height,
              x: hit.left - rect.left,
              y: hit.top - rect.top,
              iconWidth: upstream
                ? getComputedStyle(close.querySelector("i")!).width
                : getComputedStyle(close, "::after").width,
            },
            content: style(content, ["fontSize", "color"]),
          }
        }, upstream)
      const dialogMotion = async (
        page: Page,
        upstream: boolean,
        opening: boolean,
      ) =>
        page.evaluate(
          async ({ upstream, opening }) => {
            const selector = upstream
              ? ".el-dialog"
              : '[data-scope="dialog"][data-part="content"]'
            const trigger = opening
              ? Array.from(
                  document.querySelectorAll<HTMLElement>("button"),
                ).find(
                  (button) => button.textContent?.trim() === "Review settings",
                )
              : document.querySelector<HTMLElement>(
                  upstream
                    ? ".el-dialog__headerbtn"
                    : '[data-scope="dialog"][data-part="close-trigger"]',
                )
            const opacities: number[] = []
            const positions: number[] = []
            const tracks: { duration: number; timing: string }[] = []
            const t0 = performance.now()
            trigger?.click()
            await new Promise<void>((resolve) => {
              const frame = () => {
                const panel = document.querySelector<HTMLElement>(selector)
                if (
                  panel &&
                  panel.getBoundingClientRect().height > 0 &&
                  !panel.hidden
                ) {
                  let opacity = 1
                  let node: HTMLElement | null = panel
                  while (node) {
                    opacity *= Number(getComputedStyle(node).opacity)
                    for (const animation of node.getAnimations()) {
                      const timing = animation.effect?.getComputedTiming()
                      if (
                        timing &&
                        typeof timing.duration === "number" &&
                        timing.duration > 0
                      )
                        tracks.push({
                          duration: timing.duration,
                          timing: animation.effect?.getTiming().easing ?? "",
                        })
                    }
                    node = node.parentElement
                  }
                  opacities.push(opacity)
                  positions.push(panel.getBoundingClientRect().top)
                }
                if (performance.now() - t0 >= 420) resolve()
                else requestAnimationFrame(frame)
              }
              requestAnimationFrame(frame)
            })
            return {
              opening,
              visibleFrames: opacities.length,
              intermediate: opacities.filter(
                (value) => value > 0.05 && value < 0.95,
              ).length,
              travel: positions.length
                ? Math.max(...positions) - Math.min(...positions)
                : 0,
              durations: [...new Set(tracks.map((t) => t.duration))],
              endingVisible:
                document
                  .querySelector<HTMLElement>(selector)
                  ?.getBoundingClientRect().height > 0,
            }
          },
          { upstream, opening },
        )
      const verifyDialogMotion = (
        motion: Awaited<ReturnType<typeof dialogMotion>>,
      ) => {
        assert.ok(
          motion.intermediate >= 3,
          "Dialog must visibly fade with intermediate frames",
        )
        assert.ok(
          motion.travel >= 14,
          "Dialog must move from/to its 20px offset",
        )
        assert.ok(
          motion.durations.includes(300),
          "Dialog upstream transition lasts 300ms",
        )
        assert.equal(Boolean(motion.endingVisible), motion.opening)
      }
      for (const size of ["sm", "md", "lg"]) {
        await officialPage.evaluate(
          (size) => window.mountOfficial("Dialog", size),
          size,
        )
        await officialPage
          .getByRole("button", { name: "Review settings", exact: true })
          .click()
        await officialPage.locator(".el-dialog").waitFor()
        await officialPage.waitForTimeout(350)
        const expected = await measureDialog(officialPage, true)
        if (size === "md")
          await officialPage.screenshot({
            path: join(output, mode + "-Dialog-official.png"),
          })
        const officialMotion =
          size === "md"
            ? {
                close: await dialogMotion(officialPage, true, false),
                open: await dialogMotion(officialPage, true, true),
              }
            : undefined
        if (officialMotion) {
          verifyDialogMotion(officialMotion.close)
          verifyDialogMotion(officialMotion.open)
        }
        for (const framework of ["react", "vue", "svelte", "solid"]) {
          await native.evaluate(
            ({ framework, size }) =>
              window.mountSample(framework, "Dialog", {
                size,
                defaultOpen: false,
              }),
            { framework, size },
          )
          await native
            .getByRole("button", { name: "Review settings", exact: true })
            .click()
          await native
            .locator('[data-scope="dialog"][data-part="content"]')
            .waitFor()
          await native.waitForTimeout(350)
          const actual = await measureDialog(native, false)
          results.push({
            family: "Dialog",
            mode,
            size,
            framework,
            actualStyle: actual,
            officialStyle: expected,
          })
          assert.deepEqual(
            actual,
            expected,
            mode + " Dialog " + framework + " " + size,
          )
          if (size === "md") {
            await native.screenshot({
              path: join(output, mode + "-Dialog-" + framework + "-ready.png"),
            })
            const actualMotion = {
              close: await dialogMotion(native, false, false),
              open: await dialogMotion(native, false, true),
            }
            verifyDialogMotion(actualMotion.close)
            verifyDialogMotion(actualMotion.open)
            results.push({
              family: "Dialog",
              mode,
              size,
              framework,
              state: "animated",
              actualStyle: actualMotion,
              officialStyle: officialMotion,
            })
          }
        }
      }
    }
    assert.deepEqual(errors, [])
    await native.close()
    await officialPage.close()
  }
} finally {
  writeFileSync(join(output, "results.json"), JSON.stringify(results, null, 2))
  await browser.close()
  server.close()
}
assert.deepEqual(mismatches, [])
console.log(
  "Element Plus real source: " +
    results.length +
    " slot and color-mode comparisons passed",
)
