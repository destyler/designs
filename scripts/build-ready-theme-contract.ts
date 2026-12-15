// Real packed-package, four-native-framework consumers for browser theme QA.
import { build } from "vite"
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises"
import { join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { execFileSync } from "node:child_process"
const root = fileURLToPath(new URL("../", import.meta.url))
export async function buildThemeContract(
  out = resolve(root, "artifacts/ready-theme-contract"),
  { layered = false } = {},
) {
  const temp = await mkdtemp(join(root, "node_modules/.theme-contract-"))
  try {
    const [packed] = JSON.parse(
      execFileSync(
        "npm",
        [
          "pack",
          "./artifacts/ready-source",
          "--json",
          "--ignore-scripts",
          "--pack-destination",
          temp,
          "--cache",
          "/tmp/ready-pack-cache",
        ],
        { cwd: root, encoding: "utf8" },
      ),
    )
    const target = join(temp, "node_modules/@destyler/ready-prototype")
    await mkdir(target, { recursive: true })
    execFileSync("tar", [
      "-xzf",
      join(temp, packed.filename),
      "--strip-components=1",
      "-C",
      target,
    ])
    const ids = [
      "unscoped",
      "explicit",
      "midnight",
      "custom",
      "nested",
      "nested-custom",
      "shadcn",
      "nested-midnight",
    ]
    const controls =
      '<Checkbox label="接收更新" name="updates" /><Switch label="通知" /><Select label="工作空间" name="workspace" options={options} /><Dialog trigger="打开对话框" title="主题验证" closeLabel="关闭"><p>无需主题容器的默认组件。</p></Dialog><form data-defaults><Checkbox label="默认同意" name="consent" defaultChecked={true} /><Select label="默认空间" name="space" options={options} defaultValue="studio" /><button type="reset">重置默认值</button></form>'
    for (const framework of ["react", "vue", "solid", "svelte"]) {
      const dir = join(temp, framework)
      await mkdir(dir)
      const extension = { vue: "vue", svelte: "svelte" }[framework] || "tsx"
      const imp = `import {Checkbox,Switch,Select,Dialog,NumberInput,Combobox,OTPInput,RadioGroup,Slider,Field,Label,Fieldset,FileUpload,Toggle,ToggleGroup,Dynamic,Tabs,Pagination,Collapsible,Progress,Breadcrumbs,Avatar,Separator,AspectRatio,Calendar,Carousel,Collapse,NavigationMenu,ScrollArea,Splitter,Steps,Tree,FloatingPanel,HoverCard,Menu,Popover,Toast,Tooltip,Tour,createToastController,Clipboard,ColorPicker,Edit,QRCode,Signature,Timer} from '@destyler/ready-prototype/${framework}'`
      const options =
        "const options=[{label:'个人空间',value:'personal'},{label:'工作室',value:'studio'}];const digits=['1','2','3'];const emptyKeys=[];const tags=['alpha'];const tabs=[{label:'Overview',value:'overview',content:'Overview content'},{label:'Details',value:'details',content:'Details content'}];const breadcrumbs=[{label:'Home',href:'#home'},{label:'Current'}];const panels=[{label:'Panel A',value:'a',content:'Panel body'}];const slides=[{id:'slide-a',label:'Slide A'},{id:'slide-b',label:'Slide B'}];const steps=[{id:'step-a',label:'Step A',description:'First step'},{id:'step-b',label:'Step B'}];const links=[{id:'direct',label:'Direct',href:'#direct'},{id:'group',label:'Group',links:[{id:'nested',label:'Nested link',href:'#nested'}]}];const nodes=[{value:'parent',label:'Parent',children:[{value:'child',label:'Child'}]}];const expanded=['parent'];const actions=[{value:'action',label:'Action'}];const tourSteps=[{id:'one',title:'Tour one',description:'First tour step'},{id:'two',title:'Tour two',description:'Second tour step'}];const presets=['#112233','#445566'];const toastController=createToastController();function notify(){toastController.show({title:'Notification',description:'Saved',duration:12000})}"
      const initialDialog = `<Dialog trigger="初始对话框" title="初始打开" description="初始说明" defaultOpen={true} size={initialDefault?'sm':'lg'} slotProps={makeSlots('dialog')} closeLabel="关闭初始对话框"><p>初始内容</p><Dialog trigger="嵌套尺寸" title="嵌套面板" closeLabel="关闭嵌套"><p>嵌套内容</p></Dialog></Dialog>`
      let boundary = `<section data-api-contract><form data-boundary><Checkbox label="挂载默认" name="mounted" description="挂载说明" error="挂载错误" slotProps={makeSlots('checkbox',initialDefault)} defaultChecked={initialDefault} size={initialDefault?'sm':'lg'} rootProps={makeRoot('checkbox',initialDefault)} rootRef={initialDefault?wrapperRef:wrapperRef2} inputRef={initialDefault?nativeRef:nativeRef2} /><Select label="异步默认" name="pending" description="选择说明" error="选择错误" slotProps={makeSlots('select')} options={pendingOptions} defaultValue={pendingDefault} size={initialDefault?'sm':'lg'} rootProps={makeRoot('select')} rootRef={wrapperRef} triggerRef={nativeRef} /><Checkbox label="受控同意" name="controlled" checked={false} defaultChecked={true} /><Select label="受控空间" name="controlledSpace" options={options} value="" defaultValue="studio" /><Dialog trigger="受控对话框" title="受控关闭" open={false} defaultOpen={true} rootProps={makeRoot('dialog')} rootRef={wrapperRef} triggerRef={nativeRef}><p>受控内容</p></Dialog><Switch label="引用开关" size={initialDefault?'sm':'lg'} description="开关说明" error="开关错误" slotProps={makeSlots('switch')} rootProps={makeRoot('switch')} rootRef={wrapperRef} inputRef={nativeRef} /><button type="button" onClick={changeDefaults}>改变默认</button><button type="button" onClick={loadOptions}>加载选项</button><button type="reset">还原边界</button><button type="button" onClick={hideBoundary}>卸载边界</button></form><form data-expanded><NumberInput label="数量" name="quantity" defaultValue="2" min={0} max={10} description="数量说明" error="数量错误" rootProps={makeRoot('number')} rootRef={expandedRef} slotProps={makeSlots('number')} /><Combobox label="检索空间" description="检索说明" options={options} defaultValue="studio" rootProps={makeRoot('combo')} rootRef={expandedRef} slotProps={makeSlots('combo')} /><OTPInput label="验证数字" length={3} name="otp" defaultValue={digits} rootProps={makeRoot('otp')} rootRef={expandedRef} slotProps={makeSlots('otp')} /><RadioGroup label="收件范围" name="radio" items={options} defaultValue="personal" slotProps={makeSlots('radio')} /><Slider label="音量" name="level" defaultValue={20} slotProps={makeSlots('slider')} /><button type="reset">重置扩展</button></form><form data-form2><Fieldset legend="个人资料" description="分组说明" slotProps={makeSlots('fieldset')}><Field label="用户名" name="username" defaultValue="Alice" description="字段说明" error="字段错误" slotProps={makeSlots('field')} /><Label htmlFor="external-input" slotProps={makeSlots('label')}>外部标签</Label><input id="external-input" name="external" defaultValue="base" /></Fieldset><FileUpload label="附件" accept=".txt" slotProps={makeSlots('upload')} /><Toggle label="固定" rootProps={makeRoot('toggle')} rootRef={expanded2Ref} slotProps={makeSlots('toggle')} /><ToggleGroup label="筛选" items={options} defaultValue={emptyKeys} rootProps={makeRoot('toggles')} rootRef={expanded2Ref} slotProps={makeSlots('toggles')} /><Dynamic label="标签" name="tags" defaultValue={tags} slotProps={makeSlots('dynamic')} /></form><section data-layout><Tabs label="Settings" items={tabs} orientation="vertical" rootProps={makeRoot('tabs')} rootRef={layoutRef} slotProps={makeSlots('tabs')} /><Pagination label="Pages" count={100} slotProps={makeSlots('pagination')} /><Collapsible trigger="Disclosure" slotProps={makeSlots('collapsible')}><p>Disclosure content</p></Collapsible><Progress label="Loading" value={30} slotProps={makeSlots('progress')} /><Breadcrumbs items={breadcrumbs} rootProps={makeRoot('breadcrumbs')} rootRef={layoutRef} slotProps={makeSlots('breadcrumbs')} /><Avatar alt="Ada Lovelace" slotProps={makeSlots('avatar')} /><Separator orientation="vertical" slotProps={makeSlots('separator')} /><AspectRatio ratio={2} slotProps={makeSlots('aspect')}><span>Media</span></AspectRatio></section><section data-collection><Calendar label="Dates" defaultValue="2026-11-15" rootProps={makeRoot('calendar')} rootRef={collectionRef} slotProps={makeSlots('calendar')} /><Carousel label="Slides" items={slides} slotProps={makeSlots('carousel')} /><Collapse items={panels} collapsible={true} rootProps={makeRoot('collapse')} rootRef={collectionRef} slotProps={makeSlots('collapse')} /><NavigationMenu label="Navigation" items={links} slotProps={makeSlots('navigation')} /><ScrollArea label="Scroll" maxHeight={60} orientation="vertical" slotProps={makeSlots('scroll')}><p>First line</p><p>Second line</p><p>Third line</p><p>Fourth line</p></ScrollArea><Splitter label="Pane" rootProps={makeRoot('splitter')} rootRef={collectionRef} slotProps={makeSlots('splitter')} /><Steps label="Workflow" items={steps} slotProps={makeSlots('steps')} /><Tree label="Files" items={nodes} defaultExpandedValue={expanded} rootProps={makeRoot('tree')} rootRef={collectionRef} slotProps={makeSlots('tree')} /></section><section data-overlays><FloatingPanel trigger="Floating" title="Floating title" rootProps={makeRoot('floating')} rootRef={overlayRef} slotProps={makeSlots('floating')}><p>Panel body</p></FloatingPanel><HoverCard label="Hover profile" href="#profile" title="Profile" description="Profile description" slotProps={makeSlots('hover')} /><Menu trigger="Actions" items={actions} slotProps={makeSlots('menu')} /><Popover trigger="Open popover" title="Popover title" description="Popover description" rootProps={makeRoot('popover')} rootRef={overlayRef} slotProps={makeSlots('popover')}><input aria-label="Popover input" /></Popover><Toast controller={toastController} rootProps={makeRoot('toast')} rootRef={overlayRef} slotProps={makeSlots('toast')} /><button type="button" onClick={notify}>Notify</button><Tooltip trigger="Tooltip trigger" text="Tooltip text" rootProps={makeRoot('tooltip')} rootRef={overlayRef} slotProps={makeSlots('tooltip')} /><Tour label="Start tour" steps={tourSteps} rootProps={makeRoot('tour')} rootRef={overlayRef} slotProps={makeSlots('tour')} /></section><section data-final><Clipboard label="Copy value" value="Synthetic sample" rootProps={makeRoot('clipboard')} rootRef={finalRef} slotProps={makeSlots('clipboard')} /><ColorPicker label="Color" defaultValue="#112233" presets={presets} slotProps={makeSlots('color')} /><Edit label="Editable" defaultValue="Before" slotProps={makeSlots('edit')} /><QRCode label="Sample QR" value="example" size={128} slotProps={makeSlots('qr')} /><Signature label="Drawing" slotProps={makeSlots('signature')} /><Timer label="Stopwatch" rootProps={makeRoot('timer')} rootRef={finalRef} slotProps={makeSlots('timer')} /></section></section>`
      if (framework !== "react")
        boundary = boundary
          .replace('htmlFor="external-input"', 'for="external-input"')
          .replace('defaultValue="base"', 'value="base"')
      const refFixture =
        "function makeSlots(family,active=true){const keys={checkbox:'root control indicator label description error',switch:'root control thumb label description error',select:'root control trigger valueText indicator label positioner content item itemText itemIndicator description empty error',dialog:'trigger backdrop positioner content title description body closeTrigger',number:'root label control decrementTrigger input incrementTrigger description error',combo:'root label control input clearTrigger trigger positioner content item itemText itemIndicator empty description',otp:'root label control input',radio:'root label items item itemControl itemText',slider:'root label controlWrap control track range thumb',field:'root label input description error',label:'root',fieldset:'root legend description',upload:'root label trigger itemGroup item itemName itemDeleteTrigger status',toggle:'root',toggles:'root item',dynamic:'root label control item itemPreview itemText itemDeleteTrigger input clearTrigger addTrigger count hint error',tabs:'root list trigger content',pagination:'root prevTrigger item ellipsis nextTrigger',collapsible:'root trigger content',progress:'root label track range valueText',breadcrumbs:'root list item separator link',avatar:'root fallback',separator:'root',aspect:'root content',calendar:'root view header month prevTrigger nextTrigger table tableHead tableRow tableHeader tableBody tableCell tableCellTrigger',carousel:'root itemGroup item control prevTrigger indicatorGroup indicator nextTrigger status',collapse:'root item heading itemTrigger itemIndicator itemContent',navigation:'root list item trigger content panelLinks link',scroll:'root viewport content',splitter:'root panel resizeTrigger',steps:'root primitiveRoot list item description actions prevTrigger nextTrigger status',tree:'root label tree branch branchControl branchTrigger branchIndicator branchText branchContent item itemText itemIndicator',floating:'trigger positioner content header dragTrigger title closeTrigger body hint',hover:'root trigger positioner content title description',menu:'root trigger positioner content item',popover:'trigger positioner content title description closeTrigger body',toast:'region root title description closeTrigger body',tooltip:'trigger positioner content',tour:'trigger content header progress closeTrigger title description actions backTrigger nextTrigger',clipboard:'root label control input copyTrigger status',color:'root label control input valueSwatch swatchGroup swatchTrigger',edit:'root label area preview input control editTrigger submitTrigger cancelTrigger',qr:'root frame pattern',signature:'root label hint control guide segment segmentPath actions status clearTrigger',timer:'root area control actionTrigger resetTrigger'}[family].split(' ');return Object.fromEntries(keys.map(key=>[key,{className:'consumer-slot-'+family+'-'+key+(active?'':'-updated'),role:'button'}]))};function makeRoot(family,active=true){return {id:'ready-root-'+family,className:active?'consumer-root':'consumer-updated',title:'consumer-'+family,data:{family,enabled:false,scope:'forbidden',part:'forbidden',state:'forbidden','rd-theme':'forbidden'},role:'button'}};function nativeRef(node){(globalThis.__nativeRefs??=[]).push(node?node.closest('.rd-component').dataset.family+':'+node.tagName:null);if(node)(globalThis.__nativeNodes??={})[node.closest('.rd-component').dataset.family]=node};function nativeRef2(node){(globalThis.__nativeRefs??=[]).push(node?'secondary:'+node.tagName:null);if(node)globalThis.__nativeNodes.checkbox=node};function wrapperRef(node){(globalThis.__readyRefs??=[]).push(node?node.dataset.family+':'+node.tagName:null)};function expandedRef(node){(globalThis.__expandedRefs??=[]).push(node?node.dataset.family+':'+node.tagName:null)};function expanded2Ref(node){(globalThis.__expanded2Refs??=[]).push(node?node.dataset.family+':'+node.tagName:null)};function finalRef(node){(globalThis.__finalRefs??=[]).push(node?node.dataset.family+':'+node.tagName:null)};function overlayRef(node){(globalThis.__overlayRefs??=[]).push(node?node.dataset.family+':'+node.tagName:null)};function collectionRef(node){(globalThis.__collectionRefs??=[]).push(node?node.dataset.family+':'+node.tagName:null)};function layoutRef(node){(globalThis.__layoutRefs??=[]).push(node?node.dataset.family+':'+node.tagName:null)};function wrapperRef2(node){(globalThis.__readyRefs??=[]).push(node?'secondary:'+node.dataset.family+':'+node.tagName:null)}"
      const vueMarkup = (markup) =>
        markup
          .replaceAll(/(\w+)=\{([^}]+)\}/g, ':$1="$2"')
          .replaceAll(":onClick=", "@click=")
      const vueBoundary = vueMarkup(boundary)
      const source =
        framework === "vue"
          ? `<script setup>${imp};${options};import {ref} from 'vue';defineProps({initialDialog:Boolean});const initialDefault=ref(true),pendingDefault=ref('studio'),pendingOptions=ref([]),showBoundary=ref(true);${refFixture};function hideBoundary(){showBoundary.value=false}function changeDefaults(){initialDefault.value=false;pendingDefault.value='personal'}function loadOptions(){pendingOptions.value=options}</script><template><template v-if="initialDialog">${vueMarkup(initialDialog)}</template>${controls.replaceAll("options={options}", ':options="options"').replace("defaultChecked={true}", ':default-checked="true"').replace("defaultValue=", "default-value=")}<template v-if="initialDialog&&showBoundary">${vueBoundary}</template></template>`
          : framework === "svelte"
            ? `<script>${imp};${options};let {initialDialog=false}=$props();let initialDefault=$state(true),pendingDefault=$state('studio'),pendingOptions=$state([]),showBoundary=$state(true);${refFixture};function hideBoundary(){showBoundary=false}function changeDefaults(){initialDefault=false;pendingDefault='personal'}function loadOptions(){pendingOptions=options}</script>{#if initialDialog}${initialDialog}{/if}${controls}{#if initialDialog&&showBoundary}${boundary.replaceAll("onClick=", "onclick=")}{/if}`
            : framework === "react"
              ? `${imp};${options};import {useState} from 'react';${refFixture};export default function App(props){const [initialDefault,setDefault]=useState(true),[pendingDefault,setPendingDefault]=useState('studio'),[pendingOptions,setPendingOptions]=useState([]),[showBoundary,setShowBoundary]=useState(true);function hideBoundary(){setShowBoundary(false)}function changeDefaults(){setDefault(false);setPendingDefault('personal')}function loadOptions(){setPendingOptions(options)}return <>{props.initialDialog&&${initialDialog}}${controls}{props.initialDialog&&showBoundary&&${boundary}}</>}`
              : `${imp};${options};import {createSignal} from 'solid-js';export default function App(props){const [initialDefault,setDefault]=createSignal(true),[pendingDefault,setPendingDefault]=createSignal('studio'),[pendingOptions,setPendingOptions]=createSignal([]),[showBoundary,setShowBoundary]=createSignal(true);${refFixture};function hideBoundary(){setShowBoundary(false)}function changeDefaults(){setDefault(false);setPendingDefault('personal')}function loadOptions(){setPendingOptions(options)}return <>{props.initialDialog&&${initialDialog.replaceAll("initialDefault?", "initialDefault()?")}}${controls}{props.initialDialog&&showBoundary()&&${boundary.replaceAll("{initialDefault}", "{initialDefault()}").replaceAll("{pendingDefault}", "{pendingDefault()}").replaceAll("{pendingOptions}", "{pendingOptions()}").replaceAll(",initialDefault)", ",initialDefault())").replaceAll("initialDefault?", "initialDefault()?")}}</>}`
      await writeFile(join(dir, `App.${extension}`), source)
      const mounting = {
        react: `import {createRoot} from 'react-dom/client';for(const id of ids)createRoot(document.getElementById(id)).render(<App initialDialog={id==='shadcn'}/>);`,
        vue: `import {createApp} from 'vue';for(const id of ids){const app=createApp(App,{initialDialog:id==='shadcn'});app.config.idPrefix=id;app.mount('#'+id);}`,
        solid: `import {render} from 'solid-js/web';for(const id of ids)render(()=> <App initialDialog={id==='shadcn'}/>,document.getElementById(id));`,
        svelte: `import {mount} from 'svelte';for(const id of ids)mount(App,{target:document.getElementById(id),props:{initialDialog:id==='shadcn'}});`,
      }[framework]
      if (layered)
        await writeFile(
          join(dir, "styles.css"),
          `@layer ready, utilities;
@import '@destyler/ready-prototype/theme.css' layer(ready);
@import '@destyler/ready-prototype/themes/shadcn.css' layer(ready);
@layer utilities { .consumer-slot-select-trigger { border-radius: 2px; background-color: rgb(240 228 255); } }`,
        )
      const cssImports = layered
        ? "import './styles.css';"
        : "import '@destyler/ready-prototype/theme.css';import '@destyler/ready-prototype/themes/shadcn.css';"
      await writeFile(
        join(dir, "main.tsx"),
        `import App from './App.${extension}';${cssImports}const ids=${JSON.stringify(ids)};${mounting};document.getElementById('toggle-product-theme').addEventListener('click',()=>{const scope=document.getElementById('product-scope');scope.dataset.rdTheme=scope.dataset.rdTheme==='shadcn'?'midnight':'shadcn'});document.getElementById('toggle-theme').addEventListener('click',()=>{const scope=document.getElementById('switch-scope');scope.dataset.rdTheme=scope.dataset.rdTheme==='midnight'?'default':'midnight'});`,
      )
      await writeFile(
        join(dir, "index.html"),
        `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${framework} import-only theme contract</title><style>body{margin:24px;background:#ede8df;color:#432818;font:16px system-ui}section{margin:20px 0;padding:20px;border:1px solid #999}main{display:grid;gap:16px;max-width:440px}a{margin-right:12px}h2{font:600 18px system-ui}</style><nav>${["react", "vue", "solid", "svelte"].map((f) => `<a href="../${f}/">${f}</a>`).join("")}</nav><h1>${framework}: import CSS only</h1><p id="host-sentinel">Host: warm background / brown text remain untouched.</p><button id="host-button">Ordinary native host button</button><section><h2>No theme ancestor</h2><main id="unscoped"></main></section><section data-rd-theme="default"><h2>Explicit default</h2><main id="explicit"></main></section><button id="toggle-theme">切换下方外层主题（保留状态）</button><section id="switch-scope" data-rd-theme="midnight"><h2>Switchable Midnight / default</h2><main id="midnight"></main><section data-rd-theme="default"><h2>Nested default resets Midnight</h2><main id="nested"></main></section></section><section style="--rd-accent:#6d28d9;--rd-radius:18px"><h2>Custom tokens without a theme attribute</h2><main id="custom"></main><section data-rd-theme="midnight"><h2>Nested Midnight resets custom tokens</h2><main id="nested-custom"></main></section></section><button id="toggle-product-theme">Switch product theme</button><section id="product-scope" data-rd-theme="shadcn"><h2>Shadcn product theme</h2><main id="shadcn"></main><section data-rd-theme="midnight"><h2>Nested Midnight</h2><main id="nested-midnight"></main></section></section><script type="module" src="./main.tsx"></script></html>`,
      )
      const plugins = {
        react: () => import("@vitejs/plugin-react").then((m) => m.default()),
        vue: () => import("@vitejs/plugin-vue").then((m) => m.default()),
        solid: () => import("vite-plugin-solid").then((m) => m.default()),
        svelte: () =>
          import("@sveltejs/vite-plugin-svelte").then((m) => m.svelte()),
      }
      await build({
        root: dir,
        configFile: false,
        base: "./",
        plugins: [await plugins[framework]()],
        build: { outDir: join(out, framework), emptyOutDir: true },
      })
    }
    return out
  } finally {
    await rm(temp, { recursive: true, force: true })
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url))
  console.log(await buildThemeContract())
