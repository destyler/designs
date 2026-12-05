import assert from "node:assert/strict"
import { mkdir, readFile, writeFile, readdir } from "node:fs/promises"
import { resolve, join } from "node:path"
import { createServer } from "node:http"
import webpack from "webpack"
import { rspack } from "@rspack/core"
import { chromium } from "playwright"
import { build as compileTypescript } from "esbuild"
import { createServer as createViteServer } from "vite"
import vitePlugin from "../packages/system/dist/vite.js"
import webpackPlugin from "../packages/system/dist/webpack.js"
import rspackPlugin from "../packages/system/dist/rspack.js"
import { resolveIntegrationConfig } from "../packages/system/dist/integration.js"
import { createSystem } from "../packages/system/dist/index.js"
const root = resolve("artifacts/system-integrations")
await mkdir(root, { recursive: true })
const fixtureConfig =
  "import { defineConfig } from '../../../packages/system/dist/index.js';import { presetShadcn } from '../../../packages/presets/shadcn/dist/index.js';import UnoCSS from '../../../packages/plugins/unocss/dist/index.js';export default defineConfig({presets:[presetShadcn()],plugins:[UnoCSS()],components:{select:{trigger:'local-trigger'}},theme:{tokens:{sizes:{control:{md:'49px'}}},semanticTokens:{colors:{primary:'#7c3aed'}}}})"
const unoConfig =
  "import { defineConfig } from 'unocss';export default defineConfig({rules:[['brand-tracking',{'letter-spacing':'2px'}]],shortcuts:{'local-trigger':'brand-tracking'}})"
