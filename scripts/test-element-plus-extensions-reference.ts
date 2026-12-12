/** Measure comparable Element Plus slots and validate the Destyler-only extension behaviors. */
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
const upstreamHtml = `<!doctype html><html><head><meta name="viewport" content="width=device-width">
<link rel="stylesheet" href="/upstream.css"><link rel="stylesheet" href="/upstream-dark.css"></head>
<body><div id="app" style="width:min(320px,100%)"></div><script src="/vue.js"></script><script src="/upstream.js"></script><script>
const { h, createApp, ref } = Vue;
const E = ElementPlus;
let app;
window.mountOfficial = (name, size) => {
  app?.unmount();
  const value = ref(name === "Dynamic" ? ["Design", "Accessibility"] : name === "Toggle" ? false : name === "ToggleGroup" ? "bold" : name === "ColorPicker" ? "#2563EB" : "");
  const model = { get modelValue(){return value.value}, "onUpdate:modelValue":v=>value.value=v };
  const samples = {
    Dynamic: () => h(E.ElInputTag, {...model,size,max:5}),
    FileUpload: () => h(E.ElUpload, {autoUpload:false, accept: "text/plain,.txt"}, {trigger:()=>h(E.ElButton,{type:"primary",size},()=>"Choose files")}),
    Toggle: () => h(E.ElCheckTag, {checked:value.value,"onUpdate:checked":v=>value.value=v},()=>"Pin item"),
    ToggleGroup: () => h(E.ElSegmented,{...model,size,options:[{value:"bold",label:"Bold"},{value:"italic",label:"Italic"},{value:"underline",label:"Underline"}]}),
    ColorPicker: () => h(E.ElColorPicker,{...model,size,predefine:["#2563EB","#7C3AED","#0F766E"]}),
    Timer: () => h(E.ElStatistic,{value:0}),
    Clipboard: () => h(E.ElInput,{modelValue:"design-system-demo",readonly:true,size}),
  };
  app=createApp({setup(){return()=>samples[name]()}});
  app.use(E);
  app.mount("#app");
};
</script></body></html>`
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
const output = join(root, "comparisons", "extensions")
mkdirSync(output, { recursive: true })
const results: unknown[] = []
const failures: string[] = []
const frameworks = ["react", "vue", "svelte", "solid"] as const
const sizes = { sm: "small", md: "default", lg: "large" } as const
type Size = keyof typeof sizes
type Mode = "light" | "dark"
type Fixture =
  | "Dynamic"
  | "FileUpload"
  | "Toggle"
  | "ToggleGroup"
  | "ColorPicker"
  | "Timer"
  | "Clipboard"
const slot = (scope: string, part: string) =>
  `[data-scope="${scope}"][data-part="${part}"]`
async function mount(
  page: Page,
  framework: string,
  name: string,
  size: Size = "md",
) {
  await page.evaluate(
    ({ framework, name, size }) =>
      window.mountSample(
        framework,
        name,
        name === "ColorPicker"
          ? {
              size,
              defaultValue: "#2563EB",
              presets: ["#2563EB", "#7C3AED", "#0F766E"],
            }
          : name === "QRCode" || name === "AspectRatio"
            ? {}
            : { size },
      ),
    { framework, name, size },
  )
  await page.mouse.move(899, 599)
  await page.waitForTimeout(350)
}
async function mountOfficial(page: Page, name: Fixture, size: Size = "md") {
  await page.evaluate(({ name, size }) => window.mountOfficial(name, size), {
    name,
    size: sizes[size],
  })
  await page.mouse.move(899, 599)
  await page.waitForTimeout(350)
}
async function style(page: Page, selector: string, properties: string[]) {
  return await page
    .locator(selector)
    .first()
    .evaluate((el, properties) => {
      const c = getComputedStyle(el),
        rect = el.getBoundingClientRect()
      return Object.fromEntries(
        properties.map((key) => [
          key,
          key === "width" || key === "height" ? rect[key] : c[key],
        ]),
      )
    }, properties)
}
async function compare(
  native: Page,
  reference: Page,
  context: string,
  a: string,
  b: string,
  properties: string[],
) {
  const actualStyle = await style(native, a, properties),
    officialStyle = await style(reference, b, properties)
  results.push({ context, native: a, official: b, actualStyle, officialStyle })
  for (const p of properties) {
    const n = actualStyle[p],
      r = officialStyle[p]
    const same =
      typeof n === "number" && typeof r === "number"
        ? Math.abs(n - r) <= 1
        : n === r
    if (!same) failures.push(`${context} ${p}: ${n} != ${r}`)
  }
}
async function ensure(condition: boolean, context: string) {
  results.push({ context, passed: condition })
  if (!condition) failures.push(context)
}
const focusFamilies =
  process.env.ELEMENT_PLUS_AUDIT_FAMILIES?.split(",").filter(Boolean)
