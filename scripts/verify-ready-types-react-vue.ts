// Packed consumer type audit. --locked links the repository's npm ci dependency tree.
// A directory argument instead copies prior clean consumers' installed peers.
// Neither mode is a fresh installation; locked mode is not framework-peer isolation.
// Generate prior consumers with scripts/verify-ready-clean-consumers.ts.
import assert from "node:assert/strict"
import {
  overlayTypeCases,
  overlayWorkflowTypeCases,
} from "./ready-overlay-type-cases.ts"
import { specializedTypeCases } from "./ready-specialized-type-cases.ts"
import { finalControlTypeCases } from "./ready-final-type-cases.ts"
import {
  dependencyMode,
  linkTypeDependencies,
  assertPackedReady,
} from "./ready-type-dependencies.ts"
import { mkdtemp, mkdir, cp, rm, writeFile, readFile } from "node:fs/promises"
import { join } from "node:path"
import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"
const root = fileURLToPath(new URL("../", import.meta.url))
const mode = dependencyMode(process.argv[2], "verify-ready-types-react-vue.ts")
const dependencies = mode.directory
console.log(
  mode.locked
    ? "Mode: locked repository npm ci dependencies; packed Ready"
    : "Mode: copied prior clean consumer dependencies; packed Ready",
)
const evidence = await mkdtemp("/tmp/ready-consumer-types-rv-")
console.log(evidence)
const run = (command, args, cwd) =>
  execFileSync(command, args, {
    cwd,
    encoding: "utf8",
    env: { ...process.env, NODE_PATH: "" },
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
      evidence,
      "--cache",
      "/tmp/ready-clean-npm-cache",
    ],
    root,
  ),
)
for (const framework of ["react", "vue"]) {
  const cwd = join(evidence, framework)
  await mkdir(cwd)
  if (mode.locked)
    await linkTypeDependencies(
      join(root, "node_modules"),
      join(cwd, "node_modules"),
    )
  else
    await cp(
      join(dependencies, framework, "node_modules"),
      join(cwd, "node_modules"),
      { recursive: true },
    )
  const pkg = join(cwd, "node_modules/@destyler/ready-prototype")
  await rm(pkg, { recursive: true, force: true })
  await mkdir(pkg, { recursive: true })
  run(
    "tar",
    ["-xzf", join(evidence, pack.filename), "--strip-components=1", "-C", pkg],
    cwd,
  )
  await writeFile(
    join(cwd, "package.json"),
    JSON.stringify({ private: true, type: "module" }),
  )
  await assertPackedReady(cwd, framework, run)
  const base = {
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "Bundler",
      strict: true,
      skipLibCheck: true,
      noEmit: true,
      lib: ["ES2022", "DOM", "DOM.Iterable"],
      jsx: "react-jsx",
      esModuleInterop: true,
    },
    include: ["positive.tsx", "positive.vue", "contract.ts"],
  }
  await writeFile(join(cwd, "tsconfig.json"), JSON.stringify(base))
  const importPath = `@destyler/ready-prototype/${framework}`
  let contract = `import {Checkbox,Select,Dialog,NumberInput as ExpandedNumberInput,Combobox as ExpandedCombobox,OTPInput as ExpandedOTPInput,Slider as ExpandedSlider,RadioGroup as ExpandedRadioGroup,Field as BatchField,Label as BatchLabel,Fieldset as BatchFieldset,FileUpload as BatchFileUpload,Toggle as BatchToggle,ToggleGroup as BatchToggleGroup,Dynamic as BatchDynamic,Tabs as LayoutTabs,Pagination as LayoutPagination,Collapsible as LayoutCollapsible,Progress as LayoutProgress,Breadcrumbs as LayoutBreadcrumbs,Avatar as LayoutAvatar,Separator as LayoutSeparator,AspectRatio as LayoutAspectRatio,Calendar as CollectionCalendar,Carousel as CollectionCarousel,Collapse as CollectionCollapse,NavigationMenu as CollectionNavigationMenu,ScrollArea as CollectionScrollArea,Splitter as CollectionSplitter,Steps as CollectionSteps,Tree as CollectionTree,FloatingPanel as OverlayFloatingPanel,HoverCard as OverlayHoverCard,Menu as OverlayMenu,Popover as OverlayPopover,Toast as OverlayToast,Tooltip as OverlayTooltip,Tour as OverlayTour,Clipboard as FinalClipboard,ColorPicker as FinalColorPicker,Edit as FinalEdit,QRCode as FinalQRCode,Signature as FinalSignature,Timer as FinalTimer} from '${importPath}';\n`
  contract +=
    framework === "react"
      ? `import type {ComponentProps} from 'react';type C=ComponentProps<typeof Checkbox>;type S=ComponentProps<typeof Select>;type D=ComponentProps<typeof Dialog>;\n`
      : `type C=InstanceType<typeof Checkbox>['$props'];type S=InstanceType<typeof Select>['$props'];type D=InstanceType<typeof Dialog>['$props'];\n`
  contract += `import type {Option} from '@destyler/ready-prototype/types';
const options:Option[]=[{value:'a',label:'A',disabled:true}];
const cb:C={label:'Consent',checked:true,required:true,error:'Required',onCheckedChange(value){const boolean:boolean=value;}};
const uncb:C={label:'Consent',defaultChecked:true};
const select:S={label:'Plan',options,value:'a',required:true,error:'Invalid',onValueChange(value){const string:string=value;}};
const uns:S={label:'Plan',options,defaultValue:'a'};
const dialog:D={trigger:'Open',title:'Title',open:false,onOpenChange(value){const boolean:boolean=value;}};
const und:D={trigger:'Open',title:'Title',defaultOpen:true};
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
${
  framework === "react"
    ? `type XNumberInput=ComponentProps<typeof ExpandedNumberInput>;
