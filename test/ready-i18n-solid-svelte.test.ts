// Required text validation and DOM naming-source references, not a browser AX tree.
import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, rm } from "node:fs/promises"
import { execFileSync } from "node:child_process"
import { fileURLToPath, pathToFileURL } from "node:url"
import { join } from "node:path"
const root = fileURLToPath(new URL("../", import.meta.url))
if (process.argv[2] === "--worker") {
  const { Window } = await import("happy-dom")
  const win = new Window({ url: "http://localhost/" })
  for (const key of Object.getOwnPropertyNames(win))
    if (
      ["window", "document", "navigator"].includes(key) ||
      /^(HTML.*Element|SVG.*Element|Document|Text|Comment|DocumentType|ShadowRoot|CSS.*|Node.*|Element|Event|CustomEvent|MouseEvent|PointerEvent|KeyboardEvent|InputEvent|MutationObserver|ResizeObserver|IntersectionObserver)$/.test(
        key,
      )
    ) {
      try {
        Object.defineProperty(globalThis, key, {
          configurable: true,
          writable: true,
          value: win[key],
        })
      } catch {}
    }
  for (const key of [
    "getComputedStyle",
    "requestAnimationFrame",
    "cancelAnimationFrame",
  ])
    globalThis[key] = win[key].bind(win)
  globalThis.window = win
  globalThis.document = win.document
  const { run, invalidRun } = await import(pathToFileURL(process.argv[3]))
  const pause = () => new Promise((r) => setTimeout(r, 100))
  const roots = [],
    apis = [],
    changes = []
  for (let i = 0; i < 2; i++) {
    const root = document.createElement("form")
    document.body.append(root)
    roots.push(root)
    apis.push(run(root, (event) => changes.push(event)))
  }
  await pause()
  const readRefs = (node, attr) => {
    const ids = (node.getAttribute(attr) || "").split(/\s+/).filter(Boolean)
    return ids.map((id) => {
      const match = document.getElementById(id)
      assert.ok(match, "Reference resolves " + id)
      assert.ok(
        node.closest("form").contains(match),
        "Reference stays in instance",
      )
      return { id, text: match.textContent }
    })
  }
  const capture = (phase) => {
    const ids = [...document.querySelectorAll("[id]")].map((n) => n.id)
    assert.equal(
      new Set(ids).size,
      ids.length,
      "IDs unique across repeated instances",
    )
    const result = roots.map((root) =>
      [
        ...root.querySelectorAll(
          "input,select,[data-scope=select][data-part=trigger]",
        ),
      ].map((node) => ({
        tag: node.tagName,
        names: readRefs(node, "aria-labelledby"),
        descriptions: readRefs(node, "aria-describedby"),
      })),
    )
    const dialog = roots.map((root) => ({
      trigger: root.querySelector("[data-scope=dialog][data-part=trigger]")
        .textContent,
      title: readRefs(
        root.querySelector("[data-scope=dialog][data-part=content]"),
        "aria-labelledby",
      ),
    }))
    for (let i = 0; i < dialog.length; i++) {
      assert.equal(
        dialog[i].trigger,
        result[i][0].names[0].text,
        "Dialog trigger preserves supplied text",
      )
      assert.equal(
        dialog[i].title[0].text,
        result[i][0].names[0].text,
        "Dialog title naming source updates",
      )
    }
    return result
  }
  const initial = capture("initial")
  for (const instance of initial)
    for (const node of instance)
      assert.deepEqual(
        node.descriptions.map((r) => r.text),
        ["Field help", "Initial error"],
      )
  apis[0].configure({ label: "  Updated label  " })
  await pause()
  const changed = capture("updated")
  for (let i = 0; i < initial[0].length; i++) {
    assert.deepEqual(
      initial[0][i].names.map((r) => r.id),
      changed[0][i].names.map((r) => r.id),
    )
    assert.equal(
      changed[0][i].names.map((r) => r.text).join(" "),
      "  Updated label  ",
    )
  }
  assert.deepEqual(changed[1], initial[1], "Other instance unchanged")
  apis[0].configure({ error: "" })
  await pause()
  const cleared = capture("error-cleared")
  for (const node of cleared[0])
    assert.deepEqual(
      node.descriptions.map((r) => r.text),
      ["Field help"],
    )
  apis[0].configure({ value: "" })
  await pause()
  assert.equal(roots[0].querySelector("[data-part=value-text]").textContent, "")
  const emptyPlaceholder = capture("empty-placeholder")
  assert.equal(
    emptyPlaceholder[0]
      .find((n) => n.tag === "BUTTON")
      .names.map((r) => r.text)
      .join(" "),
    "  Updated label  ",
  )

  apis[0].configure({ placeholder: "请选择" })
  await pause()
  assert.equal(
    roots[0].querySelector("[data-part=value-text]").textContent,
    "请选择",
  )
  const selectTrigger = () =>
    roots[0].querySelector("[data-scope=select][data-part=trigger]")
  const native = () => roots[0].querySelector("select")
  const close = () =>
    roots[0].querySelector("[data-scope=dialog][data-part=close-trigger]")
  assert.equal(close().textContent, "Close")
  apis[0].configure({ options: [], error: "Empty field error" })
  await pause()
  const empty = roots[0].querySelector(".rd-empty")
  assert.equal(empty.textContent, "No options available")
  for (const n of [native(), selectTrigger()])
    assert.ok(
      n.getAttribute("aria-describedby").split(/\s+/).includes(empty.id),
    )
  assert.deepEqual(
    [...native().options].map((o) => o.value),
    [""],
  )
  assert.equal(roots[0].querySelectorAll("[data-part=item]").length, 0)

  // Synthetic key events exercise primitive handlers only, not browser default activation.
  selectTrigger().click()
  await pause()
  assert.equal(selectTrigger().getAttribute("aria-expanded"), "true")
  const content = () =>
    roots[0].querySelector("[data-scope=select][data-part=content]")
  const key = async (key) => {
    content().dispatchEvent(
      new win.KeyboardEvent("keydown", {
        key,
        bubbles: true,
        cancelable: true,
      }),
    )
    await pause()
  }
  for (const pressed of ["ArrowDown", "ArrowUp", "Home", "End", "Enter"]) {
    await key(pressed)
    assert.deepEqual(
      changes,
      [],
      "Empty " + pressed + " cannot propose a value",
    )
    assert.equal(native().value, "")
    assert.deepEqual(
      [...new win.FormData(roots[0])],
      [
        ["check", "on"],
        ["choice", ""],
      ],
    )
    assert.equal(
      roots[0].querySelector("[data-part=value-text]").textContent,
      "请选择",
    )
    for (const node of [selectTrigger(), content()]) {
      const active = node.getAttribute("aria-activedescendant")
      assert.ok(!active, "Empty collection has no active descendant: " + active)
    }
    assert.equal(roots[0].querySelectorAll("[data-part=item]").length, 0)
  }
  await key("Escape")
  assert.equal(
    selectTrigger().getAttribute("aria-expanded"),
    "false",
    "Escape closes empty Select",
  )
  apis[0].configure({ emptyMessage: "  没有选项  ", closeLabel: "  关闭  " })
  await pause()
  assert.equal(empty.textContent, "  没有选项  ")
  assert.equal(close().textContent, "  关闭  ")
  assert.strictEqual(roots[0].querySelector(".rd-empty"), empty)
  roots[0].querySelector("[data-scope=dialog][data-part=trigger]").click()
  await pause()
  assert.equal(
    roots[0]
      .querySelector("[data-scope=dialog][data-part=content]")
      .getAttribute("data-state"),
    "open",
  )
  close().click()
  await pause()
  assert.equal(
    roots[0]
      .querySelector("[data-scope=dialog][data-part=content]")
      .getAttribute("data-state"),
    "closed",
  )
  apis[0].configure({ options: [{ label: "A", value: "a" }] })
  await pause()
  assert.equal(roots[0].querySelector(".rd-empty"), null)
  for (const n of [native(), selectTrigger()]) {
    assert.ok(
      !(n.getAttribute("aria-describedby") || "")
        .split(/\s+/)
        .includes(empty.id),
    )
    assert.deepEqual(
      readRefs(n, "aria-describedby").map((r) => r.text),
      ["Field help", "Empty field error"],
    )
  }
  assert.deepEqual(
    changes,
    [],
    "Localization/options replacement creates no value callbacks",
  )
  for (const component of ["Select", "Dialog"])
    for (const prop of component === "Dialog"
      ? ["closeLabel"]
      : ["emptyMessage"])
      for (const invalid of ["", " \t\n "])
        for (const dynamic of [false, true]) {
          const target = document.createElement("div")
          document.body.append(target)
          const errors = []
          let api
          try {
            api = invalidRun(
              target,
              component,
              prop,
              dynamic ? "Valid name" : invalid,
              (e) => errors.push(e),
            )
          } catch (e) {
            errors.push(e)
          }
          await pause()
          if (dynamic) {
            assert.deepEqual(errors, [])
            try {
              api.update(invalid)
            } catch (e) {
              errors.push(e)
            }
            await pause()
          }
          assert.ok(
            errors.some(
              (e) =>
                e.message ===
                `Ready ${component}: ${prop} must contain non-whitespace text.`,
            ),
            `${component}.${prop} dynamic=${dynamic}: ${errors.map((e) => e.message)}`,
          )
          if (api) await api.cleanup()
          target.remove()
        }
  for (const api of apis) await api.cleanup()
  await win.happyDOM.close()
  console.log("PASS label/description regression (not browser AX tree)")
} else
  for (const framework of ["solid", "svelte"])
    test(
      `Ready ${framework} localized dialog close and empty collection descriptions`,
      { timeout: 120000 },
      async () => {
        const folder = await mkdtemp(join(root, "node_modules/.ready-native-"))
        try {
          const { build } = await import("vite")
          let plugin, code
          if (framework === "solid") {
            plugin = (await import("vite-plugin-solid")).default()
            code = `import {render} from 'solid-js/web';import {createComponent,createSignal} from 'solid-js';import {Field} from '@destyler-kit/solid';import {Checkbox,Select,Dialog} from '${root}artifacts/ready-source/solid';export function run(target,change){const [disabled,set]=createSignal(false);const [fieldState,setField]=createSignal({required:false,invalid:false});const [state,update]=createSignal({label:'Shared label',checked:true,value:'b',required:true,error:'Initial error'});const wrap=child=>createComponent(Field.Root,{get required(){return fieldState().required},get invalid(){return fieldState().invalid},get disabled(){return fieldState().disabled},get children(){return [child(),createComponent(Field.HelperText,{children:'Field help'})]}});const cleanup=render(()=>[wrap(()=>createComponent(Checkbox,{get label(){return state().label},name:'check',get checked(){return state().checked},get required(){return state().required},get error(){return state().error},get disabled(){return disabled()},onCheckedChange:v=>change(['check',v])})),wrap(()=>createComponent(Select,{get label(){return state().label},get placeholder(){return state().placeholder??''},name:'choice',get value(){return state().value},get required(){return state().required},get error(){return state().error},get options(){return state().options??[{label:'A',value:'a'},{label:'B',value:'b'}]},get emptyMessage(){return state().emptyMessage},get disabled(){return disabled()},onValueChange:v=>change(['choice',v])})),createComponent(Dialog,{get closeLabel(){return state().closeLabel},description:'',get title(){return state().label},get trigger(){return state().label}})],target);return{field:setField,disabled:set,configure:patch=>update(v=>({...v,...patch})),cleanup}}`
          } else {
            plugin = (await import("@sveltejs/vite-plugin-svelte")).svelte({
              configFile: false,
            })
            await writeFile(
              join(folder, "Fixture.svelte"),
              `<script>import {Field} from '@destyler-kit/svelte/field';import {Checkbox,Select,Dialog} from '${root}artifacts/ready-source/svelte';let {change}=$props();let fieldRequired=$state(false),fieldInvalid=$state(false),fieldDisabled=$state(undefined);export function field(p){fieldRequired=p.required;fieldInvalid=p.invalid;fieldDisabled=p.disabled}let placeholder=$state('');let options=$state([{label:'A',value:'a'},{label:'B',value:'b'}]),emptyMessage=$state(undefined),closeLabel=$state(undefined);let label=$state('Shared label'),disabled=$state(false),checked=$state(true),value=$state('b'),required=$state(true),error=$state('Initial error');export function set(v){disabled=v}export function configure(p){if('placeholder'in p)placeholder=p.placeholder;if('options'in p)options=p.options;if('emptyMessage'in p)emptyMessage=p.emptyMessage;if('closeLabel'in p)closeLabel=p.closeLabel;if('label'in p)label=p.label;if('checked'in p)checked=p.checked;if('value'in p)value=p.value;if('required'in p)required=p.required;if('error'in p)error=p.error}</script><Field.Root disabled={fieldDisabled} required={fieldRequired} invalid={fieldInvalid}><Checkbox {label} name="check" {checked} {required} {error} {disabled} onCheckedChange={v=>change(['check',v])}/><Field.HelperText>Field help</Field.HelperText></Field.Root><Field.Root disabled={fieldDisabled} required={fieldRequired} invalid={fieldInvalid}><Select {placeholder} {label} name="choice" {value} {required} {error} {disabled} {options} {emptyMessage} onValueChange={v=>change(['choice',v])}/><Field.HelperText>Field help</Field.HelperText></Field.Root><Dialog {closeLabel} description="" title={label} trigger={label}/>`,
            )
            code = `import {mount,unmount} from 'svelte';import Fixture from './Fixture.svelte';export function run(target,change){const app=mount(Fixture,{target,props:{change}});return{field:app.field,disabled:app.set,configure:app.configure,cleanup:()=>unmount(app)}}`
          }
          if (framework === "solid")
            code += `;import {ErrorBoundary} from 'solid-js';export function invalidRun(target,component,prop,initial,error){const [value,update]=createSignal(initial);const Component={Checkbox,Select,Dialog}[component];const cleanup=render(()=>createComponent(ErrorBoundary,{fallback:e=>{error(e);return null},get children(){return createComponent(Component,{get emptyMessage(){return prop==='emptyMessage'?value():'Empty'},get closeLabel(){return prop==='closeLabel'?value():'Close'},get label(){return prop==='label'?value():'Label'},get title(){return prop==='title'?value():'Title'},get trigger(){return prop==='trigger'?value():'Open'},description:'',placeholder:'',options:[{label:'A',value:'a'}]})}}),target);return{update,cleanup}}`
          else {
            await writeFile(
              join(folder, "Invalid.svelte"),
              `<script>import {Checkbox,Select,Dialog} from '${root}artifacts/ready-source/svelte';let {component,prop,initial,error}=$props();let value=$state(initial);const Component={Checkbox,Select,Dialog}[component];export function update(v){value=v}</script><svelte:boundary onerror={error}><Component emptyMessage={prop==='emptyMessage'?value:'Empty'} closeLabel={prop==='closeLabel'?value:'Close'} label={prop==='label'?value:'Label'} title={prop==='title'?value:'Title'} trigger={prop==='trigger'?value:'Open'} description="" placeholder="" options={[{label:'A',value:'a'}]}/></svelte:boundary>`,
            )
            code += `;import Invalid from './Invalid.svelte';export function invalidRun(target,component,prop,initial,error){const app=mount(Invalid,{target,props:{component,prop,initial,error}});return{update:app.update,cleanup:()=>unmount(app)}}`
          }
          const entry = join(folder, "entry.mjs")
          await writeFile(entry, code)
          await build({
            root,
            configFile: false,
            logLevel: "error",
            plugins: [plugin],
            build: {
              outDir: join(folder, "out"),
              minify: false,
              lib: { entry, formats: ["es"], fileName: () => "client.mjs" },
            },
          })
          const result = execFileSync(
            process.execPath,
            [
              fileURLToPath(import.meta.url),
              "--worker",
              join(folder, "out/client.mjs"),
            ],
            { cwd: root, encoding: "utf8", timeout: 30000 },
          )
          console.log(framework, result)
          assert.match(result, /PASS label/)
        } finally {
          await rm(folder, { recursive: true, force: true })
        }
      },
    )
