/** Render native catalog adapters against the pinned, real Element Plus Vue form controls. */
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { createServer } from "node:http"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join, resolve, extname, sep } from "node:path"
import { chromium, type Locator, type Page } from "playwright"
import { mountCatalogSample } from "./catalog-mount.ts"

const source = JSON.parse(
  readFileSync("packages/presets/element-plus/UPSTREAM.json", "utf8"),
)
const root = resolve("artifacts/element-plus-reference")
mkdirSync(root, { recursive: true })
const archive = join(root, "element-plus-" + source.version + ".tgz")
if (!existsSync(archive)) {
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
}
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
  "Build the Element Plus system catalog first",
)

const upstreamHtml =
  '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/upstream.css"><link rel="stylesheet" href="/upstream-dark.css"></head><body><div id="app" style="width:min(320px,100%)"></div><script src="/vue.js"></script><script src="/upstream.js"></script><script>' +
  `
const {h,createApp,ref} = Vue;
const E = ElementPlus;
let app;
window.mountOfficialForm = (name, size, state) => {
  app?.unmount();
  const disabled = state === "disabled" || state === "disabled-checked";
  const checked = state === "disabled-checked";
  const value = ref(name === "Checkbox" || name === "Switch" ? checked : name === "RadioGroup" ? "weekly" : name === "NumberInput" ? 2 : name === "OTPInput" ? "12" : "");
  const model = { get modelValue() { return value.value }, "onUpdate:modelValue": next => value.value = next };
  const form = (label, component) => h(E.ElForm,{labelPosition:"top",size},() => h(E.ElFormItem, {label,required:name === "Field",error:state === "invalid" ? "Choose a valid value." : undefined},component));
  const cases = {
    Checkbox: () => h(E.ElCheckbox,{...model,size,disabled,label:"Email me product updates"}),
    Switch: () => h(E.ElSwitch,{...model,size,disabled,activeText:"Email notifications"}),
    RadioGroup: () => h(E.ElRadioGroup,{...model,size,disabled},() => [
      h(E.ElRadio,{value:"daily"},()=>"Daily"),
      h(E.ElRadio,{value:"weekly"},()=>"Weekly"),
      h(E.ElRadio,{value:"monthly",disabled:true},()=>"Monthly (unavailable)")
    ]),
    Field: () => form("Work email",() => h(E.ElInput,{...model,size,disabled,placeholder:"name@example.com",type:"email"})),
    NumberInput: () => form("Tickets",() => h(E.ElInputNumber,{...model,size,disabled,min:1,max:10,step:1})),
    OTPInput: () => form("Verification code",() => h(E.ElInputOtp,{...model,size,disabled,length:6,inputmode:"numeric",type:"outlined"}))
  };
  app = createApp({setup(){return () => cases[name]()}});
  app.use(E);app.mount("#app");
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
      res.setHeader("Content-Type", "text/html; charset=utf-8")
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
      (
        {
          ".html": "text/html; charset=utf-8",
          ".js": "text/javascript; charset=utf-8",
          ".css": "text/css; charset=utf-8",
        } as Record<string, string>
      )[extname(file)] ?? "application/octet-stream",
    )
    res.end(readFileSync(file))
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
const origin = "http://127.0.0.1:" + (server.address() as { port: number }).port
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const output = join(root, "comparisons", "forms")
mkdirSync(output, { recursive: true })
const results: Record<string, unknown>[] = []
const mismatches: string[] = []
const unexpectedNavigations: string[] = []
const pageErrors: string[] = []
type Family =
  | "Checkbox"
  | "Switch"
  | "RadioGroup"
  | "Field"
  | "NumberInput"
  | "OTPInput"
type State = "default" | "disabled" | "disabled-checked" | "invalid"
const families: Family[] = [
  "Checkbox",
  "Switch",
  "RadioGroup",
  "Field",
  "NumberInput",
  "OTPInput",
]
const frameworks = ["react", "vue", "svelte", "solid"] as const
const sizes = [
  ["sm", "small"],
  ["md", "default"],
  ["lg", "large"],
] as const
const prefix = (scope: string, part: string) =>
  "[data-scope=" + scope + "][data-part=" + part + "]"
const css = {
  Checkbox: {
    control: prefix("checkbox", "control"),
    officialControl: ".el-checkbox__inner",
    label: prefix("checkbox", "label"),
    officialLabel: ".el-checkbox__label",
  },
  Switch: {
    control: prefix("switch", "control"),
    officialControl: ".el-switch__core",
    thumb: prefix("switch", "thumb"),
    officialThumb: ".el-switch__action",
    label: prefix("switch", "label"),
    officialLabel: ".el-switch__label",
  },
  RadioGroup: {
    control: prefix("radio-group", "item-control"),
    officialControl: ".el-radio__inner",
    label: prefix("radio-group", "item-text"),
    officialLabel: ".el-radio__label",
  },
  Field: {
    input: prefix("field", "input"),
    wrapper: prefix("field", "input"),
    officialInput: ".el-input__inner",
    officialWrapper: ".el-input__wrapper",
    label: prefix("field", "label"),
    officialLabel: ".el-form-item__label",
  },
  NumberInput: {
    input: prefix("number-input", "input"),
    wrapper: prefix("number-input", "control"),
    officialInput: ".el-input__inner",
    officialWrapper: ".el-input__wrapper",
    decrement: prefix("number-input", "decrement-trigger"),
    increment: prefix("number-input", "increment-trigger"),
    officialDecrement: ".el-input-number__decrease",
    officialIncrement: ".el-input-number__increase",
    root: ".el-input-number",
    label: prefix("number-input", "label"),
    officialLabel: ".el-form-item__label",
  },
  OTPInput: {
    input: prefix("otp-input", "input"),
    wrapper: prefix("otp-input", "input"),
    officialInput: ".el-input-otp__input",
    officialWrapper: ".el-input-otp__input-field",
    label: ".rd-otp-label",
    officialLabel: ".el-form-item__label",
  },
}

const style = async (
  locator: Locator,
  properties: string[],
  pseudo: string | null = null,
) =>
  locator.evaluate(
    (node, { properties, pseudo }) => {
      const computed = getComputedStyle(node, pseudo)
      return Object.fromEntries(
        properties.map((key) => [key, computed.getPropertyValue(key)]),
      )
    },
    { properties, pseudo },
  )
const compare = async (
  key: string,
  actual: Locator,
  expected: Locator,
  properties: string[],
  pseudo: string | null = null,
) => {
  const actualStyle = await style(actual, properties, pseudo)
  const officialStyle = await style(expected, properties, pseudo)
  results.push({ key, actualStyle, officialStyle })
  try {
    assert.deepEqual(actualStyle, officialStyle, key)
  } catch {
    mismatches.push(key + ": " + JSON.stringify({ actualStyle, officialStyle }))
  }
}
const dimensions = (locator: Locator) =>
  locator.evaluate((node) => {
    const r = node.getBoundingClientRect()
    return { width: r.width, height: r.height }
  })
const compareDimensions = async (
  key: string,
  actual: Locator,
  expected: Locator,
  width = true,
) => {
  const a = await dimensions(actual),
    b = await dimensions(expected)
  results.push({ key, actualStyle: a, officialStyle: b })
  if (
    Math.abs(a.height - b.height) >= 0.1 ||
    (width && Math.abs(a.width - b.width) >= 0.1)
  )
    mismatches.push(key + ": " + JSON.stringify({ a, b }))
}
const gap = async (locator: Locator) =>
  locator.evaluateAll((nodes) => {
    const a = nodes[0].getBoundingClientRect(),
      b = nodes[1].getBoundingClientRect()
    return b.left - a.right
  })
const settle = async (...pages: Page[]) =>
  await Promise.all(pages.map((page) => page.waitForTimeout(350)))
async function observeMotion(
  target: Locator,
  trigger: Locator,
  kind: "pseudo" | "position",
): Promise<string[]> {
  await target.evaluate((node, kind) => {
    const values: string[] = []
    const initial = performance.now()
    let started: number | null = null
    const track = () =>
      new Promise<string[]>((resolve) => {
        const sample = () => {
          const value =
            kind === "pseudo"
              ? getComputedStyle(node, "::after").transform
              : (
                  node.getBoundingClientRect().left -
                  node.parentElement!.getBoundingClientRect().left
                ).toFixed(2)
          const now = performance.now()
          if (values.at(-1) !== value) values.push(value)
          if (values.length > 1 && started === null) started = now
          // Anchor the observation to the first changed rendered frame, not the
          // automation command's start time (which may race other CI jobs).
          if (
            (started !== null && now - started >= 380) ||
            now - initial >= 3000
          )
            resolve(values)
          else requestAnimationFrame(sample)
        }
        sample()
      })
    Reflect.set(window, "formMotionFrames", track())
  }, kind)
  await trigger.click()
  return await target
    .page()
    .evaluate(async () => await Reflect.get(window, "formMotionFrames"))
}
const selectedFamilies = families.filter(
  (name) =>
    !process.argv.some((arg) => arg.startsWith("--family=")) ||
    process.argv.includes("--family=" + name),
)
const selectedFrameworks = frameworks.filter(
  (name) =>
    !process.argv.some((arg) => arg.startsWith("--framework=")) ||
    process.argv.includes("--framework=" + name),
)
const selectedModes = ["light", "dark"].filter(
  (name) =>
    !process.argv.some((arg) => arg.startsWith("--mode=")) ||
    process.argv.includes("--mode=" + name),
)
try {
  for (const mode of selectedModes) {
    const native = await browser.newPage({
      viewport: { width: 900, height: 600 },
    })
    const ref = await browser.newPage({ viewport: { width: 900, height: 600 } })
    const expectedNavigations = new Map<Page, string>()
    async function navigateFixture(page: Page, url: string) {
      expectedNavigations.set(page, new URL(url).href)
      try {
        const response = await page.goto(url, { waitUntil: "load" })
        assert.ok(response?.ok(), "Could not load " + url)
      } finally {
        expectedNavigations.delete(page)
      }
    }
    for (const [page, kind] of [
      [native, "Ready"],
      [ref, "Element Plus"],
    ] as const) {
      page.on("pageerror", (e) => {
        pageErrors.push(kind + ": " + e.message)
        console.error(kind + " page error: " + e.message)
      })
      page.on("framenavigated", (frame) => {
        if (frame !== page.mainFrame()) return
        if (frame.url() === expectedNavigations.get(page)) {
          expectedNavigations.delete(page)
          return
        }
        const event = kind + " unexpected navigation: " + frame.url()
        unexpectedNavigations.push(event)
        console.error(event)
      })
    }
    // A catalog state is independently loaded just like a Storybook iframe.
    // All clicks/transitions within that state execute on its real component DOM.
    const setupNative = async () => {
      await navigateFixture(native, origin)
      await native.waitForFunction(() =>
        Boolean(Reflect.get(window, "catalogNames")),
      )
      await native.evaluate((mode) => {
        document.documentElement.dataset.rdTheme =
          mode === "dark" ? "dark" : "default"
        document.querySelector<HTMLElement>("#app")!.style.width =
          "min(320px,100%)"
        document.body.style.backgroundColor = "var(--rd-system-colors--surface)"
      }, mode)
    }
    await setupNative()
    await navigateFixture(ref, origin + "/upstream")
    await ref.waitForFunction(
      () => typeof Reflect.get(window, "mountOfficialForm") === "function",
    )
    await ref.evaluate((mode) => {
      document.documentElement.classList.toggle("dark", mode === "dark")
      document.body.style.backgroundColor = "var(--el-bg-color)"
      document.body.style.fontFamily = "var(--el-font-family)"
    }, mode)
    for (const framework of selectedFrameworks) {
      for (const [size, upstreamSize] of sizes) {
        for (const family of selectedFamilies) {
          const key = [mode, framework, size, family].join("-")
          const mount = async (state: State) => {
            if (!process.argv.includes("--reuse-page")) await setupNative()
            await native.mouse.move(899, 599)
            await ref.mouse.move(899, 599)
            const options = {
              size,
              disabled: state === "disabled" || state === "disabled-checked",
              ...(state === "disabled-checked" ? { defaultChecked: true } : {}),
              ...(state === "invalid"
                ? { error: "Choose a valid value." }
                : {}),
              ...(family === "RadioGroup" ? { orientation: "horizontal" } : {}),
            }
            await mountCatalogSample(native, { framework, family, options })
            await ref.evaluate(
              ({ family, upstreamSize, state }) =>
                Reflect.get(window, "mountOfficialForm")(
                  family,
                  upstreamSize,
                  state,
                ),
              { family, upstreamSize, state },
            )
            await settle(native, ref)
          }
          const capture = async (state: string) => {
            await native.screenshot({
              path: join(output, key + "-" + state + "-ready.png"),
            })
            await ref.screenshot({
              path: join(output, key + "-" + state + "-official.png"),
            })
          }
          await mount("default")
          if (
            family === "Checkbox" ||
            family === "Switch" ||
            family === "RadioGroup"
          ) {
            const c = css[family]
            const a = native.locator(c.control).first(),
              b = ref.locator(c.officialControl).first()
            await compareDimensions(key + " default", a, b)
            await compare(key + " default control", a, b, [
              "background-color",
              "border-top-color",
              "border-radius",
            ])
            await compare(
              key + " default text",
              native.locator(c.label).first(),
              ref.locator(c.officialLabel).first(),
              ["font-size", "font-weight", "color"],
            )
            await capture("default")
            if (family !== "Switch") {
              await Promise.all([a.hover(), b.hover()])
              await settle(native, ref)
              await compare(key + " unchecked hover border", a, b, [
                "border-top-color",
              ])
              await capture("hover")
              await Promise.all([
                native.mouse.move(899, 599),
                ref.mouse.move(899, 599),
              ])
            }
            // Start from a fresh mount, then use actual keyboard traversal.
            await mount("default")
            await Promise.all([
              native.keyboard.press("Tab"),
              ref.keyboard.press("Tab"),
            ])
            await settle(native, ref)
            const focusIndex = family === "RadioGroup" ? 1 : 0
            await compare(
              key + " keyboard focus",
              native.locator(c.control).nth(focusIndex),
              ref.locator(c.officialControl).nth(focusIndex),
              [
                "outline-color",
                "outline-width",
                "outline-style",
                "outline-offset",
              ],
            )
            await capture("keyboard-focus")
            await mount("default")
            let nativeFrames: string[], referenceFrames: string[]
            if (family === "Switch") {
              const aThumb = native.locator(css.Switch.thumb),
                bThumb = ref.locator(css.Switch.officialThumb)
              await compareDimensions(key + " thumb", aThumb, bThumb)
              ;[nativeFrames, referenceFrames] = await Promise.all([
                observeMotion(aThumb, a, "position"),
                observeMotion(bThumb, b, "position"),
              ])
            } else {
              await compare(
                key + " mark timing",
                a,
                b,
                [
                  "transition-duration",
                  "transition-delay",
                  "transition-timing-function",
                ],
                "::after",
              )
              ;[nativeFrames, referenceFrames] = await Promise.all([
                observeMotion(a, a, "pseudo"),
                observeMotion(b, b, "pseudo"),
              ])
            }
            assert.equal(
              nativeFrames[0],
              referenceFrames[0],
              key + " entering start position",
            )
            assert.equal(
              nativeFrames.at(-1),
              referenceFrames.at(-1),
              key + " entering end position",
            )
            results.push({
              key: key + " on motion",
              nativeFrames,
              referenceFrames,
            })
            assert.ok(
              nativeFrames.length >= 3 && referenceFrames.length >= 3,
              key + " renders intermediate animation frames",
            )
            await settle(native, ref)
            await compare(key + " selected control", a, b, [
              "background-color",
              "border-top-color",
            ])
            await compare(
              key + " selected text",
              native.locator(c.label).first(),
              ref.locator(c.officialLabel).first(),
              ["color"],
            )
            await capture("checked")
            if (family !== "RadioGroup") {
              const pair =
                family === "Switch"
                  ? [
                      native.locator(css.Switch.thumb),
                      ref.locator(css.Switch.officialThumb),
                    ]
                  : [a, b]
              const kind = family === "Switch" ? "position" : "pseudo"
              const [na, rf] = await Promise.all([
                observeMotion(pair[0], a, kind),
                observeMotion(pair[1], b, kind),
              ])
              assert.equal(na[0], rf[0], key + " leaving start position")
              assert.equal(na.at(-1), rf.at(-1), key + " leaving end position")
              results.push({
                key: key + " off motion",
                nativeFrames: na,
                referenceFrames: rf,
              })
              assert.ok(
                na.length >= 3 && rf.length >= 3,
                key + " renders intermediate unchecking frames",
              )
            }
            await mount("disabled-checked")
            const index = family === "RadioGroup" ? 1 : 0
            await compare(
              key + " disabled checked control",
              native.locator(c.control).nth(index),
              ref.locator(c.officialControl).nth(index),
              ["background-color", "border-top-color"],
            )
            await compare(
              key + " disabled checked label",
              native.locator(c.label).nth(index),
              ref.locator(c.officialLabel).nth(index),
              ["color"],
            )
            await capture("disabled-checked")
          } else {
            const c = css[family]
            const input = native.locator(c.input).first(),
              officialInput = ref.locator(c.officialInput).first()
            const wrapper = native.locator(c.wrapper).first(),
              officialWrapper = ref.locator(c.officialWrapper).first()
            await compareDimensions(
              key + " default dimensions",
              wrapper,
              officialWrapper,
              family !== "Field",
            )
            await compare(key + " default border", wrapper, officialWrapper, [
              "box-shadow",
              "border-radius",
            ])
            await compare(key + " default input text", input, officialInput, [
              "font-size",
              "color",
            ])
            await compare(key + " ring timing", wrapper, officialWrapper, [
              "transition-duration",
              "transition-timing-function",
            ])
            if (family === "NumberInput") {
              const nbutton = native.locator(css.NumberInput.increment)
              const obutton = ref.locator(css.NumberInput.officialIncrement)
              assert.match(
                (await nbutton.getAttribute("aria-label")) ?? "",
                /increas|increment/i,
              )
              assert.match(
                (await native
                  .locator(css.NumberInput.decrement)
                  .getAttribute("aria-label")) ?? "",
                /decreas|decrement/i,
              )
              const actualIcon = await style(
                nbutton,
                ["width", "height", "transform"],
                "::after",
              )
              const officialIcon = await style(obutton.locator(".el-icon"), [
                "width",
                "height",
                "transform",
              ])
              results.push({
                key: key + " increment icon",
                actualStyle: actualIcon,
                officialStyle: officialIcon,
              })
              if (JSON.stringify(actualIcon) !== JSON.stringify(officialIcon))
                mismatches.push(
                  key +
                    " increment icon: " +
                    JSON.stringify({ actualIcon, officialIcon }),
                )
              await compareDimensions(
                key + " increment button",
                nbutton,
                obutton,
              )
              await compare(key + " increment button", nbutton, obutton, [
                "background-color",
                "color",
                "border-left-color",
                "border-radius",
                "font-size",
              ])
              await compareDimensions(
                key + " decrement button",
                native.locator(css.NumberInput.decrement),
                ref.locator(css.NumberInput.officialDecrement),
              )
              await Promise.all([nbutton.hover(), obutton.hover()])
              await settle(native, ref)
              await compare(key + " increment hover", nbutton, obutton, [
                "color",
              ])
              await compare(
                key + " increment hover ring",
                wrapper,
                officialWrapper,
                ["box-shadow"],
              )
              await capture("hover-stepper")
              await Promise.all([nbutton.click(), obutton.click()])
              await settle(native, ref)
              const aValue = await input.inputValue(),
                bValue = await officialInput.inputValue()
              if (aValue !== "3" || bValue !== "3")
                mismatches.push(
                  key + " stepper click: " + JSON.stringify({ aValue, bValue }),
                )
              await mount("default")
            }
            if (family === "OTPInput") {
              assert.equal(
                await gap(native.locator(c.input)),
                await gap(ref.locator(c.officialWrapper)),
                key + " digit gap",
              )
              assert.equal(
                await input.inputValue(),
                await officialInput.inputValue(),
                key + " first digit",
              )
              // Source leaves blank inputs blank; a Kit placeholder must not
              // add a visible extra circle glyph to the Element Plus preset.
              assert.equal(
                await ref
                  .locator(c.officialInput)
                  .nth(2)
                  .getAttribute("placeholder"),
                null,
              )
              const emptyDigit = native.locator(c.input).nth(2)
              if ((await emptyDigit.getAttribute("placeholder")) === "○") {
                assert.equal(
                  (await style(emptyDigit, ["opacity"], "::placeholder"))
                    .opacity,
                  "0",
                  key + " blank digit placeholder",
                )
              }
            }
            {
              await compare(
                key + " form label",
                native.locator(c.label),
                ref.locator(c.officialLabel),
                ["font-size", "line-height", "color", "margin-bottom"],
              )
            }
            if (family === "Field") {
              await compare(
                key + " required label asterisk",
                native.locator(css.Field.label),
                ref.locator(css.Field.officialLabel),
                ["content", "color", "margin-right"],
                "::before",
              )
            }
            await capture("default")
            await Promise.all([wrapper.hover(), officialWrapper.hover()])
            await settle(native, ref)
            await compare(key + " hover ring", wrapper, officialWrapper, [
              "box-shadow",
            ])
            await capture("hover")
            await Promise.all([input.focus(), officialInput.focus()])
            await settle(native, ref)
            await compare(key + " focused ring", wrapper, officialWrapper, [
              "box-shadow",
            ])
            await capture("focus")
            if (family !== "OTPInput") {
              await mount("invalid")
              await Promise.all([input.focus(), officialInput.focus()])
              await settle(native, ref)
              await compare(key + " invalid focus", wrapper, officialWrapper, [
                "box-shadow",
              ])
              await capture("invalid-focused")
            }
            await mount("disabled")
            await compare(key + " disabled wrapper", wrapper, officialWrapper, [
              "box-shadow",
              "background-color",
            ])
            await compare(key + " disabled text", input, officialInput, [
              "color",
            ])
            await capture("disabled")
          }
        }
      }
    }
    await native.close()
    await ref.close()
  }
} finally {
  const suffix = process.argv
    .slice(2)
    .filter((arg) => arg.startsWith("--"))
    .map((arg) => arg.replace(/^--/, "").replace(/=/g, "-"))
    .join("-")
  writeFileSync(
    join(output, suffix ? "results-" + suffix + ".json" : "results.json"),
    JSON.stringify(
      { results, mismatches, unexpectedNavigations, pageErrors },
      null,
      2,
    ),
  )
  await browser.close()
  server.close()
}
assert.deepEqual(mismatches, [])
assert.deepEqual(unexpectedNavigations, [])
assert.deepEqual(pageErrors, [])
console.log(
  "Element Plus form reference: " +
    results.length +
    " style/geometry/motion comparisons passed",
)
