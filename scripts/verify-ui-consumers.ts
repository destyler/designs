// Verify actual separately named local archives; never resolve an old public UI package.
import { readyComponentNames } from "./ready-component-names.ts"
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import {
  mkdir,
  mkdtemp,
  readFile,
  readdir,
  writeFile,
  rm,
} from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
const root = fileURLToPath(new URL("../", import.meta.url))
const preset = process.argv[2]?.replace(/^--preset=/, "") ?? "shadcn"
if (!["shadcn", "element-plus"].includes(preset))
  throw Error("Expected --preset=shadcn or --preset=element-plus")
const selectedStyles = ["@destyler-ui/system", "@destyler-ui/preset-" + preset]
const packages = JSON.parse(
  await readFile(join(root, "artifacts/ui-packages/results.json"), "utf8"),
)
execFileSync("npm", ["run", "pack:system"], { cwd: root, stdio: "inherit" })
const stylePackages = JSON.parse(
  await readFile(join(root, "artifacts/system-packages/results.json"), "utf8"),
)
const target = await mkdtemp("/tmp/destyler-ui-consumers-" + preset + "-")
console.log("UI consumer evidence:", target)
await writeFile(
  join(
    root,
    preset === "shadcn"
      ? "artifacts/ui-consumer-evidence.txt"
      : "artifacts/ui-consumer-element-plus-evidence.txt",
  ),
  target + "\n",
)
const results = []
const run = (command, args, cwd) =>
  execFileSync(command, args, {
    cwd,
    encoding: "utf8",
    timeout: 180000,
    maxBuffer: 16 * 1024 * 1024,
    env: { ...process.env, NODE_PATH: "" },
  })
