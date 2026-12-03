// Packed-source type contracts. --locked links the repository's npm ci dependencies;
// a directory argument links prior clean consumers' dependencies instead.
// Ready always comes from this run's tarball. Neither mode installs dependencies;
// locked mode is not framework-peer isolation or a fresh installation.
// Obtain prior consumers using scripts/verify-ready-clean-consumers.ts.
import assert from "node:assert/strict"
import {
  overlayTypeCases,
  overlayWorkflowTypeCases,
} from "./ready-overlay-type-cases.ts"
import { specializedTypeCases } from "./ready-specialized-type-cases.ts"
import { finalControlTypeCases } from "./ready-final-type-cases.ts"
import { stripVTControlCharacters } from "node:util"
import {
  dependencyMode,
  linkTypeDependencies,
  assertPackedReady,
} from "./ready-type-dependencies.ts"
import { mkdtemp, mkdir, readFile, writeFile } from "node:fs/promises"
import { execFileSync } from "node:child_process"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
const root = fileURLToPath(new URL("../", import.meta.url))
const mode = dependencyMode(
  process.argv[2],
  "verify-ready-types-solid-svelte.ts",
)
const dependencies = mode.directory
console.log(
  mode.locked
    ? "Mode: locked repository npm ci dependencies; packed Ready"
    : "Mode: linked prior clean consumer dependencies; packed Ready",
)
const output = await mkdtemp("/tmp/ready-type-contract-ss-")
console.log("Evidence:", output)
const run = (cmd, args, cwd) =>
  execFileSync(cmd, args, {
    cwd,
    encoding: "utf8",
    env: { ...process.env, NODE_PATH: "" },
    timeout: 120000,
  })
