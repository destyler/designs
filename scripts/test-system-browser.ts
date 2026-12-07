import assert from "node:assert/strict"
import { mkdir, writeFile, readFile } from "node:fs/promises"
import { createServer } from "node:http"
import { resolve, join, extname } from "node:path"
import { build } from "vite"
import { chromium } from "playwright"
import { destyler } from "../packages/system/dist/vite.js"
import { createSystem } from "../packages/system/dist/index.js"
import { presetShadcn } from "../packages/presets/shadcn/dist/index.js"
import tailwind from "@tailwindcss/vite"
const root = resolve("artifacts/system-browser")
await mkdir(root, { recursive: true })
const config = {
  presets: [presetShadcn()],
  theme: {
    tokens: { sizes: { control: { md: "46px" }, indicator: { md: "24px" } } },
    semanticTokens: { colors: { primary: "#7c3aed" } },
  },
}
const options = [
  { value: "personal", label: "Personal" },
  { value: "studio", label: "Studio" },
]
const frameworks = {
  react: {
    ext: "tsx",
    plugin: async () => (await import("@vitejs/plugin-react")).default(),
    source: `import {createRoot} from 'react-dom/client';import {useState} from 'react';import {Select,Checkbox,Switch,Dialog,RadioGroup,Slider,NumberInput,Combobox,Toggle,Progress,Collapsible} from '../../../packages/react/src/index';import './tailwind.css';import 'virtual:destyler.css';const options=${JSON.stringify(options)};function App(){const [filled,setFilled]=useState(true);return <><Select label="Workspace" options={options} defaultValue="studio" size="md" slotProps={{trigger:{className:'rounded-none'}}}/><Checkbox label="Enabled" defaultChecked size="md"/><button onClick={()=>setFilled(v=>!v)}>Change appearance</button><Select label="Filled" options={options} defaultValue="studio" variant={filled?"filled":"outline"} size={filled?"sm":"lg"}/><Checkbox label="Outline" defaultChecked variant="outline"/><Switch label="Notifications" size="lg"/><Dialog trigger="Preferences" title="Preferences" description="Nested control" size="lg"><Select label="Inside" options={options} size="sm" variant="filled"/></Dialog><RadioGroup label="Frequency" items={options} defaultValue="studio" orientation="horizontal" size="lg"/><Slider label="Volume" defaultValue={30} step={10} orientation="vertical" size="lg"/><Slider label="Brightness" defaultValue={30} step={10} size="sm"/><NumberInput label="Quantity" defaultValue="2" min={0} max={10} size="lg"/><Combobox label="Search workspace" options={options} size="sm"/><Toggle label="Bold" size="lg" variant="solid"/><Progress label="Upload progress" value={42} size="sm"/><Collapsible trigger="More settings" size="lg"><Toggle label="Nested toggle" size="sm"/></Collapsible><section data-rd-theme="dark"><Select label="Dark" options={options} size="sm"/><section data-rd-theme="default"><Checkbox label="Nested" defaultChecked size="lg"/></section></section></>}createRoot(document.getElementById("app")).render(<App/>);`,
  },
  vue: {
    ext: "vue",
    plugin: async () => (await import("@vitejs/plugin-vue")).default(),
    source: `<script setup>import {ref} from "vue";const filled=ref(true);import {Select,Checkbox,Switch,Dialog,RadioGroup,Slider,NumberInput,Combobox,Toggle,Progress,Collapsible} from '../../../packages/vue/src/index';const options=${JSON.stringify(options)}</script><template><Select label="Workspace" :options="options" default-value="studio" size="md" :slot-props="{trigger:{className:'rounded-none'}}"/><Checkbox label="Enabled" :default-checked="true" size="md"/><button @click="filled=!filled">Change appearance</button><Select label="Filled" :options="options" default-value="studio" :variant="filled?'filled':'outline'" :size="filled?'sm':'lg'"/><Checkbox label="Outline" :default-checked="true" variant="outline"/><Switch label="Notifications" size="lg"/><Dialog trigger="Preferences" title="Preferences" description="Nested control" size="lg"><Select label="Inside" :options="options" size="sm" variant="filled"/></Dialog><RadioGroup label="Frequency" :items="options" default-value="studio" orientation="horizontal" size="lg"/><Slider label="Volume" :default-value="30" :step="10" orientation="vertical" size="lg"/><Slider label="Brightness" :default-value="30" :step="10" size="sm"/><NumberInput label="Quantity" default-value="2" :min="0" :max="10" size="lg"/><Combobox label="Search workspace" :options="options" size="sm"/><Toggle label="Bold" size="lg" variant="solid"/><Progress label="Upload progress" :value="42" size="sm"/><Collapsible trigger="More settings" size="lg"><Toggle label="Nested toggle" size="sm"/></Collapsible><section data-rd-theme="dark"><Select label="Dark" :options="options" size="sm"/><section data-rd-theme="default"><Checkbox label="Nested" :default-checked="true" size="lg"/></section></section></template>`,
    entry: `import {createApp} from 'vue';import App from './App.vue';import 'virtual:destyler.css';import './tailwind.css';createApp(App).mount('#app');`,
  },
  solid: {
    ext: "tsx",
    plugin: async () => (await import("vite-plugin-solid")).default(),
    source: `import {render} from 'solid-js/web';import {createSignal} from 'solid-js';import {Select,Checkbox,Switch,Dialog,RadioGroup,Slider,NumberInput,Combobox,Toggle,Progress,Collapsible} from '../../../packages/solid/src/index';import './tailwind.css';import 'virtual:destyler.css';const options=${JSON.stringify(options)};render(()=>{const [filled,setFilled]=createSignal(true);return <><Select label="Workspace" options={options} defaultValue="studio" size="md" slotProps={{trigger:{className:'rounded-none'}}}/><Checkbox label="Enabled" defaultChecked size="md"/><button onClick={()=>setFilled(v=>!v)}>Change appearance</button><Select label="Filled" options={options} defaultValue="studio" variant={filled()?"filled":"outline"} size={filled()?"sm":"lg"}/><Checkbox label="Outline" defaultChecked variant="outline"/><Switch label="Notifications" size="lg"/><Dialog trigger="Preferences" title="Preferences" description="Nested control" size="lg"><Select label="Inside" options={options} size="sm" variant="filled"/></Dialog><RadioGroup label="Frequency" items={options} defaultValue="studio" orientation="horizontal" size="lg"/><Slider label="Volume" defaultValue={30} step={10} orientation="vertical" size="lg"/><Slider label="Brightness" defaultValue={30} step={10} size="sm"/><NumberInput label="Quantity" defaultValue="2" min={0} max={10} size="lg"/><Combobox label="Search workspace" options={options} size="sm"/><Toggle label="Bold" size="lg" variant="solid"/><Progress label="Upload progress" value={42} size="sm"/><Collapsible trigger="More settings" size="lg"><Toggle label="Nested toggle" size="sm"/></Collapsible><section data-rd-theme="dark"><Select label="Dark" options={options} size="sm"/><section data-rd-theme="default"><Checkbox label="Nested" defaultChecked size="lg"/></section></section></>},document.getElementById('app'));`,
  },
  svelte: {
    ext: "svelte",
    plugin: async () => (await import("@sveltejs/vite-plugin-svelte")).svelte(),
    source: `<script>let filled=$state(true);import {Select,Checkbox,Switch,Dialog,RadioGroup,Slider,NumberInput,Combobox,Toggle,Progress,Collapsible} from '../../../packages/svelte/src/index';const options=${JSON.stringify(options)}</script><Select label="Workspace" {options} defaultValue="studio" size="md" slotProps={{trigger:{className:'rounded-none'}}}/><Checkbox label="Enabled" defaultChecked size="md"/><button onclick={()=>filled=!filled}>Change appearance</button><Select label="Filled" {options} defaultValue="studio" variant={filled?"filled":"outline"} size={filled?"sm":"lg"}/><Checkbox label="Outline" defaultChecked={true} variant="outline"/><Switch label="Notifications" size="lg"/><Dialog trigger="Preferences" title="Preferences" description="Nested control" size="lg"><Select label="Inside" {options} size="sm" variant="filled"/></Dialog><RadioGroup label="Frequency" items={options} defaultValue="studio" orientation="horizontal" size="lg"/><Slider label="Volume" defaultValue={30} step={10} orientation="vertical" size="lg"/><Slider label="Brightness" defaultValue={30} step={10} size="sm"/><NumberInput label="Quantity" defaultValue="2" min={0} max={10} size="lg"/><Combobox label="Search workspace" {options} size="sm"/><Toggle label="Bold" size="lg" variant="solid"/><Progress label="Upload progress" value={42} size="sm"/><Collapsible trigger="More settings" size="lg"><Toggle label="Nested toggle" size="sm"/></Collapsible><section data-rd-theme="dark"><Select label="Dark" {options} size="sm"/><section data-rd-theme="default"><Checkbox label="Nested" defaultChecked size="lg"/></section></section>`,
    entry: `import {mount} from 'svelte';import App from './App.svelte';import 'virtual:destyler.css';import './tailwind.css';mount(App,{target:document.getElementById('app')});`,
  },
}
frameworks.static = {
  ...frameworks.react,
  source: frameworks.react.source.replace(
    "import './tailwind.css';import 'virtual:destyler.css';",
    "import './generated.css';",
  ),
}
for (const [name, f] of Object.entries(frameworks)) {
  const dir = join(root, name)
  await mkdir(dir, { recursive: true })
  await writeFile(
    join(dir, "destyler.config.ts"),
    "import {defineConfig} from '../../../packages/system/dist/index.js';import {presetShadcn} from '../../../packages/presets/shadcn/dist/index.js';export default defineConfig({presets:[presetShadcn()],theme:" +
      JSON.stringify(config.theme) +
      "});",
  )
  await writeFile(
    join(dir, "tailwind.css"),
    '@import "tailwindcss";\n@source inline("rounded-none");\n',
  )
  if (name === "static")
    await writeFile(
      join(dir, "generated.css"),
      createSystem({ presets: [presetShadcn()] }).generateCSS(),
    )
  await writeFile(join(dir, "App." + f.ext), f.source)
  if (f.entry) await writeFile(join(dir, "main.ts"), f.entry)
  await writeFile(
    join(dir, "index.html"),
    `<!doctype html><html><meta name="viewport" content="width=device-width"><style>body{padding:20px;font-family:system-ui}#app{display:grid;gap:16px;max-width:440px;margin:auto}section{display:grid;gap:12px;padding:12px;border:1px solid #7b8799;border-radius:12px}</style><body><div id="app"></div><script type="module" src="./${f.entry ? "main.ts" : "App." + f.ext}"></script></body></html>`,
  )
  await build({
    root: dir,
    configFile: false,
    base: "./",
    plugins:
      name === "static"
        ? [await f.plugin()]
        : [await f.plugin(), tailwind(), destyler()],
    build: { outDir: "dist", emptyOutDir: true },
    logLevel: "warn",
  })
}
const server = createServer(async (req, res) => {
  try {
    const path = join(
      root,
      req.url.replace(/^\/(\w+)\//, "$1/dist/").replace(/\/$/, "/index.html"),
    )
    const body = await readFile(path)
    res.setHeader(
      "Content-Type",
      { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" }[
        extname(path)
      ] ?? "application/octet-stream",
    )
    res.end(body)
  } catch {
    res.statusCode = 404
    res.end()
  }
})
await new Promise((r) => server.listen(0, "127.0.0.1", r))
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
try {
  for (const name of Object.keys(frameworks)) {
    const page = await browser.newPage({
      viewport: { width: 360, height: 800 },
    })
    const isStatic = name === "static"
    const errors = []
    page.on("pageerror", (e) => errors.push(e.message))
    await page.goto(
      "http://127.0.0.1:" + server.address().port + "/" + name + "/",
    )
    const trigger = page
      .locator('[data-scope="select"][data-part="trigger"]')
      .first()
    await trigger.waitFor()
    const style = (locator, key) =>
      locator.evaluate((node, key) => getComputedStyle(node)[key], key)
    assert.equal(
      await style(trigger, "minHeight"),
      isStatic ? "32px" : "46px",
      name + " size",
    )
    assert.equal(
      await style(trigger, "borderRadius"),
      isStatic ? "10px" : "0px",
      name + " Tailwind override",
    )
    assert.match(await trigger.innerText(), /Studio/)
    const control = page
      .locator('[data-scope="checkbox"][data-part="control"]')
      .first()
    assert.equal(
      await style(control, "width"),
      isStatic ? "16px" : "24px",
      name + " checkbox size",
    )
    assert.equal(
      await style(control, "backgroundColor"),
      isStatic ? "oklch(0 0 0)" : "rgb(124, 58, 237)",
      name + " semantic override",
    )
    const night = page.locator(
      '[data-rd-theme="dark"] [data-scope="select"][data-part="trigger"]',
    )
    assert.equal(
      await style(night, "backgroundColor"),
      "oklch(1 0 0 / 0.045)",
      name + " night",
    )
    assert.equal(
      await style(page.locator('[data-rd-theme="dark"]'), "backgroundColor"),
      "oklch(0.145 0 0)",
      name + " readable theme container",
    )
    assert.equal(await style(night, "minHeight"), "28px", name + " night size")
    const nested = page.locator(
      '[data-rd-theme="default"] [data-scope="checkbox"][data-part="control"]',
    )
    assert.equal(
      await style(nested, "backgroundColor"),
      isStatic ? "oklch(0 0 0)" : "rgb(124, 58, 237)",
      name + " nested default",
    )
    assert.equal(await style(nested, "width"), "20px", name + " nested size")
    const filled = page
      .locator(
        '[data-rd-recipe="select"][data-rd-variant="filled"] [data-part="trigger"]',
      )
      .first()
    assert.equal(
      await style(filled, "backgroundColor"),
      "oklch(0.97 0 0)",
      name + " filled select",
    )
    await filled.evaluate((node) =>
      node.setAttribute("data-test-preserved", "true"),
    )
    await page.getByRole("button", { name: "Change appearance" }).click()
    const changed = page.locator('[data-test-preserved="true"]')
    await changed.evaluate(async (node) => {
      await Promise.allSettled(node.getAnimations().map((a) => a.finished))
    })
    assert.equal(
      await style(changed, "backgroundColor"),
      "rgba(0, 0, 0, 0)",
      name + " reactive variant",
    )
    assert.equal(
      await style(changed, "minHeight"),
      "36px",
      name + " reactive size",
    )
    assert.match(await changed.innerText(), /Studio/)
    assert.equal(
      await changed.getAttribute("variant"),
      null,
      name + " no visual prop leakage",
    )
    const outline = page.locator(
      '[data-rd-recipe="checkbox"][data-rd-variant="outline"] [data-part="control"]',
    )
    assert.equal(
      await style(outline, "backgroundColor"),
      "oklch(1 0 0)",
      name + " outline checkbox",
    )
    const switchControl = page.locator(
      '[data-scope="switch"][data-part="control"]',
    )
    assert.equal(
      await style(switchControl, "width"),
      "44px",
      name + " switch size",
    )
    await switchControl.click()
    await page.waitForFunction(
      () =>
        document
          .querySelector('[data-scope="switch"][data-part="control"]')
          ?.getAttribute("data-state") === "checked",
    )
    const switchColor = isStatic ? "oklch(0 0 0)" : "rgb(124, 58, 237)"
    // The native Shadcn switch now transitions its visual state. Wait for
    // the actual final semantic color, not just the synchronous data-state.
    await page.waitForFunction(
      (expected) => {
        const node = document.querySelector(
          '[data-scope="switch"][data-part="control"]',
        )
        return node && getComputedStyle(node).backgroundColor === expected
      },
      switchColor,
      { timeout: 2000 },
    )
    assert.equal(
      await style(switchControl, "backgroundColor"),
      switchColor,
      name + " switch semantic color",
    )
    await page.getByRole("button", { name: "Preferences" }).click()
    const dialog = page.getByRole("dialog")
    await dialog.waitFor()
    const bounds = await dialog.boundingBox()
    assert.ok(
      bounds &&
        bounds.x >= 0 &&
        bounds.x + bounds.width <= 360 &&
        bounds.width > 250,
      name + " responsive dialog",
    )
    assert.equal(
      await style(
        dialog.locator('[data-scope="select"][data-part="trigger"]'),
        "minHeight",
      ),
      "28px",
      name + " nested recipe size",
    )
    // Kit installs the focus trap asynchronously; wait for real initial focus.
    await dialog.locator(":focus").waitFor()
    await page.keyboard.press("Escape")
    await dialog.waitFor({ state: "hidden" })
    const radio = page.getByRole("radiogroup", { name: "Frequency" })
    assert.equal(
      await radio.getAttribute("data-rd-orientation"),
      "horizontal",
      name + " native radio recipe",
    )
    assert.equal(
      await style(radio, "display"),
      "grid",
      name + " direct root styled",
    )
    assert.equal(
      await style(radio.locator(".rd-radio-group-items"), "flexDirection"),
      "row",
    )
    assert.equal(
      await style(radio.locator('[data-part="item-control"]').first(), "width"),
      "20px",
    )
    await radio
      .locator('[data-part="item"]')
      .filter({ hasText: "Personal" })
      .click()
    assert.ok(await radio.getByRole("radio", { name: "Personal" }).isChecked())
    const slider = page.getByRole("slider", { name: "Volume" })
    assert.equal(await slider.getAttribute("aria-orientation"), "vertical")
    assert.equal(await style(slider, "width"), "16px")
    await slider.focus()
    await slider.press("ArrowUp")
    await page.waitForFunction(
      () =>
        document
          .querySelector('[aria-orientation="vertical"][role="slider"]')
          ?.getAttribute("aria-valuenow") === "40",
    )
    const sliderRoot = page.locator(
      '[data-rd-recipe="slider"][data-rd-orientation="vertical"]',
    )
    const sliderTrack = sliderRoot.locator('[data-part="track"]')
    const [thumbBox, trackBox] = await Promise.all([
      slider.boundingBox(),
      sliderTrack.boundingBox(),
    ])
    assert.ok(
      thumbBox &&
        trackBox &&
        Math.abs(
          thumbBox.x + thumbBox.width / 2 - trackBox.x - trackBox.width / 2,
        ) < 2 &&
        trackBox.height >= 150,
      name + " vertical slider geometry",
    )
    const horizontal = page.getByRole("slider", { name: "Brightness" })
    assert.equal(
      await horizontal.getAttribute("aria-orientation"),
      "horizontal",
    )
    await horizontal.focus()
    await horizontal.press("ArrowRight")
    await page.waitForFunction(
      () =>
        document
          .querySelector('[aria-orientation="horizontal"][role="slider"]')
          ?.getAttribute("aria-valuenow") === "40",
    )
    const number = page.getByRole("spinbutton", { name: "Quantity" })
    assert.equal(
      await style(number, "minHeight"),
      "34px",
      name + " number input fits inside the 36px group border",
    )
    const numberRoot = page.locator('[data-rd-recipe="number-input"]')
    await numberRoot.locator('[data-part="increment-trigger"]').click()
    await page.waitForFunction(
      () =>
        document.querySelector('[data-scope="number-input"][data-part="input"]')
          ?.value === "3",
    )
    // NumberInput schedules focus restoration in requestAnimationFrame after
    // increment. Wait for that native behavior before moving to Combobox;
    // otherwise the pending focus can close its popup on a slower runner.
    await numberRoot.locator('[data-part="input"]:focus').waitFor()
    const comboRoot = page.locator('[data-rd-recipe="combobox"]')
    const combo = comboRoot.locator('[data-part="input"]')
    assert.equal(
      await style(combo, "minHeight"),
      "26px",
      name + " combobox size",
    )
    await combo.click()
    await combo.fill("Stud")
    const comboItem = comboRoot
      .locator('[data-part="item"]')
      .filter({ hasText: "Studio" })
    await comboItem.waitFor()
    await comboItem.click()
    await page.waitForFunction(
      () =>
        document.querySelector('[data-scope="combobox"][data-part="input"]')
          ?.value === "Studio",
    )
    await trigger.click()
    const item = page
      .locator('[data-scope="select"][data-part="item"]')
      .filter({ hasText: "Personal" })
      .first()
    await item.waitFor()
    await item.click()
    await page.waitForFunction(() =>
      document
        .querySelector('[data-scope="select"][data-part="trigger"]')
        .textContent.includes("Personal"),
    )
    const content = page
      .locator('[data-scope="select"][data-part="content"]')
      .first()
    await content.waitFor({ state: "hidden" })
    await trigger.click()
    await content.waitFor()
    await content.press("End")
    await content.press("Enter")
    await content.waitFor({ state: "hidden" })
    await page.waitForFunction(() =>
      document
        .querySelector('[data-scope="select"][data-part="trigger"]')
        .textContent.includes("Studio"),
    )
    await control.click()
    await page.waitForFunction(
      () =>
        document
          .querySelector('[data-scope="checkbox"][data-part="control"]')
          .getAttribute("data-state") === "unchecked",
    )
    await page.evaluate(
      () => (document.documentElement.dataset.rdTheme = "dark"),
    )
    await trigger.evaluate(async (node) => {
      await Promise.allSettled(node.getAnimations().map((a) => a.finished))
    })
    assert.equal(
      await style(trigger, "backgroundColor"),
      "oklch(1 0 0 / 0.045)",
      name + " root theme",
    )
    await page.evaluate(() => delete document.documentElement.dataset.rdTheme)
    await page.emulateMedia({ forcedColors: "active" })
    const checkedDot = radio.locator(
      '[data-part="item-control"][data-state="checked"]',
    )
    assert.equal(
      await checkedDot.evaluate(
        (node) => getComputedStyle(node, "::before").forcedColorAdjust,
      ),
      "none",
      name + " radio forced colors",
    )
    assert.equal(
      await style(
        sliderRoot.locator('[data-part="range"]'),
        "forcedColorAdjust",
      ),
      "none",
      name + " slider forced colors",
    )
    await page.emulateMedia({ forcedColors: "none" })
    const toggle = page.getByRole("button", { name: "Bold" })
    assert.equal(
      await style(toggle, "minHeight"),
      "36px",
      name + " toggle size",
    )
    await toggle.click()
    await page.waitForFunction(
      () =>
        document
          .querySelector('[data-rd-recipe="toggle"] [data-part="root"]')
          .getAttribute("data-state") === "on",
    )
    await toggle.evaluate(async (node) => {
      await Promise.allSettled(node.getAnimations().map((a) => a.finished))
    })
    assert.equal(
      await style(toggle, "backgroundColor"),
      isStatic ? "oklch(0 0 0)" : "rgb(124, 58, 237)",
      name + " pressed toggle",
    )
    const progress = page.locator('[data-rd-recipe="progress"]')
    assert.equal(
      await style(progress.locator('[data-part="track"]'), "height"),
      "3px",
      name + " progress size",
    )
    assert.equal(
      await progress.getByRole("progressbar").getAttribute("aria-valuenow"),
      "42",
    )
    const disclosure = page.getByRole("button", { name: "More settings" })
    assert.equal(
      await style(disclosure, "minHeight"),
      "36px",
      name + " collapsible size",
    )
    await disclosure.press("Enter")
    const nestedToggle = page.getByRole("button", { name: "Nested toggle" })
    await nestedToggle.waitFor()
    assert.equal(
      await style(nestedToggle, "minHeight"),
      "28px",
      name + " nested recipe isolation",
    )
    await disclosure.click()
    await nestedToggle.waitFor({ state: "hidden" })
    assert.deepEqual(errors, [])
    await page.screenshot({ path: join(root, name + ".png") })
    await page.close()
    console.log(
      name +
        " passed: " +
        (isStatic ? "static CSS without plugins" : "real Tailwind") +
        ", size, theme nesting, eleven component recipes and native interactions",
    )
  }
} finally {
  await browser.close()
  server.close()
}