for (const pack of packages) {
  const { framework, name, archive, integrity } = pack,
    cwd = join(target, framework)
  await mkdir(cwd)
  run(
    process.execPath,
    [
      join(root, "scripts/create-ready-consumer.ts"),
      framework,
      cwd,
      archive,
      "--ui",
      "--preset=" + preset,
    ],
    root,
  )
  const verifyLock = async () => {
    const lock = JSON.parse(
      await readFile(join(cwd, "package-lock.json"), "utf8"),
    )
    const pkg = lock.packages[`node_modules/${name}`]
    assert.equal(pkg.integrity, integrity)
    assert.match(pkg.resolved, /^file:/)
    assert.deepEqual(
      Object.keys(lock.packages)
        .filter((k) => k.includes("node_modules/@destyler-ui/"))
        .sort(),
      [
        `node_modules/${name}`,
        ...selectedStyles.map((style) => "node_modules/" + style),
      ].sort(),
    )
    for (const name of selectedStyles) {
      const style = stylePackages.find((style) => style.name === name)
      assert.ok(style, name + " missing from packed style inventory")
      const installed = lock.packages["node_modules/" + name]
      assert.ok(installed, name + " missing from consumer lockfile")
      assert.equal(installed.integrity, style.integrity)
      assert.match(installed.resolved, /^file:/)
    }
    const kit = lock.packages[`node_modules/@destyler-kit/${framework}`]
    assert.equal(kit.version, "0.0.12")
    assert.match(kit.resolved, /^https:\/\/registry\.npmjs\.org\//)
    assert.deepEqual(
      Object.keys(lock.packages).filter((k) =>
        k.includes("node_modules/@destyler-kit/"),
      ),
      [`node_modules/@destyler-kit/${framework}`],
    )
    const core = Object.entries(lock.packages).filter(([k]) =>
      k.includes("node_modules/@destyler/"),
    )
    assert.equal(core.length, 69)
    assert.ok(core.every(([, v]) => v.version === "0.3.10"))
    return lock
  }
  const flags = [
    "--ignore-scripts",
    "--engine-strict",
    "--strict-peer-deps",
    "--no-audit",
    "--no-fund",
  ]
  await writeFile(
    join(cwd, "install.log"),
    run("npm", ["install", ...flags], cwd),
  )
  const lock = await verifyLock()
  await writeFile(join(cwd, "frozen.log"), run("npm", ["ci", ...flags], cwd))
  assert.deepEqual(await verifyLock(), lock)
  const componentProps =
    framework === "vue"
      ? "type Props<T extends abstract new (...args: never[]) => unknown> = InstanceType<T> extends {$props: infer P} ? P : never"
      : `import type {ComponentProps} from '${framework === "solid" ? "solid-js" : framework}'`
  const typeOf = (component: string) =>
    framework === "vue"
      ? `Props<typeof ${component}>`
      : `ComponentProps<typeof ${component}>`
  // Geometry-only families retain native dimensions; every other family has a finite size axis.
  const sizedFamilies = readyComponentNames.filter(
    (name) =>
      ![
        "AspectRatio",
        "QRCode",
        "ScrollArea",
        "Separator",
        "Splitter",
      ].includes(name),
  )
  const sizeContracts = sizedFamilies
    .map(
      (name) =>
        `const size${name}: Pick<${typeOf("UI." + name)}, "size"> = {size:"lg"};\n// @ts-expect-error unsupported size must remain a type error\nconst invalidSize${name}: Pick<${typeOf("UI." + name)}, "size"> = {size:"xl"};`,
    )
    .join("\n")
  await writeFile(
    join(cwd, "recipe-contract.ts"),
    `
import {Select,Checkbox,Switch,Dialog,RadioGroup,Slider,NumberInput,Combobox,Toggle,Progress,Collapsible} from '${name}'
import * as UI from '${name}'
import {Select as SubpathSelect} from '${name}/select'
${componentProps}
const select: ${typeOf("Select")} = {label:"Select",options:[],size:"sm",variant:"filled"}
const subpath: ${typeOf("SubpathSelect")} = select
const checkbox: ${typeOf("Checkbox")} = {label:"Check",size:"lg",variant:"outline"}
const toggle: ${typeOf("Switch")} = {label:"Switch",size:"sm"}
const dialog: ${typeOf("Dialog")} = {title:"Dialog",trigger:"Open",size:"lg"}
const radio: ${typeOf("RadioGroup")} = {label:"Radio",items:[],orientation:"horizontal",size:"lg"}
const slider: ${typeOf("Slider")} = {label:"Volume",orientation:"vertical",size:"sm"}
const number: ${typeOf("NumberInput")} = {label:"Quantity",size:"lg"}
const combo: ${typeOf("Combobox")} = {label:"Search",options:[],size:"sm"}
const toggleButton: ${typeOf("Toggle")} = {label:"Bold",size:"lg",variant:"solid"}
const progress: ${typeOf("Progress")} = {label:"Upload",value:40,size:"sm"}
const disclosure: ${typeOf("Collapsible")} = {trigger:"More",size:"lg"}
// @ts-expect-error Toggle has a finite variant contract
const invalidToggle: ${typeOf("Toggle")} = {label:"Bold",variant:"ghost"}
// @ts-expect-error size is a recipe token, not a native numeric size
const invalidProgress: ${typeOf("Progress")} = {label:"Upload",value:40,size:4}
// @ts-expect-error unsupported appearance
const invalidSelect: ${typeOf("Select")} = {label:"Select",options:[],variant:"solid"}
// @ts-expect-error unsupported native orientation
const invalidSlider: ${typeOf("Slider")} = {label:"Volume",orientation:"diagonal"}
// @ts-expect-error native numeric size is not a recipe size
const invalidCombo: ${typeOf("Combobox")} = {label:"Search",options:[],size:4}
${sizeContracts}
`,
  )
  // Test ordinary NodeNext TypeScript as well as the framework-native checker.
  await writeFile(
    join(cwd, "node-next.ts"),
    `
import {Checkbox,Select,Dialog} from '${name}'
import {Checkbox as SubpathCheckbox} from '${name}/checkbox'
import type {CheckboxProps,ReadyTriggerRefOptions,SelectProps as AggregatedSelectProps} from '${name}/types'
import type {SelectProps as RootSelectProps} from '${name}'
import type {SelectProps as SubpathSelectProps} from '${name}/select'
const rootSelect:RootSelectProps={label:'Workspace',description:'Choose your workspace',options:[{label:'Studio',value:'studio'}],value:'studio',onValueChange:next=>{const scalar:string=next;void scalar},size:'sm',slotProps:{trigger:{className:'workspace-trigger'}},triggerRef:node=>{const trigger:HTMLButtonElement|null=node;trigger?.focus()}}
const subpathSelect:SubpathSelectProps=rootSelect
const aggregateSelect:AggregatedSelectProps=subpathSelect
// @ts-expect-error public Select accepts one scalar, not a primitive collection value
const invalidSelect:RootSelectProps={...aggregateSelect,value:['studio']}
void [rootSelect,subpathSelect,aggregateSelect,invalidSelect]
const check:CheckboxProps={label:'Check',inputRef:node=>node?.focus()}
const focus:ReadyTriggerRefOptions={triggerRef:node=>node?.focus()}
${componentProps}
type C=${typeOf("Checkbox")}
const component:C={label:'Check',inputRef:node=>{const input:HTMLInputElement|null=node;input?.focus()}}
// @ts-expect-error wrong native target
const invalid:C={label:'Check',inputRef:(node:HTMLButtonElement|null)=>{}}
const subpath: ${typeOf("SubpathCheckbox")} = component
void [Checkbox,Select,Dialog,check,focus,component,invalid,subpath]
`,
  )
  await writeFile(
    join(cwd, "nodenext.log"),
    run(
      process.execPath,
      [
        "node_modules/typescript/bin/tsc",
        "--noEmit",
        "--strict",
        "--skipLibCheck",
        "--module",
        "NodeNext",
        "--moduleResolution",
        "NodeNext",
        "--target",
        "ES2022",
        "--lib",
        "ES2022,DOM,DOM.Iterable",
        ...(framework === "solid"
          ? ["--jsx", "preserve", "--jsxImportSource", "solid-js"]
          : []),
        "node-next.ts",
      ],
      cwd,
    ),
  )
  await writeFile(join(cwd, "types.log"), run("npm", ["run", "check"], cwd))
  await writeFile(join(cwd, "build.log"), run("npm", ["run", "build"], cwd))
  if (framework === "react" || framework === "vue") {
    const code =
      framework === "react"
        ? `import{createElement as h}from'react';import{renderToString}from'react-dom/server';import * as UI from '${name}';import {Select as DirectSelect} from '${name}/select';import assert from 'node:assert/strict';assert.equal(${JSON.stringify(readyComponentNames)}.length,47);for(const family of ${JSON.stringify(readyComponentNames)})assert.ok(UI[family],family+" missing");assert.equal(UI.Select,DirectSelect);for(const family of ${JSON.stringify(readyComponentNames)}){assert.equal(UI[family].Root,undefined,family+" leaks Root");assert.equal(UI[family+"Ready"],undefined,family+" leaks Ready alias");assert.equal(UI[family+"Root"],undefined,family+" leaks Root export");}assert.match(renderToString(h(DirectSelect,{label:'Workspace',options:[{label:'Studio',value:'studio'}],defaultValue:'studio'})),/Studio/);`
        : `import{h,createSSRApp}from'vue';import{renderToString}from'vue/server-renderer';import * as UI from '${name}';import {Select as DirectSelect} from '${name}/select';import assert from 'node:assert/strict';assert.equal(${JSON.stringify(readyComponentNames)}.length,47);for(const family of ${JSON.stringify(readyComponentNames)})assert.ok(UI[family],family+" missing");assert.equal(UI.Select,DirectSelect);assert.match(await renderToString(createSSRApp({render:()=>h(DirectSelect,{label:'Workspace',options:[{label:'Studio',value:'studio'}],defaultValue:'studio'})})),/Studio/);`
    await writeFile(join(cwd, "ssr.mjs"), code)
    await writeFile(
      join(cwd, "ssr.log"),
      run(process.execPath, ["ssr.mjs"], cwd),
    )
  } else
    await writeFile(
      join(cwd, "ssr.log"),
      run(
        process.execPath,
        [
          join(root, "scripts/verify-ready-compiler-ssr.ts"),
          cwd,
          framework,
          cwd,
          "--ui",
          preset,
        ],
        root,
      ),
    )
  results.push({
    preset,
    framework,
    name,
    integrity,
    install: "pass",
    frozen: "pass",
    types: "pass",
    nodeNext: "pass",
    build: "pass",
    ssr: "pass",
  })
  console.log(JSON.stringify(results.at(-1)))
  await writeFile(
    join(target, "results.json"),
    JSON.stringify(results, null, 2),
  )
}