const [pack] = JSON.parse(
  run(
    "npm",
    [
      "pack",
      "./artifacts/ready-source",
      "--ignore-scripts",
      "--json",
      "--pack-destination",
      output,
      "--cache",
      "/tmp/ready-type-cache",
    ],
    root,
  ),
)
for (const framework of ["solid", "svelte"]) {
  const folder = join(output, framework),
    modules = join(folder, "node_modules")
  await mkdir(modules, { recursive: true })
  const installed = mode.locked
    ? join(root, "node_modules")
    : join(dependencies, framework, "node_modules")
  await linkTypeDependencies(installed, modules)
  const ready = join(modules, "@destyler/ready-prototype")
  await mkdir(ready, { recursive: true })
  run(
    "tar",
    ["-xzf", join(output, pack.filename), "--strip-components=1", "-C", ready],
    folder,
  )
  await writeFile(
    join(folder, "package.json"),
    '{"type":"module","private":true}',
  )
  await assertPackedReady(folder, framework, run)
  const tsconfig = JSON.parse(
    await readFile(
      join(root, "examples/ready", framework, "tsconfig.json"),
      "utf8",
    ),
  )
  tsconfig.include = ["*.ts", "*.tsx", "*.svelte"]
  tsconfig.exclude = ["node_modules"]
  await writeFile(join(folder, "tsconfig.json"), JSON.stringify(tsconfig))
  if (framework === "svelte")
    await writeFile(join(folder, "svelte.config.js"), "export default {}")
  const props =
    framework === "solid"
      ? `import type {ComponentProps} from 'solid-js';`
      : `import type {ComponentProps} from 'svelte';`
  await writeFile(
    join(folder, "contracts.ts"),
    `${props}
import {Checkbox,Select,Dialog,NumberInput as ExpandedNumberInput,Combobox as ExpandedCombobox,OTPInput as ExpandedOTPInput,Slider as ExpandedSlider,RadioGroup as ExpandedRadioGroup,Field as BatchField,Label as BatchLabel,Fieldset as BatchFieldset,FileUpload as BatchFileUpload,Toggle as BatchToggle,ToggleGroup as BatchToggleGroup,Dynamic as BatchDynamic,Tabs as LayoutTabs,Pagination as LayoutPagination,Collapsible as LayoutCollapsible,Progress as LayoutProgress,Breadcrumbs as LayoutBreadcrumbs,Avatar as LayoutAvatar,Separator as LayoutSeparator,AspectRatio as LayoutAspectRatio,Calendar as CollectionCalendar,Carousel as CollectionCarousel,Collapse as CollectionCollapse,NavigationMenu as CollectionNavigationMenu,ScrollArea as CollectionScrollArea,Splitter as CollectionSplitter,Steps as CollectionSteps,Tree as CollectionTree,FloatingPanel as OverlayFloatingPanel,HoverCard as OverlayHoverCard,Menu as OverlayMenu,Popover as OverlayPopover,Toast as OverlayToast,Tooltip as OverlayTooltip,Tour as OverlayTour,Clipboard as FinalClipboard,ColorPicker as FinalColorPicker,Edit as FinalEdit,QRCode as FinalQRCode,Signature as FinalSignature,Timer as FinalTimer} from '@destyler/ready-prototype/${framework}';
type C=ComponentProps<typeof Checkbox>;type S=ComponentProps<typeof Select>;type D=ComponentProps<typeof Dialog>;
const uncontrolled:C={label:'Consent',defaultChecked:true,required:true,error:'Error',onCheckedChange:value=>{const boolean:boolean=value}};
const controlled:C={label:'Consent',checked:true,disabled:false,name:'check'};
const releasing:C={label:'Consent',checked:undefined};
const select:S={label:'Plan',options:[{value:'a',label:'A',disabled:false}],value:'a',required:true,error:'Error',onValueChange:value=>{const string:string=value}};
const empty:S={label:'Plan',options:[],defaultValue:'a'};
const dialog:D={title:'Title',trigger:'Open',open:false,defaultOpen:true,description:'',onOpenChange:value=>{const boolean:boolean=value}};
const rootNative:C={label:'Root',rootProps:{id:'wrapper',className:'consumer',title:'Title',data:{testid:'control',enabled:false}},rootRef:node=>{const native:HTMLDivElement|null=node}};
const checkboxNative:C={label:'Check',inputRef:node=>{const native:HTMLInputElement|null=node;native?.focus()}};
const selectNative:S={label:'Plan',options:[],triggerRef:node=>{const native:HTMLButtonElement|null=node;native?.focus()}};
// @ts-expect-error checkbox ref is the native input, not button
const checkboxNativeBad:C={label:'Check',inputRef:(node:HTMLButtonElement|null)=>{}};
// @ts-expect-error select trigger ref is the native button, not select
const selectNativeBad:S={label:'Plan',options:[],triggerRef:(node:HTMLSelectElement|null)=>{}};
const checkboxSlots:C={label:'Root',slotProps:{control:{className:'custom'},indicator:{className:'mark'}}};
const selectSlots:S={label:'Plan',options:[],slotProps:{trigger:{className:'custom'},itemIndicator:{className:'selected'}}};
const dialogSlots:D={title:'Title',trigger:'Open',slotProps:{content:{className:'panel'},body:{className:'body'}}};
const sizedCheckbox:C={label:'Size',size:'sm'};
const sizedSelect:S={label:'Size',options:[],size:'md'};
const sizedDialog:D={title:'Title',trigger:'Open',size:'lg'};
const filledSelect:S={label:'Appearance',options:[],variant:'filled'};
const outlinedCheckbox:C={label:'Appearance',variant:'outline'};
type XNumberInput=ComponentProps<typeof ExpandedNumberInput>;
type XCombobox=ComponentProps<typeof ExpandedCombobox>;
type XOTPInput=ComponentProps<typeof ExpandedOTPInput>;
type XSlider=ComponentProps<typeof ExpandedSlider>;
type XRadioGroup=ComponentProps<typeof ExpandedRadioGroup>;
const numberExpanded:XNumberInput={label:'Number',size:'lg',rootProps:{id:'number'},slotProps:{input:{className:'input'}},rootRef:node=>{const native:HTMLDivElement|null=node}};
const comboExpanded:XCombobox={label:'Combo',size:'sm',options:[],rootProps:{data:{sample:1}},slotProps:{itemText:{className:'label'}}};
const otpExpanded:XOTPInput={label:'OTP',slotProps:{input:{className:'digit'}},rootProps:{className:'otp'}};
const sliderExpanded:XSlider={label:'Slider',size:'lg',orientation:'vertical',slotProps:{thumb:{className:'thumb'}}};
const radioExpanded:XRadioGroup={label:'Radio',size:'md',orientation:'horizontal',items:[],slotProps:{itemControl:{className:'control'}}};
type XField=ComponentProps<typeof BatchField>;
type XLabel=ComponentProps<typeof BatchLabel>;
type XFieldset=ComponentProps<typeof BatchFieldset>;
type XFileUpload=ComponentProps<typeof BatchFileUpload>;
type XToggle=ComponentProps<typeof BatchToggle>;
type XToggleGroup=ComponentProps<typeof BatchToggleGroup>;
type XDynamic=ComponentProps<typeof BatchDynamic>;
const fieldBatch:XField={label:'Field',slotProps:{input:{className:'input'}}};
const labelBatch:XLabel={for:'input',slotProps:{root:{className:'label'}}};
const fieldsetBatch:XFieldset={legend:'Legend',slotProps:{legend:{className:'legend'}}};
const uploadBatch:XFileUpload={label:'Files',slotProps:{itemDeleteTrigger:{className:'delete'}}};
const toggleBatch:XToggle={label:'Toggle',rootProps:{id:'toggle'},slotProps:{root:{className:'button'}}};
const groupBatch:XToggleGroup={label:'Group',items:[],rootProps:{data:{consumer:true}},slotProps:{item:{className:'item'}}};
const dynamicBatch:XDynamic={label:'Tags',slotProps:{addTrigger:{className:'add'}}};

type XTabsLayout=ComponentProps<typeof LayoutTabs>;
const layoutTabs:XTabsLayout={label:'Tabs',items:[],orientation:'vertical',rootProps:{id:'tabs'},slotProps:{trigger:{className:'tab'}}};
type XPaginationLayout=ComponentProps<typeof LayoutPagination>;
const layoutPagination:XPaginationLayout={label:'Pages',count:20,slotProps:{item:{className:'item'}}};
type XCollapsibleLayout=ComponentProps<typeof LayoutCollapsible>;
const layoutCollapsible:XCollapsibleLayout={trigger:'Open',slotProps:{content:{className:'panel'}}};
type XProgressLayout=ComponentProps<typeof LayoutProgress>;
const layoutProgress:XProgressLayout={label:'Progress',value:30,slotProps:{track:{className:'track'}}};
type XBreadcrumbsLayout=ComponentProps<typeof LayoutBreadcrumbs>;
const layoutBreadcrumbs:XBreadcrumbsLayout={items:[],rootProps:{id:'trail'},slotProps:{link:{className:'link'}}};
type XAvatarLayout=ComponentProps<typeof LayoutAvatar>;
const layoutAvatar:XAvatarLayout={alt:'Ada',slotProps:{fallback:{className:'fallback'}}};
type XSeparatorLayout=ComponentProps<typeof LayoutSeparator>;
const layoutSeparator:XSeparatorLayout={orientation:'vertical',slotProps:{root:{className:'divider'}}};
type XAspectRatioLayout=ComponentProps<typeof LayoutAspectRatio>;
const layoutAspectRatio:XAspectRatioLayout={ratio:2,slotProps:{content:{className:'media'}}};
// @ts-expect-error orientation is not a styling-only arbitrary value
const layoutBadOrientation:XTabsLayout={label:'Tabs',items:[],orientation:'diagonal'};
// @ts-expect-error primitive root has no wrapper props
const layoutBadRoot:XPaginationLayout={label:'Pages',count:1,rootProps:{id:'bad'}};
// @ts-expect-error unknown visual slot
const layoutBadSlot:XAvatarLayout={alt:'Ada',slotProps:{trigger:{className:'bad'}}};

type XCalendarCollection=ComponentProps<typeof CollectionCalendar>;
const collectionCalendar:XCalendarCollection={label:'Dates',rootProps:{id:'calendar'},slotProps:{tableCell:{className:'day'}}};
type XCarouselCollection=ComponentProps<typeof CollectionCarousel>;
const collectionCarousel:XCarouselCollection={label:'Slides',items:[],slotProps:{item:{className:'slide'}}};
type XCollapseCollection=ComponentProps<typeof CollectionCollapse>;
const collectionCollapse:XCollapseCollection={items:[],rootProps:{id:'accordion'},slotProps:{itemTrigger:{className:'trigger'}}};
type XNavigationMenuCollection=ComponentProps<typeof CollectionNavigationMenu>;
const collectionNavigationMenu:XNavigationMenuCollection={label:'Nav',items:[],slotProps:{link:{className:'link'}}};
type XScrollAreaCollection=ComponentProps<typeof CollectionScrollArea>;
const collectionScrollArea:XScrollAreaCollection={label:'Scroll',orientation:'both',slotProps:{viewport:{className:'viewport'}}};
type XSplitterCollection=ComponentProps<typeof CollectionSplitter>;
const collectionSplitter:XSplitterCollection={label:'Pane',rootRef:node=>{const native:HTMLDivElement|null=node},slotProps:{resizeTrigger:{className:'handle'}}};
type XStepsCollection=ComponentProps<typeof CollectionSteps>;
const collectionSteps:XStepsCollection={label:'Steps',items:[],slotProps:{item:{className:'step'}}};
type XTreeCollection=ComponentProps<typeof CollectionTree>;
const collectionTree:XTreeCollection={label:'Tree',items:[],rootProps:{id:'tree'},slotProps:{branchText:{className:'branch'}}};
// @ts-expect-error orientation remains a strict behavior contract
const scrollBad:XScrollAreaCollection={label:'Scroll',orientation:'diagonal'};
// @ts-expect-error recursive branch slot is not an event target
const treeBad:XTreeCollection={label:'Files',items:[],slotProps:{branchText:{role:'button'}}};
// @ts-expect-error native nav cannot receive a wrapper ref
const stepsBad:XStepsCollection={label:'Steps',items:[],rootRef:()=>{}};

type XFloatingPanelOverlay=ComponentProps<typeof OverlayFloatingPanel>;
const overlayFloatingPanel:XFloatingPanelOverlay={trigger:'Float',title:'Title',rootProps:{id:'float'},slotProps:{dragTrigger:{className:'drag'}}};
type XHoverCardOverlay=ComponentProps<typeof OverlayHoverCard>;
const overlayHoverCard:XHoverCardOverlay={label:'Profile',href:'#profile',description:'Description',slotProps:{trigger:{className:'link'}}};
type XMenuOverlay=ComponentProps<typeof OverlayMenu>;
const overlayMenu:XMenuOverlay={trigger:'Actions',items:[],slotProps:{item:{className:'item'}}};
type XPopoverOverlay=ComponentProps<typeof OverlayPopover>;
const overlayPopover:XPopoverOverlay={trigger:'Open',title:'Title',rootProps:{id:'popover'},slotProps:{content:{className:'panel'}}};
type XToastOverlay=ComponentProps<typeof OverlayToast>;
const overlayToast:XToastOverlay={controller:{show:()=>undefined,dismiss:()=>{}},slotProps:{title:{className:'title'}}};
type XTooltipOverlay=ComponentProps<typeof OverlayTooltip>;
const overlayTooltip:XTooltipOverlay={trigger:'Hint',text:'Text',rootProps:{id:'tooltip'},slotProps:{content:{className:'tip'}}};
type XTourOverlay=ComponentProps<typeof OverlayTour>;
const overlayTour:XTourOverlay={label:'Tour',steps:[],slotProps:{nextTrigger:{className:'next'}}};
// @ts-expect-error native anchor is not a div wrapper
const hoverRef:XHoverCardOverlay={label:'Profile',href:'#x',description:'Text',rootRef:()=>{}};
// @ts-expect-error no arbitrary event override on close slot
const popoverHandler:XPopoverOverlay={trigger:'Open',title:'Title',slotProps:{closeTrigger:{onClick:()=>{}}}};
// @ts-expect-error root ref is not native dialog ref
const tourRef:XTourOverlay={label:'Tour',steps:[],rootRef:(node:HTMLDialogElement|null)=>{}};

type XClipboardFinal=ComponentProps<typeof FinalClipboard>;
const finalClipboard:XClipboardFinal={label:'Copy',value:'sample',rootProps:{id:'copy'},slotProps:{input:{className:'value'}}};
type XColorPickerFinal=ComponentProps<typeof FinalColorPicker>;
const finalColorPicker:XColorPickerFinal={label:'Color',defaultValue:'#112233',slotProps:{swatchTrigger:{className:'swatch'}}};
type XEditFinal=ComponentProps<typeof FinalEdit>;
const finalEdit:XEditFinal={label:'Edit',slotProps:{submitTrigger:{className:'save'}}};
type XQRCodeFinal=ComponentProps<typeof FinalQRCode>;
const finalQRCode:XQRCodeFinal={label:'QR',value:'test',size:128,slotProps:{frame:{className:'svg'}}};
type XSignatureFinal=ComponentProps<typeof FinalSignature>;
const finalSignature:XSignatureFinal={label:'Draw',slotProps:{segmentPath:{className:'stroke'}}};
type XTimerFinal=ComponentProps<typeof FinalTimer>;
const finalTimer:XTimerFinal={label:'Timer',rootProps:{id:'timer'},slotProps:{resetTrigger:{className:'reset'}}};
// @ts-expect-error QR size is a numeric display size, not a recipe variant
const qrSize:XQRCodeFinal={label:'QR',value:'sample',size:'sm'};
// @ts-expect-error Signature owns the primitive root ID
const signRoot:XSignatureFinal={label:'Draw',rootProps:{id:'override'}};
// @ts-expect-error native input role is not a slot style
const editRole:XEditFinal={label:'Edit',slotProps:{input:{role:'button'}}};
// @ts-expect-error native field role cannot be overridden
const fieldRole:XField={label:'Field',slotProps:{input:{role:'button'}}};
// @ts-expect-error file input is not a visual slot
const uploadHidden:XFileUpload={label:'Files',slotProps:{hiddenInput:{className:'no'}}};
// @ts-expect-error direct fieldset root does not accept wrapper props
const fieldsetRoot:XFieldset={legend:'Legend',rootProps:{id:'bad'}};
// @ts-expect-error ToggleGroup has item not trigger slot
const toggleSlot:XToggleGroup={label:'Group',items:[],slotProps:{trigger:{className:'bad'}}};
// @ts-expect-error NumberInput slot cannot override role
const numberSlotRole:XNumberInput={label:'Number',slotProps:{input:{role:'switch'}}};
// @ts-expect-error Combobox does not expose hiddenInput as visual slot
const comboHidden:XCombobox={label:'Combo',options:[],slotProps:{hiddenInput:{className:'bad'}}};
// @ts-expect-error Slider owns primitive IDs; no wrapper rootProps
const sliderRoot:XSlider={label:'Slider',rootProps:{id:'unknown'}};
// @ts-expect-error OTP wrapper ref is not a digit input
const otpRef:XOTPInput={label:'OTP',rootRef:(node:HTMLInputElement|null)=>{}};
// @ts-expect-error select cannot take checkbox-only variant
const invalidSelectVariant:S={label:'Appearance',options:[],variant:'solid'};
// @ts-expect-error checkbox cannot take select-only variant
const invalidCheckboxVariant:C={label:'Appearance',variant:'filled'};
// @ts-expect-error dialog has no appearance axis
const invalidDialogVariant:D={title:'Dialog',trigger:'Open',variant:'outline'};
// @ts-expect-error slider orientation is native and finite
const invalidSliderOrientation:XSlider={label:'Slider',orientation:'diagonal'};
// @ts-expect-error slider size is finite
const invalidSliderSize:XSlider={label:'Slider',size:'xl'};
// @ts-expect-error number input has no variant axis
const invalidNumberVariant:XNumberInput={label:'Number',variant:'solid'};
// @ts-expect-error combobox size is not native numeric size
const invalidComboSize:XCombobox={label:'Combo',options:[],size:4};
// @ts-expect-error radio orientation is finite
const invalidRadioOrientation:XRadioGroup={label:'Radio',items:[],orientation:'both'};
// @ts-expect-error recipe size is not arbitrary text
const badSize:C={label:'Size',size:'xl'};
// @ts-expect-error recipe size is not the native numeric size attribute
const badNumberSize:S={label:'Size',options:[],size:3};
// @ts-expect-error slot must belong to the component
const unknownSlot:C={label:'Root',slotProps:{trigger:{className:'bad'}}};
// @ts-expect-error slot props cannot override behavior
const slotRole:C={label:'Root',slotProps:{control:{role:'button'}}};
// @ts-expect-error slot class is text
const slotWrongClass:S={label:'Plan',options:[],slotProps:{item:{className:false}}};
// @ts-expect-error root attributes cannot alter role
const rootRole:C={label:'Root',rootProps:{role:'button'}};
// @ts-expect-error root data values are scalar
const rootObject:C={label:'Root',rootProps:{data:{invalid:{}}}};
// @ts-expect-error wrapper ref cannot be an input ref
const rootInput:C={label:'Root',rootRef:(node:HTMLInputElement|null)=>{}};
// @ts-expect-error label is required
const noLabel:C={};
// @ts-expect-error checked is boolean
const wrongChecked:C={label:'C',checked:'mixed'};
// @ts-expect-error callback receives boolean, not a DOM event
const wrongCheckCallback:C={label:'C',onCheckedChange:(event:Event)=>{}};
// @ts-expect-error required is boolean
const wrongRequired:C={label:'C',required:'yes'};
// @ts-expect-error error is text
const wrongError:S={label:'S',options:[],error:true};
// @ts-expect-error option values are strings
const wrongValue:S={label:'S',options:[{label:'A',value:1}]};
// @ts-expect-error options are required
const noOptions:S={label:'S'};
// @ts-expect-error option disabled is boolean
const wrongDisabled:S={label:'S',options:[{label:'A',value:'a',disabled:'yes'}]};
// @ts-expect-error Select callback receives string
const wrongSelectCallback:S={label:'S',options:[],onValueChange:(value:boolean)=>{}};
// @ts-expect-error defaultValue is a scalar string
const wrongDefault:S={label:'S',options:[],defaultValue:['a']};
// @ts-expect-error title is required
const noTitle:D={trigger:'Open'};
// @ts-expect-error open is boolean
const wrongOpen:D={title:'Title',trigger:'Open',open:'true'};
// @ts-expect-error extra DOM props are not broadly forwarded
const extra:C={label:'C','aria-label':'Alternative'};
` +
      overlayTypeCases(framework, "@destyler/ready-prototype/" + framework) +
      overlayWorkflowTypeCases(
        framework,
        "@destyler/ready-prototype/" + framework,
      ) +
      specializedTypeCases(
        framework,
        "@destyler/ready-prototype/" + framework,
      ) +
      finalControlTypeCases(
        framework,
        "@destyler/ready-prototype/" + framework,
      ),
  )
  const markup =
    framework === "solid"
      ? `import {Checkbox,Select,Dialog} from '@destyler/ready-prototype/solid';export const fixture=<><Checkbox label="Consent" required error="Error" onCheckedChange={value=>{const v:boolean=value}}/><Select label="Plan" options={[{label:'A',value:'a'}]} onValueChange={value=>{const v:string=value}}/><Dialog title="Title" trigger="Open" onOpenChange={value=>{const v:boolean=value}}>Body</Dialog></>;`
      : `<script lang="ts">import {Checkbox,Select,Dialog} from '@destyler/ready-prototype/svelte';</script><Checkbox label="Consent" required error="Error" onCheckedChange={value=>{const v:boolean=value}}/><Select label="Plan" options={[{label:'A',value:'a'}]} onValueChange={value=>{const v:string=value}}/><Dialog title="Title" trigger="Open" onOpenChange={value=>{const v:boolean=value}}>Body</Dialog>`
  await writeFile(
    join(folder, framework === "solid" ? "Fixture.tsx" : "Fixture.svelte"),
    markup,
  )
  const args =
    framework === "solid"
      ? [
          join(installed, "typescript/bin/tsc"),
          "--noEmit",
          "-p",
          join(folder, "tsconfig.json"),
        ]
      : [
          join(installed, "svelte-check/bin/svelte-check"),
          "--workspace",
          folder,
          "--tsconfig",
          join(folder, "tsconfig.json"),
        ]
  try {
    const log = run(process.execPath, args, folder)
    await writeFile(join(folder, "types.log"), log)
    console.log(
      framework,
      "PASS packed positive markup + 79 expected negative type cases",
    )
  } catch (e) {
    await writeFile(
      join(folder, "types.log"),
      String(e.stdout) + String(e.stderr),
    )
    console.log(framework, "FAIL", String(e.stdout))
    process.exitCode = 1
  }
  const contract = await readFile(join(folder, "contracts.ts"), "utf8")
  const expectedLines = contract
    .split("\n")
    .flatMap((line, index) =>
      line.includes("@ts-expect-error") ? [index + 2] : [],
    )
  assert.equal(expectedLines.length, 79)
  await writeFile(
    join(folder, "contracts.ts"),
    contract.replaceAll("@ts-expect-error", "negative case"),
  )
  let negative
  try {
    run(process.execPath, args, folder)
    throw Error("Invalid cases unexpectedly compiled")
  } catch (e) {
    if (!e.status) throw e
    negative = stripVTControlCharacters(
      String(e.stdout) + String(e.stderr),
    ).replaceAll("\r\n", "\n")
  }
  // Hosted CI may color filenames/Error prefixes. Preserve strict diagnostics after removing presentation escapes.
  await writeFile(join(folder, "negative.log"), negative)
  const pattern =
    framework === "solid"
      ? /contracts\.ts\((\d+),\d+\): error /g
      : /contracts\.ts:(\d+):\d+\nError:/g
  const lines = [...negative.matchAll(pattern)].map((match) => Number(match[1]))
  assert.deepEqual(
    lines,
    expectedLines,
    "Exactly one diagnostic at each intended negative fixture line",
  )
  if (framework === "svelte")
    assert.match(negative, /found 79 errors and 0 warnings/)
  else assert.equal((negative.match(/error TS/g) || []).length, 79)
  await writeFile(join(folder, "contracts.ts"), contract)
  console.log(
    framework,
    "PASS exact 79 diagnostic locations and packed export resolution",
  )
  const pkg = JSON.parse(await readFile(join(ready, "package.json"), "utf8"))
  assert.ok(pkg.exports["./" + framework])
  assert.ok(pkg.files.includes(framework))
  assert.match(
    await readFile(join(ready, framework, "utils/accessible-text.ts"), "utf8"),
    /export function validateAccessibleText/,
  )
}