async function attempt(context: string, fn: () => Promise<void>) {
  if (focusFamilies && !focusFamilies.includes(context.split("/").at(-1)!))
    return
  try {
    await fn()
  } catch (error) {
    failures.push(`${context}: ${String(error)}`)
    console.error(context, String(error))
  }
}
try {
  for (const mode of ["light", "dark"] as Mode[]) {
    if (
      process.env.ELEMENT_PLUS_AUDIT_MODE &&
      process.env.ELEMENT_PLUS_AUDIT_MODE !== mode
    )
      continue
    const native = await browser.newPage({
      viewport: { width: 900, height: 600 },
    })
    const reference = await browser.newPage({
      viewport: { width: 900, height: 600 },
    })
    native.setDefaultTimeout(4000)
    reference.setDefaultTimeout(4000)
    await native.goto(origin)
    await reference.goto(origin + "/upstream")
    await native.waitForFunction(() => Boolean(window.catalogNames))
    await reference.waitForFunction(
      () => typeof window.mountOfficial === "function",
    )
    await native.evaluate((mode) => {
      document.documentElement.dataset.rdTheme =
        mode === "dark" ? "dark" : "default"
      document.querySelector<HTMLElement>("#app")!.style.width =
        "min(320px,100%)"
      document.body.style.backgroundColor = "var(--rd-system-colors--surface)"
    }, mode)
    await reference.evaluate((mode) => {
      document.documentElement.classList.toggle("dark", mode === "dark")
      document.body.style.backgroundColor = "var(--el-bg-color)"
      document.body.style.fontFamily = "var(--el-font-family)"
    }, mode)
    for (const framework of frameworks) {
      if (
        process.env.ELEMENT_PLUS_AUDIT_FRAMEWORK &&
        process.env.ELEMENT_PLUS_AUDIT_FRAMEWORK !== framework
      )
        continue
      // Compare source-compatible slots only; the complete component contracts differ.
      for (const size of ["sm", "md", "lg"] as Size[]) {
        if (
          process.env.ELEMENT_PLUS_AUDIT_SIZE &&
          process.env.ELEMENT_PLUS_AUDIT_SIZE !== size
        )
          continue
        const ctx = `${framework}/${mode}/${size}`
        await attempt(ctx + "/Dynamic", async () => {
          await mount(native, framework, "Dynamic", size)
          await mountOfficial(reference, "Dynamic", size)
          const tag = slot("dynamic", "item-preview")
          await compare(
            native,
            reference,
            ctx + "/Dynamic/tag",
            tag,
            ".el-input-tag .el-tag",
            [
              "height",
              "fontSize",
              "fontWeight",
              "borderRadius",
              "color",
              "backgroundColor",
            ],
          )
          await compare(
            native,
            reference,
            ctx + "/Dynamic/control",
            slot("dynamic", "control"),
            ".el-input-tag",
            [
              "minHeight",
              "paddingTop",
              "paddingBottom",
              "borderRadius",
              "boxShadow",
              "backgroundColor",
            ],
          )
          await native
            .locator(slot("dynamic", "item-delete-trigger"))
            .first()
            .click()
          await ensure(
            (await native.locator(tag).count()) === 1,
            ctx + "/Dynamic/delete one tag",
          )
          await native.locator(slot("dynamic", "input")).fill("Audit")
          await native.getByRole("button", { name: "Add", exact: true }).click()
          await ensure(
            (await native.locator(tag).count()) === 2,
            ctx + "/Dynamic/add tag",
          )
        })
        await attempt(ctx + "/FileUpload", async () => {
          await mount(native, framework, "FileUpload", size)
          await mountOfficial(reference, "FileUpload", size)
          await compare(
            native,
            reference,
            ctx + "/FileUpload/trigger",
            slot("file-upload", "trigger"),
            ".el-upload .el-button",
            [
              "height",
              "fontSize",
              "fontWeight",
              "borderRadius",
              "backgroundColor",
              "color",
            ],
          )
          const file = {
            name: "sample.txt",
            mimeType: "text/plain",
            buffer: Buffer.from("test fixture"),
          }
          await native.locator("input[type=file]").setInputFiles(file)
          await reference.locator("input[type=file]").setInputFiles(file)
          await native
            .locator(slot("file-upload", "item-name"))
            .first()
            .waitFor()
          await reference
            .locator(".el-upload-list__item-name")
            .first()
            .waitFor()
          // File list motion is tested separately against real frames.
          // Wait for both actual painted entry animations before comparing
          // settled typography and capturing evidence.
          await Promise.all(
            [
              native.locator(slot("file-upload", "item")).first(),
              reference.locator(".el-upload-list__item").first(),
            ].map((item) =>
              item.evaluate(async (node) => {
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
              }),
            ),
          )
          await compare(
            native,
            reference,
            ctx + "/FileUpload/item-name",
            slot("file-upload", "item-name"),
            ".el-upload-list__item-name",
            ["fontSize", "color"],
          )
          if (size === "md") {
            await native.screenshot({
              path: join(
                output,
                ctx.replaceAll("/", "-") + "-FileUpload-accepted-native.png",
              ),
            })
            if (framework === "vue")
              await reference.screenshot({
                path: join(output, mode + "-FileUpload-accepted-official.png"),
              })
          }
          await ensure(
            await native
              .locator(slot("file-upload", "item-delete-trigger"))
              .first()
              .isVisible(),
            ctx + "/FileUpload/remove accessible",
          )
          await native
            .locator(slot("file-upload", "item-delete-trigger"))
            .first()
            .click()
          await native
            .getByText("No files selected.", { exact: true })
            .waitFor()
          await native
            .locator(slot("file-upload", "item-name"))
            .waitFor({ state: "detached" })
          await ensure(
            (await native.locator(slot("file-upload", "item-name")).count()) ===
              0,
            ctx + "/FileUpload/remove",
          )
        })
        await attempt(ctx + "/ToggleGroup", async () => {
          await mount(native, framework, "ToggleGroup", size)
          await mountOfficial(reference, "ToggleGroup", size)
          const item = slot("toggle-group", "item")
          await compare(
            native,
            reference,
            ctx + "/ToggleGroup/root",
            slot("toggle-group", "root"),
            ".el-segmented",
            ["height", "backgroundColor", "borderRadius", "paddingTop"],
          )
          await compare(
            native,
            reference,
            ctx + "/ToggleGroup/unselected",
            item + ":nth-child(2)",
            ".el-segmented__item:nth-of-type(3)",
            ["height", "fontSize", "borderRadius", "color"],
          )
          await native
            .getByRole("button", { name: "Italic", exact: true })
            .click()
          await ensure(
            (await native
              .getByRole("button", { name: "Bold", exact: true })
              .getAttribute("aria-pressed")) === "true" &&
              (await native
                .getByRole("button", { name: "Italic", exact: true })
                .getAttribute("aria-pressed")) === "true",
            ctx + "/ToggleGroup/multiple selection retained",
          )
        })
        await attempt(ctx + "/ColorPicker", async () => {
          await mount(native, framework, "ColorPicker", size)
          await mountOfficial(reference, "ColorPicker", size)
          await native.locator(slot("color-picker", "trigger")).click()
          await reference.locator(".el-color-picker").click()
          await reference
            .locator(".el-color-predefine__color-selector")
            .first()
            .waitFor()
          await reference.waitForTimeout(350)
          await compare(
            native,
            reference,
            ctx + "/ColorPicker/popup",
            slot("color-picker", "content"),
            ".el-color-picker__panel",
            [
              "width",
              "height",
              "borderRadius",
              "backgroundColor",
              "borderTopColor",
            ],
          )
          const swatch = slot("color-picker", "swatch-trigger")
          await compare(
            native,
            reference,
            ctx + "/ColorPicker/trigger",
            slot("color-picker", "trigger"),
            ".el-color-picker__trigger",
            ["width", "height", "borderRadius"],
          )
          await compare(
            native,
            reference,
            ctx + "/ColorPicker/saturation",
            slot("color-picker", "area"),
            ".el-color-svpanel",
            ["width", "height"],
          )
          await compare(
            native,
            reference,
            ctx + "/ColorPicker/hue",
            slot("color-picker", "channel-slider") + '[data-channel="hue"]',
            ".el-color-hue-slider",
            ["width", "height"],
          )
          await compare(
            native,
            reference,
            ctx + "/ColorPicker/input",
            ".rd-color-hex",
            ".el-color-picker-panel__footer .el-input",
            ["width", "height"],
          )
          await compare(
            native,
            reference,
            ctx + "/ColorPicker/predefine",
            swatch,
            ".el-color-predefine__color-selector",
            ["height", "width", "borderRadius"],
          )
          const swatchColors = await native
            .locator(swatch)
            .evaluateAll((nodes) =>
              nodes.map((node) => getComputedStyle(node).backgroundColor),
            )
          await ensure(
            JSON.stringify(swatchColors) ===
              JSON.stringify([
                "rgb(37, 99, 235)",
                "rgb(124, 58, 237)",
                "rgb(15, 118, 110)",
              ]),
            ctx + "/ColorPicker/preset fills",
          )
          await native
            .getByRole("button", { name: "Select #7C3AED", exact: true })
            .click()
          await ensure(
            (
              await native.locator(".rd-color-hex").inputValue()
            ).toUpperCase() === "#7C3AED",
            ctx + "/ColorPicker/preset commit",
          )
          await native.getByRole("button", { name: "OK", exact: true }).click()
          await native.locator(slot("color-picker", "trigger")).click()
          await ensure(
            (
              await native.locator(".rd-color-hex").inputValue()
            ).toUpperCase() === "#7C3AED",
            ctx + "/ColorPicker/confirmed value",
          )
          await native.keyboard.press("Escape")
          await reference.keyboard.press("Escape")
        })
        await attempt(ctx + "/Clipboard", async () => {
          await mount(native, framework, "Clipboard", size)
          await mountOfficial(reference, "Clipboard", size)
          await compare(
            native,
            reference,
            ctx + "/Clipboard/input",
            "[data-rd-copy-value]",
            ".el-input__wrapper",
            ["height", "borderRadius", "boxShadow", "backgroundColor"],
          )
          await ensure(
            (await native
              .locator("[data-rd-copy-value]")
              .getAttribute("readonly")) !== null,
            ctx + "/Clipboard/readonly input",
          )
        })
      }
      const ctx = `${framework}/${mode}/md`
      await attempt(ctx + "/Toggle", async () => {
        await mount(native, framework, "Toggle")
        await mountOfficial(reference, "Toggle")
        const toggle = slot("toggle", "root")
        await native.mouse.move(899, 599)
        await reference.mouse.move(899, 599)
        await compare(
          native,
          reference,
          ctx + "/Toggle/off",
          toggle,
          ".el-check-tag",
          [
            "height",
            "fontSize",
            "fontWeight",
            "borderRadius",
            "backgroundColor",
            "color",
          ],
        )
        const colorMotion = async (page: Page, selector: string) =>
          page.locator(selector).evaluate(async (node) => {
            const el = node as HTMLElement
            const colors = [getComputedStyle(node).backgroundColor]
            el.click()
            const start = performance.now()
            await new Promise<void>((resolve) => {
              const frame = () => {
                colors.push(getComputedStyle(node).backgroundColor)
                if (performance.now() - start >= 350) resolve()
                else requestAnimationFrame(frame)
              }
              requestAnimationFrame(frame)
            })
            return colors
          })
        const actualMotion = await colorMotion(native, toggle)
        const officialMotion = await colorMotion(reference, ".el-check-tag")
        const distinct = (values: string[]) => new Set(values).size
        await ensure(
          distinct(actualMotion) > 3 && distinct(officialMotion) > 3,
          ctx + "/Toggle/intermediate color frames",
        )
        results.push({
          context: ctx + "/Toggle/motion",
          actualMotion,
          officialMotion,
        })
        await native.mouse.move(899, 599)
        await reference.mouse.move(899, 599)
        await native.waitForTimeout(350)
        await reference.waitForTimeout(350)
        await compare(
          native,
          reference,
          ctx + "/Toggle/on",
          toggle,
          ".el-check-tag",
          [
            "height",
            "backgroundColor",
            "color",
            "transitionDuration",
            "transitionTimingFunction",
          ],
        )
        await native.screenshot({
          path: join(
            output,
            ctx.replaceAll("/", "-") + "-Toggle-checked-native.png",
          ),
        })
        if (framework === "vue")
          await reference.screenshot({
            path: join(output, mode + "-Toggle-checked-official.png"),
          })
      })
      await attempt(ctx + "/Timer", async () => {
        await mount(native, framework, "Timer")
        await mountOfficial(reference, "Timer")
        await compare(
          native,
          reference,
          ctx + "/Timer/statistic",
          slot("timer", "area"),
          ".el-statistic__content",
          ["fontSize", "fontWeight", "color"],
        )
        await native.getByRole("button", { name: "Start", exact: true }).click()
        await native.waitForTimeout(1100)
        await native.getByRole("button", { name: "Pause", exact: true }).click()
        const text = await native.locator(slot("timer", "area")).textContent()
        await ensure(text !== "00:00:00", ctx + "/Timer/advances")
        await native.getByRole("button", { name: "Reset", exact: true }).click()
        await ensure(
          (await native.locator(slot("timer", "area")).textContent()) ===
            "00:00:00",
          ctx + "/Timer/reset",
        )
      })
      // Independent extensions: deliberately not an official pixel parity claim.
      await attempt(ctx + "/AspectRatio", async () => {
        await mount(native, framework, "AspectRatio")
        await native.screenshot({
          path: join(
            output,
            ctx.replaceAll("/", "-") + "-AspectRatio-native.png",
          ),
        })
        const ratio = await native
          .locator('[data-rd-recipe="aspect-ratio"]')
          .first()
          .boundingBox()
        await ensure(
          Boolean(
            ratio && Math.abs(ratio.width / ratio.height - 16 / 9) < 0.02,
          ),
          ctx + "/AspectRatio/16:9 geometry",
        )
      })
      await attempt(ctx + "/QRCode", async () => {
        await mount(native, framework, "QRCode")
        await native.screenshot({
          path: join(output, ctx.replaceAll("/", "-") + "-QRCode-native.png"),
        })
        const frame = native.locator('[data-rd-recipe="qr-code"] svg').first()
        const rect = await frame.boundingBox()
        await ensure(
          Boolean(rect && Math.abs(rect.width - rect.height) < 1),
          ctx + "/QRCode/square geometry",
        )
        await ensure(
          (await frame.locator("path").count()) > 0,
          ctx + "/QRCode/nonempty svg pattern (scan validation separate)",
        )
      })
      await attempt(ctx + "/Edit", async () => {
        await mount(native, framework, "Edit")
        await native.screenshot({
          path: join(output, ctx.replaceAll("/", "-") + "-Edit-native.png"),
        })
        await native.locator(slot("edit", "edit-trigger")).click()
        await native.locator(slot("edit", "input")).fill("Visual acceptance")
        await native.locator(slot("edit", "submit-trigger")).click()
        await ensure(
          (await native.locator(slot("edit", "preview")).textContent()) ===
            "Visual acceptance",
          ctx + "/Edit/commit",
        )
      })
      await attempt(ctx + "/Collapsible", async () => {
        await mount(native, framework, "Collapsible")
        const panel = native.locator(slot("collapsible", "content"))
        const sampleHeight = async () =>
          native.evaluate(async () => {
            const t = document.querySelector<HTMLElement>(
                '[data-scope="collapsible"][data-part="trigger"]',
              )!,
              p = document.querySelector<HTMLElement>(
                '[data-scope="collapsible"][data-part="content"]',
              )!
            t.focus()
            await new Promise<void>((r) =>
              requestAnimationFrame(() => requestAnimationFrame(() => r())),
            )
            const heights = [p.getBoundingClientRect().height]
            t.click()
            const start = performance.now()
            await new Promise<void>((r) => {
              const frame = () => {
                heights.push(p.getBoundingClientRect().height)
                if (performance.now() - start >= 400) r()
                else requestAnimationFrame(frame)
              }
              requestAnimationFrame(frame)
            })
            return { heights, arrow: getComputedStyle(t, "::after").transform }
          })
        const open = await sampleHeight()
        await panel.waitFor()
        await ensure(
          open.heights.at(-1)! > 25 &&
            open.arrow === "matrix(0, 1, -1, 0, 0, 0)",
          ctx + "/Collapsible/open",
        )
        await native.screenshot({
          path: join(
            output,
            ctx.replaceAll("/", "-") + "-Collapsible-open-native.png",
          ),
        })
        const close = await sampleHeight()
        await panel.waitFor({ state: "hidden" })
        const intermediate = (heights: number[]) =>
          heights.filter((h) => h > 2 && h < Math.max(...heights) - 2)
        await ensure(
          intermediate(open.heights).length >= 3 &&
            intermediate(close.heights).length >= 3,
          ctx + "/Collapsible/intermediate height frames",
        )
        await ensure(
          close.heights.at(-1) === 0 && close.arrow === "none",
          ctx + "/Collapsible/closed",
        )
        results.push({ context: ctx + "/Collapsible/motion", open, close })
      })
      await attempt(ctx + "/Signature", async () => {
        await mount(native, framework, "Signature")
        await native.screenshot({
          path: join(
            output,
            ctx.replaceAll("/", "-") + "-Signature-native.png",
          ),
        })
        const surface = native.locator(slot("signature", "control"))
        const rect = await surface.boundingBox()
        await ensure(
          Boolean(rect && rect.width > 100 && rect.height > 100),
          ctx + "/Signature/surface",
        )
        if (rect) {
          await native.mouse.move(rect.x + 20, rect.y + 20)
          await native.mouse.down()
          await native.mouse.move(rect.x + 80, rect.y + 50, { steps: 5 })
          await native.mouse.up()
          await ensure(
            (await surface.locator("path").count()) > 0,
            ctx + "/Signature/ink",
          )
          await native.locator(slot("signature", "clear-trigger")).click()
          await ensure(
            (await surface.locator("path").count()) === 0,
            ctx + "/Signature/clear",
          )
        }
      })
      // Store real default/settled specimens for all compared families.
      for (const family of [
        "Dynamic",
        "FileUpload",
        "Toggle",
        "ToggleGroup",
        "ColorPicker",
        "Timer",
        "Clipboard",
      ] as Fixture[]) {
        if (focusFamilies && !focusFamilies.includes(family)) continue
        await mount(native, framework, family)
        if (family === "ColorPicker") {
          await native.locator(slot("color-picker", "trigger")).click()
          await native.locator(slot("color-picker", "content")).waitFor()
          await native.waitForTimeout(350)
        }
        await native.screenshot({
          path: join(
            output,
            `${ctx.replaceAll("/", "-")}-${family}-native.png`,
          ),
        })
        if (framework === "vue") {
          await mountOfficial(reference, family)
          if (family === "ColorPicker") {
            await reference.locator(".el-color-picker").click()
            await reference
              .locator(".el-color-predefine__color-selector")
              .first()
              .waitFor()
            await reference.waitForTimeout(350)
          }
          await reference.screenshot({
            path: join(output, `${mode}-${family}-official.png`),
          })
        }
      }
    }
    await native.close()
    await reference.close()
  }
} finally {
  writeFileSync(
    join(
      output,
      "results" +
        [
          process.env.ELEMENT_PLUS_AUDIT_FRAMEWORK,
          process.env.ELEMENT_PLUS_AUDIT_MODE,
          process.env.ELEMENT_PLUS_AUDIT_SIZE,
          process.env.ELEMENT_PLUS_AUDIT_FAMILIES?.replaceAll(",", "-"),
        ]
          .filter(Boolean)
          .map((x) => "-" + x)
          .join("") +
        ".json",
    ),
    JSON.stringify({ results, failures }, null, 2),
  )
  await browser.close()
  server.close()
}
assert.deepEqual(failures, [])
console.log(
  "Element Plus extension comparisons and behavior checks: " +
    results.length +
    " passed",
)