type XCombobox=ComponentProps<typeof ExpandedCombobox>;
type XOTPInput=ComponentProps<typeof ExpandedOTPInput>;
type XSlider=ComponentProps<typeof ExpandedSlider>;
type XRadioGroup=ComponentProps<typeof ExpandedRadioGroup>;`
    : `type XNumberInput=InstanceType<typeof ExpandedNumberInput>['$props'];
type XCombobox=InstanceType<typeof ExpandedCombobox>['$props'];
type XOTPInput=InstanceType<typeof ExpandedOTPInput>['$props'];
type XSlider=InstanceType<typeof ExpandedSlider>['$props'];
type XRadioGroup=InstanceType<typeof ExpandedRadioGroup>['$props'];`
}
const numberExpanded:XNumberInput={label:'Number',size:'lg',rootProps:{id:'number'},slotProps:{input:{className:'input'}},rootRef:node=>{const native:HTMLDivElement|null=node}};
const comboExpanded:XCombobox={label:'Combo',size:'sm',options:[],rootProps:{data:{sample:1}},slotProps:{itemText:{className:'label'}}};
const otpExpanded:XOTPInput={label:'OTP',slotProps:{input:{className:'digit'}},rootProps:{className:'otp'}};
const sliderExpanded:XSlider={label:'Slider',size:'lg',orientation:'vertical',slotProps:{thumb:{className:'thumb'}}};
const radioExpanded:XRadioGroup={label:'Radio',size:'md',orientation:'horizontal',items:[],slotProps:{itemControl:{className:'control'}}};
${
  framework === "react"
    ? `type XField=ComponentProps<typeof BatchField>;
type XLabel=ComponentProps<typeof BatchLabel>;
type XFieldset=ComponentProps<typeof BatchFieldset>;
type XFileUpload=ComponentProps<typeof BatchFileUpload>;
type XToggle=ComponentProps<typeof BatchToggle>;
type XToggleGroup=ComponentProps<typeof BatchToggleGroup>;
type XDynamic=ComponentProps<typeof BatchDynamic>;`
    : `type XField=InstanceType<typeof BatchField>['$props'];
