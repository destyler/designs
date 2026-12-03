import assert from "node:assert/strict"
import test from "node:test"
import { mkdtemp, writeFile, rm } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { execFileSync } from "node:child_process"

const root = fileURLToPath(new URL("../", import.meta.url))
if (process.argv[2] === "--server") {
  assert.equal(typeof globalThis.document, "undefined")
  const warnings = []
  console.warn = (...args) => warnings.push(args.join(" "))
  console.error = (...args) => warnings.push(args.join(" "))
  const { render } = await import(pathToFileURL(process.argv[3]))
  const html = await render()
  assert.deepEqual(warnings, [])
  const { Window } = await import("happy-dom")
  const win = new Window()
  win.document.body.innerHTML = html
  const document = win.document
  for (const family of [
    "number",
    "combo",
    "otp",
    "toggle",
    "toggles",
    "tabs",
    "breadcrumbs",
    "calendar",
    "collapse",
    "splitter",
    "tree",
    "floating",
    "popover",
    "toast",
    "tooltip",
    "tour",
    "clipboard",
    "timer",
  ]) {
    const wrapper = document.querySelector("#wrapper-" + family)
    assert.ok(
      wrapper?.classList.contains(
        family === "splitter" ? "rd-splitter" : "rd-component",
      ),
    )
    assert.ok(wrapper.classList.contains("consumer-" + family))
    assert.equal(wrapper.getAttribute("data-family"), family)
    assert.equal(wrapper.querySelector("[data-family]"), null)
  }
  for (const family of [
    "number",
    "combo",
    "otp",
    "radio",
    "slider",
    "field",
    "label",
    "fieldset",
    "upload",
    "toggle",
    "toggles",
    "dynamic",
    "tabs",
    "pagination",
    "collapsible",
    "progress",
    "breadcrumbs",
    "avatar",
    "separator",
    "aspect",
    "calendar",
    "carousel",
    "collapse",
    "navigation",
    "scroll",
    "splitter",
    "steps",
    "tree",
    "floating",
    "hover",
    "menu",
    "popover",
    "toast",
    "tooltip",
    "tour",
    "clipboard",
    "color",
    "edit",
    "qr",
    "signature",
    "timer",
  ])
    assert.ok(document.querySelector(".slot-" + family), family)
  assert.ok(
    document.querySelector(".slot-radio").classList.contains("rd-radio-group"),
  )
  assert.ok(
    document.querySelector(".slot-slider").classList.contains("rd-slider"),
  )
  assert.equal(
    document.querySelector(".slot-radio").getAttribute("data-rd-size"),
    "lg",
  )
  assert.equal(
    document.querySelector(".slot-radio").getAttribute("data-rd-orientation"),
    "horizontal",
  )
  assert.equal(
    document.querySelector(".slot-slider").getAttribute("data-rd-size"),
    "sm",
  )
  assert.equal(
    document.querySelector(".slot-slider").getAttribute("data-rd-orientation"),
    "vertical",
  )
  assert.equal(
    document
      .querySelector(".slot-slider [role=slider]")
      .getAttribute("aria-orientation"),
    "vertical",
  )
  assert.equal(
    document.querySelector("#wrapper-number").getAttribute("data-rd-size"),
    "lg",
  )
  assert.equal(
    document.querySelector("#wrapper-combo").getAttribute("data-rd-size"),
    "sm",
  )
  await win.happyDOM.close()
  console.log("PASS expanded SSR contract")
} else
  for (const framework of ["react", "vue", "solid", "svelte"])
    test(
      "Ready " + framework + ": expanded form API SSR",
      { timeout: 120000 },
      async () => {
        const folder = await mkdtemp(
          join(root, "node_modules/.ready-expanded-ssr-"),
        )
        try {
          const extension = { vue: "vue", svelte: "svelte" }[framework] || "tsx"
          const imp = `import {Checkbox,Switch,Select,Dialog,NumberInput,Combobox,OTPInput,RadioGroup,Slider,Field,Label,Fieldset,FileUpload,Toggle,ToggleGroup,Dynamic,Tabs,Pagination,Collapsible,Progress,Breadcrumbs,Avatar,Separator,AspectRatio,Calendar,Carousel,Collapse,NavigationMenu,ScrollArea,Splitter,Steps,Tree,FloatingPanel,HoverCard,Menu,Popover,Toast,Tooltip,Tour,createToastController,Clipboard,ColorPicker,Edit,QRCode,Signature,Timer} from '${root}artifacts/ready-source/${framework}'`
          const setup =
            "const options=[{label:'A',value:'a'}],digits=['1','2','3'],tabs=[{label:'One',value:'one'}],trail=[{label:'Home',href:'#home'},{label:'Current'}],slides=[{id:'a',label:'A'}],panels=[{value:'a',label:'A'}],links=[{id:'a',label:'A',href:'#a'}],nodes=[{value:'a',label:'A'}];const tourSteps=[{id:'one',title:'One',description:'First'}];const controller=createToastController();function props(f){return {id:'wrapper-'+f,className:'consumer-'+f,data:{family:f}}}function slots(f,key){return {[key]:{className:'slot-'+f}}}function unexpectedRef(){throw Error('SSR invoked a DOM ref')}"
          let markup = `<main><Checkbox label="Check" inputRef={unexpectedRef} /><Switch label="Switch" inputRef={unexpectedRef} /><Select label="Select" options={options} triggerRef={unexpectedRef} /><Dialog title="Dialog" trigger="Open" triggerRef={unexpectedRef} /><NumberInput label="Number" size="lg" defaultValue="2" rootProps={props('number')} rootRef={unexpectedRef} slotProps={slots('number','input')} /><Combobox label="Combo" size="sm" options={options} defaultValue="a" rootProps={props('combo')} rootRef={unexpectedRef} slotProps={slots('combo','input')} /><OTPInput label="OTP" length={3} defaultValue={digits} rootProps={props('otp')} rootRef={unexpectedRef} slotProps={slots('otp','input')} /><RadioGroup label="Radio" items={options} orientation="horizontal" size="lg" defaultValue="a" slotProps={slots('radio','root')} /><Slider label="Slider" orientation="vertical" size="sm" defaultValue={20} slotProps={slots('slider','root')} /><Fieldset legend="Group" slotProps={slots('fieldset','root')}><Field label="Name" slotProps={slots('field','input')} /><Label htmlFor="external" slotProps={slots('label','root')}>Name</Label><input id="external" /></Fieldset><FileUpload label="Files" slotProps={slots('upload','trigger')} /><Toggle label="Toggle" rootProps={props('toggle')} rootRef={unexpectedRef} slotProps={slots('toggle','root')} /><ToggleGroup label="Group" items={options} rootProps={props('toggles')} rootRef={unexpectedRef} slotProps={slots('toggles','item')} /><Dynamic label="Tags" slotProps={slots('dynamic','input')} /><Tabs label="Tabs" items={tabs} rootProps={props('tabs')} rootRef={unexpectedRef} slotProps={slots('tabs','root')} /><Pagination label="Pages" count={20} slotProps={slots('pagination','root')} /><Collapsible trigger="Open" slotProps={slots('collapsible','trigger')}>Content</Collapsible><Progress label="Loading" value={30} slotProps={slots('progress','track')} /><Breadcrumbs items={trail} rootProps={props('breadcrumbs')} rootRef={unexpectedRef} slotProps={slots('breadcrumbs','link')} /><Avatar alt="Ada Lovelace" slotProps={slots('avatar','fallback')} /><Separator orientation="vertical" slotProps={slots('separator','root')} /><AspectRatio ratio={2} slotProps={slots('aspect','content')}>Media</AspectRatio><Calendar label="Dates" defaultValue="2026-11-15" rootProps={props('calendar')} rootRef={unexpectedRef} slotProps={slots('calendar','root')} /><Carousel label="Slides" items={slides} slotProps={slots('carousel','root')} /><Collapse items={panels} rootProps={props('collapse')} rootRef={unexpectedRef} slotProps={slots('collapse','root')} /><NavigationMenu label="Nav" items={links} slotProps={slots('navigation','root')} /><ScrollArea label="Scroll" slotProps={slots('scroll','viewport')}>Content</ScrollArea><Splitter label="Pane" rootProps={props('splitter')} rootRef={unexpectedRef} slotProps={slots('splitter','root')} /><Steps label="Steps" items={slides} slotProps={slots('steps','root')} /><Tree label="Files" items={nodes} rootProps={props('tree')} rootRef={unexpectedRef} slotProps={slots('tree','root')} /><FloatingPanel trigger="Floating" title="Floating title" rootProps={props('floating')} rootRef={unexpectedRef} slotProps={slots('floating','trigger')}>Panel</FloatingPanel><HoverCard label="Profile" href="#profile" title="Profile" description="Profile description" slotProps={slots('hover','root')} /><Menu trigger="Menu" items={panels} slotProps={slots('menu','root')} /><Popover trigger="Popover" title="Title" rootProps={props('popover')} rootRef={unexpectedRef} slotProps={slots('popover','trigger')}>Content</Popover><Toast controller={controller} rootProps={props('toast')} rootRef={unexpectedRef} slotProps={slots('toast','region')} /><Tooltip trigger="Tip" text="Tooltip" rootProps={props('tooltip')} rootRef={unexpectedRef} slotProps={slots('tooltip','trigger')} /><Tour label="Tour" steps={tourSteps} rootProps={props('tour')} rootRef={unexpectedRef} slotProps={slots('tour','trigger')} /><Clipboard label="Copy" value="sample" rootProps={props('clipboard')} rootRef={unexpectedRef} slotProps={slots('clipboard','input')} /><ColorPicker label="Color" slotProps={slots('color','input')} /><Edit label="Edit" defaultValue="Before" slotProps={slots('edit','preview')} /><QRCode label="QR" value="sample" size={128} slotProps={slots('qr','frame')} /><Signature label="Drawing" slotProps={slots('signature','control')} /><Timer label="Timer" rootProps={props('timer')} rootRef={unexpectedRef} slotProps={slots('timer','area')} /></main>`
          if (framework !== "react")
            markup = markup.replace('htmlFor="external"', 'for="external"')
          const fixture =
            framework === "vue"
              ? `<script setup>${imp};${setup}</script><template>${markup.replaceAll(/(\w+)=\{([^}]+)\}/g, ':$1="$2"')}</template>`
              : framework === "svelte"
                ? `<script>${imp};${setup}</script>${markup}`
                : `${imp};${setup};export default function App(){return ${markup}}`
          await writeFile(join(folder, "App." + extension), fixture)
          const source = {
            react: `import {createElement} from 'react';import {renderToString} from 'react-dom/server';import App from './App';export const render=()=>renderToString(createElement(App))`,
            vue: `import {createSSRApp} from 'vue';import {renderToString} from '@vue/server-renderer';import App from './App.vue';export const render=()=>renderToString(createSSRApp(App))`,
            solid: `import {renderToString} from 'solid-js/web';import App from './App';export const render=()=>renderToString(()=>App())`,
            svelte: `import {render as ssr} from 'svelte/server';import App from './App.svelte';export const render=()=>ssr(App).body`,
          }[framework]
          const plugin =
            framework === "react"
              ? (await import("@vitejs/plugin-react")).default()
              : framework === "vue"
                ? (await import("@vitejs/plugin-vue")).default()
                : framework === "solid"
                  ? (await import("vite-plugin-solid")).default({ ssr: true })
                  : (await import("@sveltejs/vite-plugin-svelte")).svelte({
                      configFile: false,
                    })
          const entry = join(folder, "server.mjs")
          await writeFile(entry, source)
          const { build } = await import("vite")
          await build({
            root,
            configFile: false,
            logLevel: "error",
            plugins: [plugin],
            ...(framework === "solid" || framework === "svelte"
              ? { ssr: { noExternal: true } }
              : {}),
            build: {
              ssr: entry,
              outDir: join(folder, "out"),
              minify: false,
              rollupOptions: { output: { entryFileNames: "server.mjs" } },
            },
          })
          const result = execFileSync(
            process.execPath,
            [
              fileURLToPath(import.meta.url),
              "--server",
              join(folder, "out/server.mjs"),
            ],
            { cwd: root, encoding: "utf8", timeout: 30000 },
          )
          assert.match(result, /PASS expanded SSR contract/)
        } finally {
          await rm(folder, { recursive: true, force: true })
        }
      },
    )