for (const [name, bundler, plugin] of [
  ["webpack", webpack, webpackPlugin],
  ["rspack", rspack, rspackPlugin],
]) {
  const dir = join(root, name)
  await mkdir(dir, { recursive: true })
  await writeFile(join(dir, "destyler.config.ts"), fixtureConfig)
  await writeFile(join(dir, "uno.config.ts"), unoConfig)
  // Compile only the Ready source TS/JSX to JS; each actual bundler resolves
  // React and Kit dependencies and processes the stylesheet through its CSS pipeline.
  await compileTypescript({
    stdin: {
      contents:
        "export { Select, Checkbox } from '../../../packages/react/src/index.tsx'",
      resolveDir: dir,
      loader: "ts",
    },
    bundle: true,
    packages: "external",
    format: "esm",
    jsx: "automatic",
    outfile: join(dir, "ui.mjs"),
  })
  await writeFile(
    join(dir, "entry.js"),
    `import 'virtual:destyler.css';import React from 'react';import {createRoot} from 'react-dom/client';import {Select,Checkbox} from './ui.mjs';const h=React.createElement;createRoot(document.getElementById('app')).render(h(React.Fragment,null,h(Select,{label:'Workspace',options:[{value:'personal',label:'Personal'},{value:'studio',label:'Studio'}],defaultValue:'studio'}),h(Checkbox,{label:'Enabled',defaultChecked:true})))`,
  )
  const config = resolveIntegrationConfig(dir)
  assert.equal(config.sources[0], join(dir, "destyler.config.ts"))
  assert.match(
    await createSystem(config.config).generateCSSAsync(
      {},
      { root: dir, addWatchFile: () => {} },
    ),
    /--rd-system-sizes--control--md:49px/,
  )
  const compiler = bundler({
    context: dir,
    mode: "production",
    entry: "./entry.js",
    output: {
      path: join(dir, "dist"),
      filename: "bundle.js",
      cssFilename: "styles.css",
      clean: true,
    },
    experiments: { css: true },
    module: { rules: [{ test: /\.css$/, type: "css/auto" }] },
    optimization: { minimize: false },
    plugins: [plugin()],
  })
  const stats = await new Promise((resolve, reject) =>
    compiler.run((error, stats) => (error ? reject(error) : resolve(stats))),
  )
  await new Promise((resolve, reject) =>
    compiler.close((error) => (error ? reject(error) : resolve())),
  )
  assert.equal(
    stats.hasErrors(),
    false,
    stats.toString({ errors: true, errorDetails: true }),
  )
  assert.match(
    await readFile(join(dir, ".destyler/types.d.ts"), "utf8"),
    /"sizes.control.md"/,
  )
  const files = await readdir(join(dir, "dist"))
  assert.ok(files.includes("styles.css"), name + " emits native CSS file")
  const css = await readFile(join(dir, "dist", "styles.css"), "utf8")
  assert.match(css, /--rd-system-sizes--control--md:\s*49px/)
  assert.match(css, /letter-spacing:\s*2px/)
  await writeFile(
    join(dir, "dist", "index.html"),
    '<html><head><link rel="stylesheet" href="./styles.css"></head><style>#app{display:grid;gap:16px;max-width:360px}</style><body><div id="app"></div><script src="./bundle.js"></script></body></html>',
  )
  console.log(
    name + " production build with discovered TypeScript config passed",
  )
  const watchCompiler = bundler({
    context: dir,
    mode: "development",
    entry: "./entry.js",
    output: {
      path: join(dir, "watch"),
      filename: "bundle.js",
      cssFilename: "styles.css",
      clean: true,
    },
    experiments: { css: true },
    module: { rules: [{ test: /\.css$/, type: "css/auto" }] },
    optimization: { minimize: false },
    plugins: [plugin()],
  })
  let watcher
  try {
    await new Promise((resolve, reject) => {
      let first = true
      let nativeChanged = false
      let entryChanged = false
      const timer = setTimeout(
        () => reject(new Error(name + " configuration watch timed out")),
        20000,
      )
      watcher = watchCompiler.watch(
        { aggregateTimeout: 100 },
        async (error, stats) => {
          try {
            if (error) throw error
            if (stats.hasErrors())
              throw new Error(
                stats.toString({ errors: true, errorDetails: true }),
              )
            const css = await readFile(join(dir, "watch", "styles.css"), "utf8")
            if (first) {
              first = false
              assert.match(css, /--rd-system-sizes--control--md:\s*49px/)
              await writeFile(
                join(dir, "destyler.config.ts"),
                fixtureConfig
                  .replace("49px", "53px")
                  .replace("md:'53px'", "md:'53px',custom:'54px'"),
              )
            } else if (/--rd-system-sizes--control--md:\s*53px/.test(css)) {
              assert.match(
                await readFile(join(dir, ".destyler/types.d.ts"), "utf8"),
                /"sizes.control.custom"/,
              )
              if (!nativeChanged) {
                nativeChanged = true
                await writeFile(
                  join(dir, "uno.config.ts"),
                  unoConfig.replace("2px", "3px"),
                )
              } else if (/letter-spacing:\s*3px/.test(css)) {
                if (!entryChanged) {
                  entryChanged = true
                  // Reuse the generated stylesheet unchanged in the next compilation.
                  const entry = join(dir, "entry.js")
                  await writeFile(
                    entry,
                    (await readFile(entry, "utf8")) +
                      "\nconsole.log('watch-entry-updated')\n",
                  )
                } else {
                  const bundle = await readFile(
                    join(dir, "watch", "bundle.js"),
                    "utf8",
                  )
                  if (bundle.includes("watch-entry-updated")) {
                    assert.match(css, /data:image\/svg\+xml/)
                    clearTimeout(timer)
                    resolve()
                  }
                }
              }
            }
          } catch (e) {
            clearTimeout(timer)
            reject(e)
          }
        },
      )
    })
    console.log(name + " watch rebuild after config change passed")
  } finally {
    if (watcher)
      await new Promise((resolve, reject) =>
        watcher.close((error) => (error ? reject(error) : resolve())),
      )
    await new Promise((resolve, reject) =>
      watchCompiler.close((error) => (error ? reject(error) : resolve())),
    )
  }
}
const server = createServer(async (req, res) => {
  try {
    const match = req.url.match(
      /^\/(webpack|rspack)\/(index\.html|bundle\.js|styles\.css)$/,
    )
    if (!match) throw new Error("not found")
    res.setHeader(
      "Content-Type",
      match[2].endsWith(".css")
        ? "text/css"
        : match[2].endsWith(".js")
          ? "text/javascript"
          : "text/html",
    )
    res.end(await readFile(join(root, match[1], "dist", match[2])))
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
  for (const name of ["webpack", "rspack"]) {
    const page = await browser.newPage()
    await page.goto(
      "http://127.0.0.1:" + server.address().port + "/" + name + "/index.html",
    )
    const trigger = page.locator('[data-part="trigger"]')
    await trigger.waitFor()
    assert.match(await trigger.textContent(), /Studio/)
    assert.equal(
      await trigger.evaluate((e) => getComputedStyle(e).minHeight),
      "49px",
      name,
    )
    assert.equal(
      await trigger.evaluate((e) => getComputedStyle(e).letterSpacing),
      "2px",
      name,
    )
    const control = page.locator('[data-scope="checkbox"][data-part="control"]')
    assert.equal(
      await control.evaluate((e) => getComputedStyle(e).backgroundColor),
      "rgb(124, 58, 237)",
      name,
    )
    assert.equal(
      await page.locator('[data-part="content"]').isVisible(),
      false,
      name,
    )
    await trigger.click()
    await page.getByRole("option", { name: "Personal" }).click()
    await page.waitForFunction(() =>
      document
        .querySelector('[data-scope="select"][data-part="trigger"]')
        .textContent.includes("Personal"),
    )
    await page
      .locator('[data-scope="select"][data-part="content"]')
      .waitFor({ state: "hidden" })
    await control.click()
    await page.waitForFunction(
      () =>
        document
          .querySelector('[data-scope="checkbox"][data-part="control"]')
          .getAttribute("data-state") === "unchecked",
    )
    await page.close()
    console.log(
      name +
        " real React/Kit browser computed CSS, selection and checkbox interaction passed",
    )
  }
  const devDir = join(root, "vite")
  await mkdir(devDir, { recursive: true })
  await writeFile(join(devDir, "destyler.config.ts"), fixtureConfig)
  await writeFile(join(devDir, "uno.config.ts"), unoConfig)
  await writeFile(join(devDir, "entry.js"), "import 'virtual:destyler.css'")
  await writeFile(
    join(devDir, "index.html"),
    '<html><body><div class="rd-component" data-rd-recipe="select" data-rd-size="md"><button data-scope="select" data-part="trigger">Select</button></div><script type="module" src="./entry.js"></script></body></html>',
  )
  const dev = await createViteServer({
    root: devDir,
    configFile: false,
    plugins: [vitePlugin()],
    server: { host: "127.0.0.1", port: 0 },
    logLevel: "warn",
  })
  try {
    await dev.listen()
    const page = await browser.newPage()
    await page.goto(dev.resolvedUrls.local[0])
    await page.waitForFunction(
      () =>
        getComputedStyle(document.querySelector('[data-part="trigger"]'))
          .minHeight === "49px",
    )
    await writeFile(
      join(devDir, "destyler.config.ts"),
      fixtureConfig
        .replace("49px", "53px")
        .replace("md:'53px'", "md:'53px',custom:'54px'"),
    )
    await page.waitForFunction(
      () =>
        getComputedStyle(document.querySelector('[data-part="trigger"]'))
          .minHeight === "53px",
      {},
      { timeout: 15000 },
    )
    assert.match(
      await readFile(join(devDir, ".destyler/types.d.ts"), "utf8"),
      /"sizes.control.custom"/,
    )
    await writeFile(
      join(devDir, "uno.config.ts"),
      unoConfig.replace("2px", "3px"),
    )
    await page.waitForFunction(
      () =>
        getComputedStyle(document.querySelector('[data-part="trigger"]'))
          .letterSpacing === "3px",
      {},
      { timeout: 15000 },
    )
    await page.close()
    console.log("Vite dev CSS HMR after TypeScript config change passed")
  } finally {
    await dev.close()
  }
} finally {
  await browser.close()
  server.close()
}
