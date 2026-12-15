/**
 * Destyler extensions have no official shadcn counterpart. This audit renders
 * the real native adapters with the Base Nova preset and checks their own
 * layout/interaction contracts, not fictitious pixel parity with shadcn.
 */
import assert from "node:assert/strict"
import { existsSync } from "node:fs"
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { extname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { chromium, type Page } from "playwright"
import { build } from "vite"
import { createSystem } from "../packages/system/dist/index.js"
import { presetShadcn } from "../packages/presets/shadcn/dist/index.js"

const root = fileURLToPath(new URL("../", import.meta.url))
const output = join(root, "artifacts/shadcn-extension-design")
const origin = "https://extension-design.test"
const frameworks = ["react", "vue", "solid", "svelte"] as const
const sizes = ["sm", "md", "lg"] as const
const names = [
  "Clipboard",
  "ColorPicker",
  "Dynamic",
  "Edit",
  "FileUpload",
  "FloatingPanel",
  "NumberInput",
  "QRCode",
  "Signature",
  "Steps",
  "Timer",
  "Tour",
  "Tree",
] as const
type Family = (typeof names)[number]
type Framework = (typeof frameworks)[number]
type Size = (typeof sizes)[number]
const props: Record<Family, object> = {
  Clipboard: { label: "Workspace reference", value: "design-system-demo" },
  ColorPicker: {
    label: "Accent",
    defaultValue: "#2563EB",
    presets: ["#2563EB", "#7C3AED", "#0F766E"],
  },
  Dynamic: {
    label: "Tags",
    defaultValue: ["Design", "Accessibility"],
    maxTags: 5,
    name: "tags",
  },
  Edit: { label: "Project", defaultValue: "Design system" },
  FileUpload: {
    label: "Attachments",
    accept: ".txt",
    maxFiles: 2,
    maxFileSize: 1024,
  },
  FloatingPanel: { trigger: "Open workspace notes", title: "Workspace notes" },
  NumberInput: {
    label: "Tickets",
    defaultValue: "2",
    min: 1,
    max: 10,
    step: 1,
    description: "Choose one to ten tickets.",
  },
  QRCode: { label: "Ready sample QR code", value: "Destyler Ready" },
  Signature: { label: "Signature" },
  Steps: {
    label: "Setup",
    items: [
      { id: "first", label: "Profile", description: "Add your name." },
      { id: "second", label: "Review", description: "Check your settings." },
    ],
  },
  Timer: { label: "Elapsed time" },
  Tour: {
    label: "Start tour",
    steps: [
      {
        id: "first",
        title: "Projects",
        description: "Find all your projects.",
      },
      { id: "second", title: "People", description: "Invite your teammates." },
    ],
  },
  Tree: {
    label: "Workspace files",
    items: [
      {
        value: "docs",
        label: "Documents",
        children: [
          { value: "guide", label: "Guide.md" },
          { value: "notes", label: "Notes.md" },
        ],
      },
      {
        value: "assets",
        label: "Assets",
        children: [{ value: "logo", label: "Logo.svg" }],
      },
    ],
    defaultExpandedValue: ["docs"],
  },
}
const familyScope = (name: Family) =>
  name === "QRCode"
    ? "qr-code"
    : name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase()

function fixture(framework: Framework) {
  const jsx = framework === "react" || framework === "solid"
  const source = `../../packages/${framework}/src/index`
  const imports = `import { ${names.join(", ")} } from '${source}'`
  const declarations = `const size = new URLSearchParams(location.search).get('size') || 'md'; const specs=${JSON.stringify(props)}; const qrSizes={sm:96,md:176,lg:512}; document.documentElement.dataset.rdTheme = new URLSearchParams(location.search).get('theme') || 'default';`
  const components = names
    .map((name) => {
      const size = name === "QRCode" ? "qrSizes[size]" : "size"
      const attr =
        framework === "vue"
          ? `v-bind="specs.${name}" :size="${size}"`
          : `{...specs.${name}} size={${size}}`
      const child =
        name === "FloatingPanel"
          ? "Notes remain within the viewport. Use the close button to dismiss."
          : ""
      const invalid =
        name === "NumberInput"
          ? `<div data-extension-case="invalid"><NumberInput label="Invalid tickets" error="Choose a valid number." defaultValue="2" ${framework === "vue" ? ':size="size"' : "size={size}"} /></div>`
          : ""
      return `<section data-family="${name}"><h2>${name}</h2><${name} ${attr}${child ? `>${child}</${name}>` : " />"}${invalid}</section>`
    })
    .join("")
  const body = `<main>${components}</main>`
  if (framework === "react")
    return {
      extension: "tsx",
      code: `import {createRoot} from 'react-dom/client'; ${imports}; ${declarations} createRoot(document.getElementById('root')!).render(${body});`,
    }
  if (framework === "solid")
    return {
      extension: "tsx",
      code: `/** @jsxImportSource solid-js */\nimport {render} from 'solid-js/web'; ${imports}; ${declarations} render(()=>${body},document.getElementById('root')!);`,
    }
  assert.ok(!jsx)
  if (framework === "vue")
    return {
      extension: "vue",
      code: `<script setup>${imports}; ${declarations}</script><template>${body}</template>`,
      entry:
        "import {createApp} from 'vue'; import Fixture from './Fixture.vue'; createApp(Fixture).mount('#root');",
    }
  return {
    extension: "svelte",
    code: `<script>${imports}; ${declarations}</script>${body}`,
    entry:
      "import {mount} from 'svelte'; import Fixture from './Fixture.svelte'; mount(Fixture,{target:document.getElementById('root')});",
  }
}
const plugins = {
  react: async () => [(await import("@vitejs/plugin-react")).default()],
  vue: async () => [(await import("@vitejs/plugin-vue")).default()],
  solid: async () => [(await import("vite-plugin-solid")).default()],
  svelte: async () =>
    (await import("@sveltejs/vite-plugin-svelte")).svelte({
      configFile: false,
    }),
}
const types: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
}
const executablePath =
  process.env.CHROMIUM_PATH ||
  (existsSync(chromium.executablePath())
    ? undefined
    : existsSync("/usr/bin/chromium")
      ? "/usr/bin/chromium"
      : undefined)
