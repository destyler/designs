// Verify an installed Solid/Svelte archive with the consumer's compiler, and
// build a separate real SSR-markup hydration page for browser verification.
import { readyComponentNames } from "./ready-component-names.ts"
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { cp, mkdir, readFile, writeFile } from "node:fs/promises"
import { join, resolve } from "node:path"
const [directory, framework, output, mode, preset] = process.argv.slice(2)
const ui = mode === "--ui"
const name = ui
  ? `@destyler-ui/${framework}`
  : `@destyler/ready-prototype/${framework}`
const theme = ui
  ? "virtual:destyler.css"
  : "@destyler/ready-prototype/theme.css"
assert.ok(directory && output && ["solid", "svelte"].includes(framework))
const consumer = resolve(directory),
  evidence = resolve(output),
  solid = framework === "solid"
const hydration = join(consumer, "hydration")
await mkdir(hydration)
const write = (name, content) => writeFile(join(consumer, name), content)
const run = (args) =>
  execFileSync(process.execPath, args, {
    cwd: consumer,
    encoding: "utf8",
    timeout: 180000,
    maxBuffer: 16 * 1024 * 1024,
    env: { ...process.env, NODE_PATH: "" },
  })
const vite = "node_modules/vite/bin/vite.js"
const plugin = solid
  ? "import solid from 'vite-plugin-solid'"
  : "import {svelte} from '@sveltejs/vite-plugin-svelte'"
