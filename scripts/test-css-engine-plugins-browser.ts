import assert from "node:assert/strict"
import { mkdir, writeFile, readFile } from "node:fs/promises"
import { createServer } from "node:http"
import { resolve, join, extname } from "node:path"
import { build } from "vite"
import { chromium } from "playwright"
import react from "@vitejs/plugin-react"
import unocss from "unocss/vite"
import tailwind from "@tailwindcss/vite"
import { destyler } from "../packages/system/dist/vite.js"

const root = resolve("artifacts/css-engine-plugins")
await mkdir(root, { recursive: true })
const config = `import { defineConfig } from '../../../packages/system/dist/index.js'
import { presetShadcn } from '../../../packages/presets/shadcn/dist/index.js'
export default defineConfig({
  presets: [presetShadcn()],
  theme: {
    tokens: { radii: { brand: '19px' }, sizes: { control: { md: '44px' } } },
    semanticTokens: { colors: { primary: '#123456' } },
    modes: { dark: { colors: { primary: '#654321' } } },
    slotRecipes: { select: { base: { trigger: { rounded: 'sm' } } } },
  },
})`
for (const engine of ["unocss", "unocssMini", "unocssWind4", "tailwind"]) {
  const dir = join(root, engine)
  const isUno = engine.startsWith("unocss")
  const utilityPreset =
    engine === "unocssWind4"
      ? "presetWind4"
      : engine === "unocssMini"
        ? "presetMini"
        : "presetWind3"
  await mkdir(dir, { recursive: true })
  const engineImport = isUno
    ? "import UnoCSS from '../../../packages/plugins/unocss/dist/index.js'"
    : "import Tailwind from '../../../packages/plugins/tailwind/dist/index.js'"
  const styles = isUno ? "UnoCSS()" : 'Tailwind("./tailwind.css")'
  const trigger = isUno
    ? "workspace-trigger"
    : "bg-primary rounded-brand native-padding"
  await writeFile(
    join(dir, "destyler.config.ts"),
    engineImport +
      "\n" +
      config.replace(
        "presets: [presetShadcn()],",
        `presets: [presetShadcn()],
    plugins: [${styles}],
    components: { select: { trigger: ["${trigger}", "hover:bg-customaccent md:w-64", "dark:opacity-70"], content: "${isUno ? "!flex" : "flex!"}", variants: { size: { sm: { trigger: ["rounded-none"] } } } } },`,
      ),
  )
  await writeFile(
    join(dir, "uno.config.ts"),
    `import { defineConfig, ${utilityPreset} } from 'unocss'
import { presetDestyler } from '../../../packages/plugins/unocss/dist/index.js'
import config from './destyler.config'
export default defineConfig({
  presets: [${utilityPreset}(), presetDestyler(config)],
  ${engine === "unocssWind4" ? 'outputToCssLayers: { cssLayerName: (layer) => ["default", "shortcuts"].includes(layer) ? "utilities" : layer },' : ""}
  rules: [['native-padding', { 'padding-inline': '23px' }]],
  shortcuts: { 'workspace-trigger': 'bg-primary rounded-brand native-padding' },
  theme: { colors: { customaccent: '#ac1300' } },
})`,
  )
  await writeFile(
    join(dir, "tailwind.config.ts"),
    `import { pluginDestyler } from '../../../packages/plugins/tailwind/dist/index.js'
import config from './destyler.config'
export default { plugins: [pluginDestyler(config)], theme: { extend: { colors: { customaccent: '#ac1300' } } } }`,
  )
  await writeFile(
    join(dir, "tailwind.css"),
    '@import "tailwindcss";\n@config "./tailwind.config.ts";\n@utility native-padding { padding-inline: 23px; }\n@custom-variant dark (&:where(.dark, .dark *));\n',
  )
  await writeFile(
    join(dir, "App.tsx"),
    `import {createRoot} from 'react-dom/client'
import {Select} from '../../../packages/react/src/index'
${isUno ? "import 'virtual:destyler.css'\nimport 'virtual:uno.css'" : "import './tailwind.css'\nimport 'virtual:destyler.css'"}
const options = [{label:'Personal',value:'personal'},{label:'Studio',value:'studio'}]
function Demo({id}:{id:string}) {return <div id={id}><Select label={id} options={options} defaultValue="studio" /></div>}
createRoot(document.querySelector('#app')!).render(<>
  <Demo id="light"/>
  <section className="dark" data-rd-theme="dark"><Demo id="dark"/><section data-rd-theme="default"><Demo id="nested"/></section></section>
  <div id="preset"><Select label="Preset" options={options} size="sm"/></div>
  <div id="instance"><Select label="Instance" options={options} slotProps={{trigger:{className:"rounded-none"}}}/></div>
  <div id="local" className="bg-customaccent">Local theme</div>
</>)`,
  )
  await writeFile(
    join(dir, "index.html"),
    '<!doctype html><html><body><div id="app"></div><script type="module" src="./App.tsx"></script></body></html>',
  )
  await build({
    root: dir,
    configFile: false,
    base: "./",
    plugins: [
      react(),
      destyler(),
      isUno ? unocss({ configFile: join(dir, "uno.config.ts") }) : tailwind(),
    ],
    build: { outDir: "dist", emptyOutDir: true },
    logLevel: "warn",
  })
}
const server = createServer(async (req, res) => {
  try {
    const path = join(
      root,
      req.url!.replace(/^\/(\w+)\//, "$1/dist/").replace(/\/$/, "/index.html"),
    )
    res.setHeader(
      "Content-Type",
      { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" }[
        extname(path)
      ] ?? "application/octet-stream",
    )
    res.end(await readFile(path))
  } catch {
    res.statusCode = 404
    res.end()
  }
})
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r))
const address = server.address()
assert.ok(address && typeof address === "object")
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
try {
  for (const engine of ["unocss", "unocssMini", "unocssWind4", "tailwind"]) {
    const page = await browser.newPage()
    await page.goto("http://127.0.0.1:" + address.port + "/" + engine + "/")
    for (const [id, color] of [
      ["light", "rgb(18, 52, 86)"],
      ["dark", "rgb(101, 67, 33)"],
      ["nested", "rgb(18, 52, 86)"],
    ]) {
      const trigger = page.locator("#" + id + ' [data-part="trigger"]')
      await trigger.waitFor()
      const computed = await trigger.evaluate((element) => {
        const css = getComputedStyle(element)
        return {
          bg: (() => {
            const context = document.createElement("canvas").getContext("2d")!
            context.fillStyle = css.backgroundColor
            context.fillRect(0, 0, 1, 1)
            return (
              "rgb(" +
              Array.from(context.getImageData(0, 0, 1, 1).data)
                .slice(0, 3)
                .join(", ") +
              ")"
            )
          })(),
          radius: css.borderTopLeftRadius,
          padding: css.paddingInlineStart,
          height: css.minHeight,
        }
      })
      assert.deepEqual(
        computed,
        { bg: color, radius: "19px", padding: "23px", height: "44px" },
        engine + " " + id,
      )
    }
    assert.equal(
      await page
        .locator('#preset [data-part="trigger"]')
        .evaluate((e) => getComputedStyle(e).borderRadius),
      "0px",
    )
    assert.equal(
      await page.locator("#local").evaluate((e) => {
        const context = document.createElement("canvas").getContext("2d")!
        context.fillStyle = getComputedStyle(e).backgroundColor
        context.fillRect(0, 0, 1, 1)
        return (
          "rgb(" +
          Array.from(context.getImageData(0, 0, 1, 1).data)
            .slice(0, 3)
            .join(", ") +
          ")"
        )
      }),
      "rgb(172, 19, 0)",
    )
    assert.equal(
      await page
        .locator('#dark [data-part="trigger"]')
        .evaluate((e) => getComputedStyle(e).opacity),
      "0.7",
      engine + " native dark variant",
    )
    assert.equal(
      await page
        .locator('#light [data-part="trigger"]')
        .evaluate((e) => getComputedStyle(e).opacity),
      "1",
    )
    assert.equal(
      await page
        .locator('#instance [data-part="trigger"]')
        .evaluate((e) => getComputedStyle(e).borderRadius),
      "0px",
      engine + " normal utility override",
    )
    const trigger = page.locator('#light [data-part="trigger"]')
    await trigger.hover()
    // Nova transitions background colors. Wait for the actual native hover
    // utility to reach its final color rather than sampling mid-transition.
    await page.waitForFunction(
      () => {
        const element = document.querySelector('#light [data-part="trigger"]')
        if (!element || !element.matches(":hover")) return false
        const canvas = document.createElement("canvas").getContext("2d")!
        canvas.fillStyle = getComputedStyle(element).backgroundColor
        canvas.fillRect(0, 0, 1, 1)
        return (
          Array.from(canvas.getImageData(0, 0, 1, 1).data)
            .slice(0, 3)
            .join(",") === "172,19,0"
        )
      },
      undefined,
      { timeout: 3000 },
    )
    assert.equal(
      await trigger.evaluate((e) => {
        const canvas = document.createElement("canvas").getContext("2d")!
        canvas.fillStyle = getComputedStyle(e).backgroundColor
        canvas.fillRect(0, 0, 1, 1)
        return Array.from(canvas.getImageData(0, 0, 1, 1).data)
          .slice(0, 3)
          .join(",")
      }),
      "172,19,0",
      engine + " native hover variant",
    )
    assert.equal(
      await trigger.evaluate((e) => getComputedStyle(e).width),
      "256px",
    )
    await page.setViewportSize({ width: 500, height: 700 })
    assert.notEqual(
      await trigger.evaluate((e) => getComputedStyle(e).width),
      "256px",
    )
    await page
      .locator('#light [data-part="content"]')
      .waitFor({ state: "hidden" })
    await trigger.click()
    await page.getByRole("option", { name: "Personal" }).click()
    assert.match(
      (await page.locator('#light [data-part="trigger"]').textContent()) ?? "",
      /Personal/,
    )
    await page
      .locator('#light [data-part="content"]')
      .waitFor({ state: "hidden" })
    await page.close()
    console.log(
      engine +
        ": native Vite configuration, real Select component override, scoped dark mode, user theme and interaction passed",
    )
  }
} finally {
  await browser.close()
  server.close()
}