type XLabel=InstanceType<typeof BatchLabel>['$props'];
type XFieldset=InstanceType<typeof BatchFieldset>['$props'];
type XFileUpload=InstanceType<typeof BatchFileUpload>['$props'];
type XToggle=InstanceType<typeof BatchToggle>['$props'];
type XToggleGroup=InstanceType<typeof BatchToggleGroup>['$props'];
type XDynamic=InstanceType<typeof BatchDynamic>['$props'];`
}
const fieldBatch:XField={label:'Field',slotProps:{input:{className:'input'}}};
const labelBatch:XLabel={${framework === "react" ? "htmlFor" : "for"}:'input',slotProps:{root:{className:'label'}}};
const fieldsetBatch:XFieldset={legend:'Legend',slotProps:{legend:{className:'legend'}}};
const uploadBatch:XFileUpload={label:'Files',slotProps:{itemDeleteTrigger:{className:'delete'}}};
const toggleBatch:XToggle={label:'Toggle',rootProps:{id:'toggle'},slotProps:{root:{className:'button'}}};
const groupBatch:XToggleGroup={label:'Group',items:[],rootProps:{data:{consumer:true}},slotProps:{item:{className:'item'}}};
const dynamicBatch:XDynamic={label:'Tags',slotProps:{addTrigger:{className:'add'}}};

type XTabsLayout=${framework === "react" ? "ComponentProps<typeof LayoutTabs>" : "InstanceType<typeof LayoutTabs>['$props']"};
const layoutTabs:XTabsLayout={label:'Tabs',items:[],orientation:'vertical',rootProps:{id:'tabs'},slotProps:{trigger:{className:'tab'}}};
type XPaginationLayout=${framework === "react" ? "ComponentProps<typeof LayoutPagination>" : "InstanceType<typeof LayoutPagination>['$props']"};
const layoutPagination:XPaginationLayout={label:'Pages',count:20,slotProps:{item:{className:'item'}}};
type XCollapsibleLayout=${framework === "react" ? "ComponentProps<typeof LayoutCollapsible>" : "InstanceType<typeof LayoutCollapsible>['$props']"};
const layoutCollapsible:XCollapsibleLayout={trigger:'Open',slotProps:{content:{className:'panel'}}};
type XProgressLayout=${framework === "react" ? "ComponentProps<typeof LayoutProgress>" : "InstanceType<typeof LayoutProgress>['$props']"};
const layoutProgress:XProgressLayout={label:'Progress',value:30,slotProps:{track:{className:'track'}}};
type XBreadcrumbsLayout=${framework === "react" ? "ComponentProps<typeof LayoutBreadcrumbs>" : "InstanceType<typeof LayoutBreadcrumbs>['$props']"};
const layoutBreadcrumbs:XBreadcrumbsLayout={items:[],rootProps:{id:'trail'},slotProps:{link:{className:'link'}}};
type XAvatarLayout=${framework === "react" ? "ComponentProps<typeof LayoutAvatar>" : "InstanceType<typeof LayoutAvatar>['$props']"};
const layoutAvatar:XAvatarLayout={alt:'Ada',slotProps:{fallback:{className:'fallback'}}};
type XSeparatorLayout=${framework === "react" ? "ComponentProps<typeof LayoutSeparator>" : "InstanceType<typeof LayoutSeparator>['$props']"};
const layoutSeparator:XSeparatorLayout={orientation:'vertical',slotProps:{root:{className:'divider'}}};
type XAspectRatioLayout=${framework === "react" ? "ComponentProps<typeof LayoutAspectRatio>" : "InstanceType<typeof LayoutAspectRatio>['$props']"};
const layoutAspectRatio:XAspectRatioLayout={ratio:2,slotProps:{content:{className:'media'}}};
// @ts-expect-error orientation is not a styling-only arbitrary value
const layoutBadOrientation:XTabsLayout={label:'Tabs',items:[],orientation:'diagonal'};
// @ts-expect-error primitive root has no wrapper props
const layoutBadRoot:XPaginationLayout={label:'Pages',count:1,rootProps:{id:'bad'}};
// @ts-expect-error unknown visual slot
const layoutBadSlot:XAvatarLayout={alt:'Ada',slotProps:{trigger:{className:'bad'}}};

type XCalendarCollection=${framework === "react" ? "ComponentProps<typeof CollectionCalendar>" : "InstanceType<typeof CollectionCalendar>['$props']"};
const collectionCalendar:XCalendarCollection={label:'Dates',rootProps:{id:'calendar'},slotProps:{tableCell:{className:'day'}}};
type XCarouselCollection=${framework === "react" ? "ComponentProps<typeof CollectionCarousel>" : "InstanceType<typeof CollectionCarousel>['$props']"};
const collectionCarousel:XCarouselCollection={label:'Slides',items:[],slotProps:{item:{className:'slide'}}};
type XCollapseCollection=${framework === "react" ? "ComponentProps<typeof CollectionCollapse>" : "InstanceType<typeof CollectionCollapse>['$props']"};
const collectionCollapse:XCollapseCollection={items:[],rootProps:{id:'accordion'},slotProps:{itemTrigger:{className:'trigger'}}};
type XNavigationMenuCollection=${framework === "react" ? "ComponentProps<typeof CollectionNavigationMenu>" : "InstanceType<typeof CollectionNavigationMenu>['$props']"};
const collectionNavigationMenu:XNavigationMenuCollection={label:'Nav',items:[],slotProps:{link:{className:'link'}}};
type XScrollAreaCollection=${framework === "react" ? "ComponentProps<typeof CollectionScrollArea>" : "InstanceType<typeof CollectionScrollArea>['$props']"};
const collectionScrollArea:XScrollAreaCollection={label:'Scroll',orientation:'both',slotProps:{viewport:{className:'viewport'}}};
type XSplitterCollection=${framework === "react" ? "ComponentProps<typeof CollectionSplitter>" : "InstanceType<typeof CollectionSplitter>['$props']"};
const collectionSplitter:XSplitterCollection={label:'Pane',rootRef:node=>{const native:HTMLDivElement|null=node},slotProps:{resizeTrigger:{className:'handle'}}};
type XStepsCollection=${framework === "react" ? "ComponentProps<typeof CollectionSteps>" : "InstanceType<typeof CollectionSteps>['$props']"};
const collectionSteps:XStepsCollection={label:'Steps',items:[],slotProps:{item:{className:'step'}}};
type XTreeCollection=${framework === "react" ? "ComponentProps<typeof CollectionTree>" : "InstanceType<typeof CollectionTree>['$props']"};
const collectionTree:XTreeCollection={label:'Tree',items:[],rootProps:{id:'tree'},slotProps:{branchText:{className:'branch'}}};
// @ts-expect-error orientation remains a strict behavior contract
const scrollBad:XScrollAreaCollection={label:'Scroll',orientation:'diagonal'};
// @ts-expect-error recursive branch slot is not an event target
const treeBad:XTreeCollection={label:'Files',items:[],slotProps:{branchText:{role:'button'}}};
// @ts-expect-error native nav cannot receive a wrapper ref
const stepsBad:XStepsCollection={label:'Steps',items:[],rootRef:()=>{}};

type XFloatingPanelOverlay=${framework === "react" ? "ComponentProps<typeof OverlayFloatingPanel>" : "InstanceType<typeof OverlayFloatingPanel>['$props']"};
const overlayFloatingPanel:XFloatingPanelOverlay={trigger:'Float',title:'Title',rootProps:{id:'float'},slotProps:{dragTrigger:{className:'drag'}}};
type XHoverCardOverlay=${framework === "react" ? "ComponentProps<typeof OverlayHoverCard>" : "InstanceType<typeof OverlayHoverCard>['$props']"};
const overlayHoverCard:XHoverCardOverlay={label:'Profile',href:'#profile',description:'Description',slotProps:{trigger:{className:'link'}}};
type XMenuOverlay=${framework === "react" ? "ComponentProps<typeof OverlayMenu>" : "InstanceType<typeof OverlayMenu>['$props']"};
const overlayMenu:XMenuOverlay={trigger:'Actions',items:[],slotProps:{item:{className:'item'}}};
type XPopoverOverlay=${framework === "react" ? "ComponentProps<typeof OverlayPopover>" : "InstanceType<typeof OverlayPopover>['$props']"};
const overlayPopover:XPopoverOverlay={trigger:'Open',title:'Title',rootProps:{id:'popover'},slotProps:{content:{className:'panel'}}};
type XToastOverlay=${framework === "react" ? "ComponentProps<typeof OverlayToast>" : "InstanceType<typeof OverlayToast>['$props']"};
const overlayToast:XToastOverlay={controller:{show:()=>undefined,dismiss:()=>{}},slotProps:{title:{className:'title'}}};
type XTooltipOverlay=${framework === "react" ? "ComponentProps<typeof OverlayTooltip>" : "InstanceType<typeof OverlayTooltip>['$props']"};
const overlayTooltip:XTooltipOverlay={trigger:'Hint',text:'Text',rootProps:{id:'tooltip'},slotProps:{content:{className:'tip'}}};
type XTourOverlay=${framework === "react" ? "ComponentProps<typeof OverlayTour>" : "InstanceType<typeof OverlayTour>['$props']"};
const overlayTour:XTourOverlay={label:'Tour',steps:[],slotProps:{nextTrigger:{className:'next'}}};
// @ts-expect-error native anchor is not a div wrapper
const hoverRef:XHoverCardOverlay={label:'Profile',href:'#x',description:'Text',rootRef:()=>{}};
// @ts-expect-error no arbitrary event override on close slot
const popoverHandler:XPopoverOverlay={trigger:'Open',title:'Title',slotProps:{closeTrigger:{onClick:()=>{}}}};
// @ts-expect-error root ref is not native dialog ref
const tourRef:XTourOverlay={label:'Tour',steps:[],rootRef:(node:HTMLDialogElement|null)=>{}};

type XClipboardFinal=${framework === "react" ? "ComponentProps<typeof FinalClipboard>" : "InstanceType<typeof FinalClipboard>['$props']"};
const finalClipboard:XClipboardFinal={label:'Copy',value:'sample',rootProps:{id:'copy'},slotProps:{input:{className:'value'}}};
type XColorPickerFinal=${framework === "react" ? "ComponentProps<typeof FinalColorPicker>" : "InstanceType<typeof FinalColorPicker>['$props']"};
const finalColorPicker:XColorPickerFinal={label:'Color',defaultValue:'#112233',slotProps:{swatchTrigger:{className:'swatch'}}};
type XEditFinal=${framework === "react" ? "ComponentProps<typeof FinalEdit>" : "InstanceType<typeof FinalEdit>['$props']"};
const finalEdit:XEditFinal={label:'Edit',slotProps:{submitTrigger:{className:'save'}}};
type XQRCodeFinal=${framework === "react" ? "ComponentProps<typeof FinalQRCode>" : "InstanceType<typeof FinalQRCode>['$props']"};
const finalQRCode:XQRCodeFinal={label:'QR',value:'test',size:128,slotProps:{frame:{className:'svg'}}};
type XSignatureFinal=${framework === "react" ? "ComponentProps<typeof FinalSignature>" : "InstanceType<typeof FinalSignature>['$props']"};
const finalSignature:XSignatureFinal={label:'Draw',slotProps:{segmentPath:{className:'stroke'}}};
type XTimerFinal=${framework === "react" ? "ComponentProps<typeof FinalTimer>" : "InstanceType<typeof FinalTimer>['$props']"};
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
// @ts-expect-error required label
const missing:C={};
// @ts-expect-error checked is boolean
const wrongChecked:C={label:'Consent',checked:'true'};
// @ts-expect-error checkbox callback payload boolean, not DOM Event
const wrongCallback:C={label:'Consent',onCheckedChange(value:Event){}};
// @ts-expect-error select value is string, not array
const wrongValue:S={label:'Plan',options,value:['a']};
// @ts-expect-error required is boolean
const wrongRequired:S={label:'Plan',options,required:'true'};
// @ts-expect-error error is string
const wrongError:C={label:'Consent',error:true};
// @ts-expect-error select callback string
const wrongSelectCallback:S={label:'Plan',options,onValueChange(value:number){}};
// @ts-expect-error option value is string
const wrongOption:S={label:'Plan',options:[{label:'A',value:1}]};
// @ts-expect-error option label required
const missingOptionLabel:S={label:'Plan',options:[{value:'a'}]};
// @ts-expect-error title required
const missingTitle:D={trigger:'Open'};
// @ts-expect-error open boolean
const wrongOpen:D={trigger:'Open',title:'Title',open:'true'};
// @ts-expect-error open callback boolean
const wrongOpenCallback:D={trigger:'Open',title:'Title',onOpenChange(value:string){}};
`
  contract +=
    overlayTypeCases(framework, importPath) +
    overlayWorkflowTypeCases(framework, importPath) +
    specializedTypeCases(framework, importPath) +
    finalControlTypeCases(framework, importPath)
  await writeFile(join(cwd, "contract.ts"), contract)
  if (framework === "react")
    await writeFile(
      join(cwd, "positive.tsx"),
      `import {Checkbox,Select,Dialog} from '${importPath}';export const sample=<><Checkbox label="Consent"/><Checkbox label="Consent" checked required error="Required" onCheckedChange={value=>{const boolean:boolean=value}}/><Select label="Plan" options={[{value:'a',label:'A'}]} onValueChange={value=>{const string:string=value}}/><Dialog trigger="Open" title="Title" open={false} onOpenChange={value=>{const boolean:boolean=value}}><p>Body</p></Dialog></>`,
    )
  else
    await writeFile(
      join(cwd, "positive.vue"),
      `<script setup lang="ts">import {ref} from 'vue';import {Checkbox,Select,Dialog} from '${importPath}';const checked=ref(false),value=ref(''),open=ref(false);function boolean(v:boolean){};function string(v:string){}</script><template><Checkbox label="Consent"/><Checkbox label="Consent" v-model:checked="checked" required error="Required" @checked-change="boolean"/><Select label="Plan" :options="[{value:'a',label:'A'}]" v-model:value="value" @value-change="string"/><Dialog trigger="Open" title="Title" v-model:open="open" @open-change="boolean"><p>Body</p></Dialog></template>`,
    )
  const command =
    framework === "react"
      ? "node_modules/typescript/bin/tsc"
      : "node_modules/vue-tsc/bin/vue-tsc.js"
  try {
    await writeFile(
      join(cwd, "check.log"),
      run(process.execPath, [command, "--noEmit"], cwd),
    )
    console.log(framework, "PASS")
  } catch (error) {
    await writeFile(join(cwd, "check.log"), error.stdout ?? String(error))
    throw error
  }
  const expectedLines = contract
    .split("\n")
    .flatMap((line, index) =>
      line.includes("@ts-expect-error") ? [index + 2] : [],
    )
  assert.equal(expectedLines.length, 81)
  await writeFile(
    join(cwd, "contract.ts"),
    contract.replaceAll("@ts-expect-error", "negative case"),
  )
  let negative = ""
  try {
    run(process.execPath, [command, "--noEmit"], cwd)
    assert.fail("Invalid contracts unexpectedly compiled")
  } catch (error) {
    if (error.code === "ERR_ASSERTION") throw error
    negative = error.stdout ?? ""
  }
  await writeFile(join(cwd, "contract-negative.log"), negative)
  assert.deepEqual(
    [...negative.matchAll(/contract\.ts\((\d+),\d+\): error TS/g)].map(
      (match) => Number(match[1]),
    ),
    expectedLines,
    negative,
  )
  assert.equal((negative.match(/error TS/g) || []).length, 81, negative)
  await writeFile(join(cwd, "contract.ts"), contract)
  console.log(
    framework,
    "PASS exact 81 negative diagnostic locations and packed exports",
  )
  if (framework === "vue") {
    await writeFile(
      join(cwd, "negative.vue"),
      `<script setup lang="ts">import {Checkbox,Select,Dialog} from '${importPath}';function bad(v:number){}</script>
<template>
<Checkbox label="Consent" checked="true"/>
<Select label="Plan" :options="[]" @value-change="bad"/>
<Dialog trigger="Open"/>
</template>`,
    )
    await writeFile(
      join(cwd, "negative.config.json"),
      JSON.stringify({ ...base, include: ["negative.vue"] }),
    )
    let diagnostic = ""
    try {
      run(
        process.execPath,
        [command, "--noEmit", "-p", "negative.config.json"],
        cwd,
      )
      assert.fail("Invalid Vue template unexpectedly compiled")
    } catch (error) {
      if (error.code === "ERR_ASSERTION") throw error
      diagnostic = error.stdout ?? ""
    }
    await writeFile(join(cwd, "negative.log"), diagnostic)
    const lines = diagnostic
      .split("\n")
      .filter((line) => /^negative\.vue\(/.test(line))
    assert.equal(lines.length, 3, diagnostic)
    for (const line of [3, 4, 5])
      assert.ok(
        lines.some((text) => text.startsWith(`negative.vue(${line},`)),
        diagnostic,
      )
    assert.ok(
      lines.every((text) => /error TS(?:2322|2345):/.test(text)),
      diagnostic,
    )
  }
  const versions = {}
  for (const name of [
    framework === "react" ? "react" : "vue",
    "typescript",
    ...(framework === "vue" ? ["vue-tsc"] : []),
  ])
    versions[name] = JSON.parse(
      await readFile(join(cwd, "node_modules", name, "package.json"), "utf8"),
    ).version
  await writeFile(join(cwd, "versions.json"), JSON.stringify(versions, null, 2))
}
