import assert from "node:assert/strict"
import { mkdir, writeFile, readFile } from "node:fs/promises"
import { createServer } from "node:http"
import { resolve, join, extname } from "node:path"
import { build } from "vite"
import { chromium } from "playwright"
import { destyler } from "../packages/system/dist/vite.js"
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
    source: `import {createRoot} from 'react-dom/client';import {Select,Checkbox} from '../../../packages/react/src/index';import './tailwind.css';import 'destyler.css';const options=${JSON.stringify(options)};createRoot(document.getElementById('app')).render(<><Select label="Workspace" options={options} defaultValue="studio" size="md" slotProps={{trigger:{className:'rounded-none'}}}/><Checkbox label="Enabled" defaultChecked size="md"/><section data-rd-theme="dark"><Select label="Dark" options={options} size="sm"/><section data-rd-theme="default"><Checkbox label="Nested" defaultChecked size="lg"/></section></section></>);`,
  },
  vue: {
    ext: "vue",
    plugin: async () => (await import("@vitejs/plugin-vue")).default(),
    source: `<script setup>import {Select,Checkbox} from '../../../packages/vue/src/index';const options=${JSON.stringify(options)}</script><template><Select label="Workspace" :options="options" default-value="studio" size="md" :slot-props="{trigger:{className:'rounded-none'}}"/><Checkbox label="Enabled" :default-checked="true" size="md"/><section data-rd-theme="dark"><Select label="Dark" :options="options" size="sm"/><section data-rd-theme="default"><Checkbox label="Nested" :default-checked="true" size="lg"/></section></section></template>`,
    entry: `import {createApp} from 'vue';import App from './App.vue';import 'destyler.css';import './tailwind.css';createApp(App).mount('#app');`,
  },
  solid: {
    ext: "tsx",
    plugin: async () => (await import("vite-plugin-solid")).default(),
    source: `import {render} from 'solid-js/web';import {Select,Checkbox} from '../../../packages/solid/src/index';import './tailwind.css';import 'destyler.css';const options=${JSON.stringify(options)};render(()=><><Select label="Workspace" options={options} defaultValue="studio" size="md" slotProps={{trigger:{className:'rounded-none'}}}/><Checkbox label="Enabled" defaultChecked size="md"/><section data-rd-theme="dark"><Select label="Dark" options={options} size="sm"/><section data-rd-theme="default"><Checkbox label="Nested" defaultChecked size="lg"/></section></section></>,document.getElementById('app'));`,
  },
  svelte: {
    ext: "svelte",
    plugin: async () => (await import("@sveltejs/vite-plugin-svelte")).svelte(),
    source: `<script>import {Select,Checkbox} from '../../../packages/svelte/src/index';const options=${JSON.stringify(options)}</script><Select label="Workspace" {options} defaultValue="studio" size="md" slotProps={{trigger:{className:'rounded-none'}}}/><Checkbox label="Enabled" defaultChecked size="md"/><section data-rd-theme="dark"><Select label="Dark" {options} size="sm"/><section data-rd-theme="default"><Checkbox label="Nested" defaultChecked size="lg"/></section></section>`,
    entry: `import {mount} from 'svelte';import App from './App.svelte';import 'destyler.css';import './tailwind.css';mount(App,{target:document.getElementById('app')});`,
  },
}
frameworks.static = {
  ...frameworks.react,
  source: frameworks.react.source.replace(
    "import './tailwind.css';import 'destyler.css';",
    "import '../../../packages/presets/shadcn/dist/styles.css';",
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
      isStatic ? "36px" : "46px",
      name + " size",
    )
    assert.equal(
      await style(trigger, "borderRadius"),
      isStatic ? "6px" : "0px",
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
      isStatic ? "rgb(24, 24, 27)" : "rgb(124, 58, 237)",
      name + " semantic override",
    )
    const night = page.locator(
      '[data-rd-theme="dark"] [data-scope="select"][data-part="trigger"]',
    )
    assert.equal(
      await style(night, "backgroundColor"),
      "rgb(24, 24, 27)",
      name + " night",
    )
    assert.equal(
      await style(page.locator('[data-rd-theme="dark"]'), "backgroundColor"),
      "rgb(24, 24, 27)",
      name + " readable theme container",
    )
    assert.equal(await style(night, "minHeight"), "32px", name + " night size")
    const nested = page.locator(
      '[data-rd-theme="default"] [data-scope="checkbox"][data-part="control"]',
    )
    assert.equal(
      await style(nested, "backgroundColor"),
      isStatic ? "rgb(24, 24, 27)" : "rgb(124, 58, 237)",
      name + " nested default",
    )
    assert.equal(await style(nested, "width"), "20px", name + " nested size")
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
    assert.equal(
      await style(trigger, "backgroundColor"),
      "rgb(24, 24, 27)",
      name + " root theme",
    )
    await page.evaluate(() => delete document.documentElement.dataset.rdTheme)
    assert.deepEqual(errors, [])
    await page.screenshot({ path: join(root, name + ".png") })
    await page.close()
    console.log(
      name +
        " passed: " +
        (isStatic ? "static CSS without plugins" : "real Tailwind") +
        ", size, theme nesting, Select and Checkbox interaction",
    )
  }
} finally {
  await browser.close()
  server.close()
}