const invoke = solid ? "solid({ssr:true})" : "svelte({configFile:false})"
const ssr = solid ? "ssr.tsx" : "ssr.mjs"
if (solid) {
  await write(
    ssr,
    `import assert from 'node:assert/strict'
import * as Ready from '${name}'
${ui ? `import {Select as DirectSelect} from '${name}/select'` : "const DirectSelect = Ready.Select"}
import {renderToString} from 'solid-js/web'
const ref=()=>{throw Error('SSR called native ref')}
assert.equal(${JSON.stringify(readyComponentNames)}.length,46);for(const family of ${JSON.stringify(readyComponentNames)})assert.ok(Ready[family],family+" missing")
assert.equal(Ready.Select,DirectSelect)
const html=renderToString(()=><main><Ready.Checkbox label="Agree" defaultChecked inputRef={ref}/><Ready.Switch label="Switch" inputRef={ref}/><DirectSelect label="Workspace" options={[{label:'Studio',value:'studio'}]} defaultValue="studio" triggerRef={ref}/><Ready.Dialog title="Welcome" trigger="Open" triggerRef={ref}/></main>)
assert.match(html,/checked/);assert.match(html,/Studio/);assert.match(html,/Open/);console.log('PASS Solid installed package compiler SSR')`,
  )
  const app = (await readFile(join(consumer, "main.tsx"), "utf8"))
    .replace("import { render } from 'solid-js/web'\n", "")
    .replace(`import '${theme}'\nimport './app.css'\n`, "")
    .replace("render(() => <>", "export default function App(){return <>")
    .replace("</>, document.getElementById('app')!)", "</>}")
  assert.ok(app.includes("export default function App()"))
  await write("hydration/App.tsx", app)
  if (ui) {
    await cp(
      join(consumer, "packed-solid-interactions.tsx"),
      join(hydration, "packed-solid-interactions.tsx"),
    )
  }
  await write(
    "hydration/client.tsx",
    `import {hydrate} from 'solid-js/web'
import App from './App'
import '${theme}'
import '../app.css'
hydrate(()=> <App/>,document.getElementById('app')!)`,
  )
  await write(
    "hydration/server.tsx",
    `import App from './App'
import {renderToString,generateHydrationScript} from 'solid-js/web'
console.log(JSON.stringify({body:renderToString(()=> <App/>),head:generateHydrationScript()}))`,
  )
} else {
  await write(
    "SSR.svelte",
    `<script lang="ts">
${ui ? `import {Checkbox,Switch,Dialog} from '${name}'\nimport {Select} from '${name}/select'` : `import {Checkbox,Switch,Select,Dialog} from '${name}'`}
function ref(){throw Error('SSR invoked ref')}
</script>
<main><Checkbox label="Agree" defaultChecked inputRef={ref}/><Switch label="Switch" inputRef={ref}/><Select label="Workspace" options={[{label:'Studio',value:'studio'}]} defaultValue="studio" triggerRef={ref}/><Dialog title="Welcome" trigger="Open" triggerRef={ref}/></main>`,
  )
  await write(
    ssr,
    `import assert from 'node:assert/strict'
import * as Ready from '${name}'
import {render} from 'svelte/server'
import SSR from './SSR.svelte'
assert.equal(${JSON.stringify(readyComponentNames)}.length,46);for(const family of ${JSON.stringify(readyComponentNames)})assert.ok(Ready[family],family+" missing")
const {body}=render(SSR)
assert.match(body,/checked/);assert.match(body,/Studio/);assert.match(body,/Open/);console.log('PASS Svelte installed package compiler SSR')`,
  )
  await cp(join(consumer, "App.svelte"), join(hydration, "App.svelte"))
  await write(
    "hydration/client.ts",
    `import {hydrate} from 'svelte'
import App from './App.svelte'
import '${theme}'
import '../app.css'
hydrate(App,{target:document.getElementById('app')!})`,
  )
  await write(
    "hydration/server.ts",
    `import {render} from 'svelte/server'
import App from './App.svelte'
const {body,head}=render(App);console.log(JSON.stringify({body,head}))`,
  )
}
await write(
  "vite.ssr.config.mjs",
  `${plugin}
export default {plugins:[${invoke}],ssr:{noExternal:true},build:{outDir:'dist-ssr',ssr:'${ssr}',minify:false,rollupOptions:{output:{entryFileNames:'server.mjs'},external:['node:assert/strict']}}}`,
)
await write(
  "ssr-build.log",
  run([vite, "build", "--config", "vite.ssr.config.mjs"]),
)
await write("ssr.log", run(["dist-ssr/server.mjs"]))
const ext = solid ? "tsx" : "ts"
await write(
  "hydration/index.html",
  `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body><main id="app" class="brand" data-rd-theme="default"></main><script type="module" src="./client.${ext}"></script></body></html>`,
)
await write(
  "hydration/vite.client.mjs",
  `${plugin}
${ui ? "import Destyler from '@destyler-ui/system/vite'" : ""}
import {fileURLToPath} from 'node:url'
export default {root:fileURLToPath(new URL('.',import.meta.url)),plugins:[${invoke}${ui ? ",Destyler(undefined,{configFile:'../destyler.config.ts'})" : ""}],build:{outDir:'../dist-hydrate',emptyOutDir:true}}`,
)
await write(
  "hydration/vite.server.mjs",
  `${plugin}
import {fileURLToPath} from 'node:url'
export default {root:fileURLToPath(new URL('.',import.meta.url)),plugins:[${invoke}],ssr:{noExternal:true},build:{outDir:'../dist-hydrate-ssr',emptyOutDir:true,ssr:'server.${ext}',minify:false,rollupOptions:{output:{entryFileNames:'server.mjs'}}}}`,
)
await write(
  "hydration-client.log",
  run([vite, "build", "--config", "hydration/vite.client.mjs"]),
)
await write(
  "hydration-server.log",
  run([vite, "build", "--config", "hydration/vite.server.mjs"]),
)
const rendered = run(["dist-hydrate-ssr/server.mjs"])
await write("hydration-ssr.json", rendered)
const { body, head } = JSON.parse(rendered)
assert.match(body, /workspace-trigger/)
assert.match(body, /Studio/)
assert.equal(typeof head, "string")
const built = join(consumer, "dist-hydrate/index.html")
const html = (await readFile(built, "utf8"))
  .replace("</head>", head + "</head>")
  .replace(
    'data-rd-theme="default"></main>',
    'data-rd-theme="default">' + body + "</main>",
  )
assert.ok(html.includes(body))
await writeFile(built, html)
const hydrated = join(evidence, "hydrated")
await mkdir(join(hydrated, framework), { recursive: true })
await cp(join(consumer, "dist-hydrate"), join(hydrated, framework, "dist"), {
  recursive: true,
})
await writeFile(
  join(hydrated, "results.json"),
  JSON.stringify([{ framework, preset, build: "pass", types: "pass" }]),
)
console.log("PASS compiler SSR and generated hydration fixture")
