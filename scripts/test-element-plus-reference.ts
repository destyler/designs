/** Compare real Element Plus Vue renders against the corresponding native Ready slots. */
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { createServer } from "node:http"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join, resolve, extname, sep } from "node:path"
import { chromium } from "playwright"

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
    ["height", "borderRadius", "backgroundColor"],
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
    ] of samples) {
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