async function waitUntil(predicate: () => Promise<boolean>, message: string) {
  for (let attempt = 0; attempt < 40; attempt++) {
    if (await predicate()) return
    await new Promise((resolve) => setTimeout(resolve, 50))
  }
  throw new Error(message)
}
async function measure(page: Page, family: Family, size: Size) {
  const section = page.locator(`[data-family="${family}"]`)
  const recipe = section
    .locator(`[data-rd-recipe="${familyScope(family)}"]`)
    .first()
  await recipe.waitFor()
  const metrics = await recipe.evaluate((node) => {
    const box = node.getBoundingClientRect()
    const visibleControls = Array.from(
      node.querySelectorAll("input:not([type=hidden]),button,svg[role=img]"),
    ).filter((element) => {
      const b = element.getBoundingClientRect()
      return (
        b.width > 0 &&
        b.height > 0 &&
        getComputedStyle(element).visibility !== "hidden"
      )
    })
    return {
      width: box.width,
      height: box.height,
      controls: visibleControls.map((control) => {
        const css = getComputedStyle(control)
        const b = control.getBoundingClientRect()
        return {
          part:
            control.getAttribute("data-part") ??
            control.getAttribute("data-rd-slot") ??
            control.tagName,
          width: b.width,
          height: b.height,
          radius: css.borderRadius,
          foreground: css.color,
          background: css.backgroundColor,
          disabled: control.matches(":disabled,[aria-disabled=true]"),
        }
      }),
      widthOverflow: node.scrollWidth - node.clientWidth,
    }
  })
  assert.ok(metrics.width > 0 && metrics.height > 0, `${family} is visible`)
  if (metrics.widthOverflow > 1)
    console.log(
      await recipe.evaluate((node) =>
        Array.from(node.querySelectorAll("*"))
          .filter((el) => el.getBoundingClientRect().width > 0)
          .map((el) => {
            const r = el.getBoundingClientRect(),
              c = getComputedStyle(el)
            return {
              tag: el.tagName,
              part: el.getAttribute("data-part"),
              width: r.width,
              minWidth: c.minWidth,
              maxWidth: c.maxWidth,
              display: c.display,
              flex: c.flex,
            }
          }),
      ),
    )
  assert.ok(
    metrics.widthOverflow <= 1,
    `${family} overflows by ${metrics.widthOverflow}px`,
  )
  if (family === "QRCode") {
    const svg = recipe.getByRole("img")
    const b = await svg.boundingBox()
    assert.ok(b && Math.abs(b.width - b.height) < 1)
    const wanted = { sm: 96, md: 176, lg: 512 }[size]
    assert.ok(b.width <= wanted + 1 && b.width <= metrics.width + 1)
    assert.equal(
      await svg.evaluate((node) => getComputedStyle(node).backgroundColor),
      "rgb(255, 255, 255)",
    )
  } else {
    assert.equal(await recipe.getAttribute("data-rd-size"), size)
    const height = { sm: 28, md: 32, lg: 36 }[size]
    // Check actual preset geometry, not just a data-rd-size marker. Dynamic
    // and Tree instead own chip and hierarchy sizing, not button heights.
    if (family !== "Dynamic" && family !== "Tree") {
      if (family === "NumberInput") {
        const b = await recipe.locator('[data-part="control"]').boundingBox()
        assert.ok(b && Math.abs(b.height - height) < 0.1)
      } else {
        const controls = metrics.controls.filter(
          (control) => control.height > 1,
        )
        assert.ok(controls.length)
        for (const control of controls)
          assert.ok(
            Math.abs(control.height - height) < 0.1,
            `${family} ${size} density: ${control.part} height ${control.height} instead of ${height}`,
          )
      }
    }
  }
  if (family === "NumberInput") {
    const valid = recipe.locator('[data-part="control"]')
    const invalidRoot = section.locator('[data-extension-case="invalid"]')
    const invalid = invalidRoot.locator('[data-part="control"]')
    const input = invalidRoot.getByRole("spinbutton")
    assert.equal(await input.getAttribute("aria-invalid"), "true")
    const read = (element: Element) => {
      const c = getComputedStyle(element)
      return { border: c.borderColor, ring: c.boxShadow }
    }
    const normal = await valid.evaluate(read)
    const error = await invalid.evaluate(read)
    assert.equal(normal.ring, "none")
    assert.notEqual(
      error.border,
      normal.border,
      "invalid input group uses error border",
    )
    assert.notEqual(
      error.ring,
      "none",
      "invalid input group uses error ring before focus",
    )
    await input.focus()
    assert.deepEqual(
      await invalid.evaluate(read),
      error,
      "keyboard focus preserves invalid ring",
    )
    await input.blur()
  }
  return metrics
}
async function interaction(page: Page, family: Family) {
  const section = page.locator(`[data-family="${family}"]`)
  const part = (name: string) => section.locator(`[data-part="${name}"]`)
  const button = (name: string | RegExp) =>
    section.getByRole("button", { name, exact: typeof name === "string" })
  switch (family) {
    case "Clipboard":
      await button(/copy/i).click()
      await section
        .getByRole("status")
        .getByText(/copied to clipboard/i)
        .waitFor()
      assert.equal(
        await page.evaluate(() => navigator.clipboard.readText()),
        "design-system-demo",
      )
      break
    case "ColorPicker":
      await part("trigger").click()
      await button("Select #7C3AED").click()
      await waitUntil(
        async () =>
          (await button("Select #7C3AED").getAttribute("aria-pressed")) ===
          "true",
        "selected color",
      )
      await button("OK").click()
      break
    case "Dynamic": {
      const input = section.getByRole("textbox")
      await input.fill("Design systems")
      await button("Add").click()
      await section.getByText("Design systems", { exact: true }).waitFor()
      break
    }
    case "Edit":
      await part("edit-trigger").click()
      await section.getByRole("textbox").fill("New project")
      await part("submit-trigger").click()
      await section.getByText("New project", { exact: true }).waitFor()
      break
    case "FileUpload":
      await section.locator("input[type=file]").setInputFiles({
        name: "notes.txt",
        mimeType: "text/plain",
        buffer: Buffer.from("notes"),
      })
      await section.getByText("notes.txt", { exact: true }).waitFor()
      break
    case "FloatingPanel": {
      await button("Open workspace notes").click()
      const content = section.getByRole("dialog")
      await content.waitFor()
      const b = await content.boundingBox()
      assert.ok(
        b &&
          b.width <= page.viewportSize()!.width &&
          b.height <= page.viewportSize()!.height,
      )
      return content
    }
    case "NumberInput": {
      const input = section.getByRole("spinbutton", {
        name: "Tickets",
        exact: true,
      })
      await input.focus()
      await input.press("ArrowUp")
      await waitUntil(
        async () => (await input.inputValue()) === "3",
        "number step",
      )
      break
    }
    case "Signature": {
      const canvas = part("control")
      await canvas.scrollIntoViewIfNeeded()
      const b = await canvas.boundingBox()
      assert.ok(b)
      await page.mouse.move(b.x + b.width / 3, b.y + b.height / 3)
      await page.mouse.down()
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 6 })
      await page.mouse.up()
      await section
        .getByRole("status")
        .getByText(/1 stroke/i)
        .waitFor()
      break
    }
    case "Steps":
      await button("Next").click()
      await section
        .locator('[aria-current="step"]')
        .getByText("Review", { exact: false })
        .waitFor()
      break
    case "Timer":
      await button("Start").click()
      await button("Pause").waitFor()
      await button("Pause").click()
      await button("Resume").waitFor()
      break
    case "Tour":
      await button("Start tour").click()
      await section.getByRole("dialog").waitFor()
      await button("Next").click()
      await section.getByText("People", { exact: true }).waitFor()
      return section.getByRole("dialog")
    case "Tree":
      await section
        .getByRole("treeitem", { name: "Guide.md", exact: true })
        .click()
      await waitUntil(
        async () =>
          (await section
            .getByRole("treeitem", { name: "Guide.md", exact: true })
            .getAttribute("aria-selected")) === "true",
        "tree selection",
      )
      break
    case "QRCode":
      break
  }
  return section
}

await mkdir(output, { recursive: true })
const tmp = await mkdtemp(join(root, "artifacts/.extension-design-"))
const browser = await chromium.launch({ executablePath })
type Measurement = Awaited<ReturnType<typeof measure>>
interface PageResult {
  framework: Framework
  theme: string
  width: number
  size: Size
  measurements: Record<Family, Measurement>
}
const results: PageResult[] = []
const failures: string[] = []
const selectedFramework = process.env.EXTENSION_FRAMEWORK
try {
  for (const framework of frameworks) {
    if (selectedFramework && framework !== selectedFramework) continue
    const { extension, code, entry } = fixture(framework)
    const out = join(tmp, "dist")
    await writeFile(join(tmp, `Fixture.${extension}`), code)
    await writeFile(
      join(tmp, "theme.css"),
      createSystem({
        presets: [presetShadcn()],
      }).generateCSS(),
    )
    await writeFile(
      join(tmp, "entry.js"),
      `import '@fontsource-variable/geist'; import './theme.css'; ${entry ?? `import './Fixture.${extension}';`}`,
    )
    await writeFile(
      join(tmp, "index.html"),
      `<!DOCTYPE html><html lang="en" data-rd-theme="default"><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Independent Extension Design</title><style>@layer base{*{box-sizing:border-box}body{margin:0;background:var(--rd-system-colors--surface);color:var(--rd-system-colors--foreground);font:14px/1.5 var(--rd-system-fonts--body)}main{padding:24px;display:grid;gap:24px;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));align-items:start}section{min-width:0;max-width:100%;padding:12px;border:1px dashed var(--rd-system-colors--hairline);border-radius:8px}[data-extension-case=invalid]{margin-top:16px}section>h2{font-size:12px;color:var(--rd-system-colors--secondary);margin:0 0 20px}}</style><div id="root"></div><script type="module" src="./entry.js"></script>`,
    )
    await build({
      root: tmp,
      configFile: false,
      base: "./",
      plugins: await plugins[framework](),
      logLevel: "error",
      build: { outDir: out },
    })
    for (const theme of ["default", "dark"])
      for (const width of [900, 360])
        for (const size of sizes) {
          if (
            process.env.EXTENSION_CASE &&
            process.env.EXTENSION_CASE !== `${theme}-${width}-${size}`
          )
            continue
          const context = await browser.newContext({
            viewport: { width, height: 820 },
            colorScheme: theme === "dark" ? "dark" : "light",
          })
          context.setDefaultTimeout(4500)
          try {
            await context.grantPermissions(
              ["clipboard-read", "clipboard-write"],
              { origin },
            )
            await context.route(`${origin}/**`, async (route) => {
              const file = new URL(route.request().url()).pathname.slice(1)
              if (!/^(index\.html|assets\/[\w.-]+)$/.test(file))
                return route.fulfill({ status: 404 })
              return route.fulfill({
                contentType: types[extname(file)] ?? "application/octet-stream",
                body: await readFile(join(out, file)),
              })
            })
            const page = await context.newPage()
            const errors: string[] = []
            page.on("pageerror", (error) => errors.push(error.message))
            await page.goto(`${origin}/index.html?theme=${theme}&size=${size}`)
            await page.locator('[data-family="Tree"]').waitFor()
            await page.evaluate(() => document.fonts.ready)
            const prefix = `${framework}-${theme}-${width}-${size}`
            const measurements = {} as Record<Family, Measurement>
            for (const family of names)
              measurements[family] = await measure(page, family, size)
            assert.ok(
              await page.evaluate(
                () => document.documentElement.scrollWidth <= innerWidth,
              ),
              "no horizontal page overflow",
            )
            await page.screenshot({
              path: join(output, `${prefix}.png`),
              fullPage: true,
            })
            // Exercise the representative interaction state for each extension in
            // both themes and widths, at md density. All other densities retain
            // measured geometry; full behavior is covered by component regressions.
            if (size === "md")
              for (const family of names) {
                const locator = await interaction(page, family)
                await locator.screenshot({
                  path: join(output, `${prefix}-${family}.png`),
                })
                if (family === "FloatingPanel" || family === "Tour") {
                  await page.keyboard.press("Escape")
                  await locator.waitFor({ state: "hidden" })
                }
              }
            assert.deepEqual(errors, [])
            results.push({ framework, theme, width, size, measurements })
            console.log(`PASS ${prefix} ${names.length} independent families`)
          } catch (error) {
            failures.push(
              `${framework}-${theme}-${width}-${size}: ${error instanceof Error ? error.stack : error}`,
            )
            console.error(failures.at(-1))
          } finally {
            await context.close()
          }
        }
  }
  // The extension recipes are shared, but native props and markup are not.
  // Matching dimensions/colors are evidence that each adapter consumes the
  // same preset correctly. Never call this a shadcn counterpart comparison.
  for (const baseline of results.filter(
    (result) => result.framework === "react",
  )) {
    const matching = results.filter(
      (result) =>
        result.framework !== "react" &&
        result.theme === baseline.theme &&
        result.width === baseline.width &&
        result.size === baseline.size,
    )
    for (const peer of matching)
      for (const family of names) {
        const base = baseline.measurements[family]
        const actual = peer.measurements[family]
        try {
          for (const key of ["width", "height"] as const)
            assert.ok(
              Math.abs(actual[key] - base[key]) < 0.1,
              `root ${key}: ${actual[key]} / ${base[key]}`,
            )
          assert.equal(actual.controls.length, base.controls.length)
          for (const [i, control] of actual.controls.entries()) {
            const expected = base.controls[i]
            for (const key of ["width", "height"] as const)
              assert.ok(
                Math.abs(control[key] - expected[key]) < 0.1,
                `control ${i} ${key}`,
              )
            for (const key of [
              "radius",
              "foreground",
              "background",
              "disabled",
            ] as const)
              assert.equal(control[key], expected[key], `control ${i} ${key}`)
          }
        } catch (error) {
          failures.push(
            `${peer.framework}-${peer.theme}-${peer.width}-${peer.size} ${family} differs from React: ${error instanceof Error ? error.message : error}`,
          )
          console.error(failures.at(-1))
        }
      }
  }
  if (
    !selectedFramework &&
    !process.env.EXTENSION_CASE &&
    results.length !== 48
  )
    failures.push(
      `Expected 48 native-adapter theme/width/size pages, got ${results.length}`,
    )
} finally {
  await browser.close()
  await rm(tmp, { recursive: true, force: true })
  await writeFile(
    join(output, "results.json"),
    JSON.stringify(
      {
        comparison: "independent extension design, no official counterpart",
        results,
        failures,
      },
      null,
      2,
    ),
  )
}
assert.equal(failures.length, 0, "extension design audit failures")
