// Real adapters in simulated DOM: keyboard state, not layout/scroll or browser acceptance.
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
  globalThis.FormData = win.FormData
  const { run } = await import(pathToFileURL(process.argv[3]))
  const target = document.createElement("section")
  target.setAttribute("data-rd-theme", process.argv[4])
  document.body.append(target)
  const calls = [],
    submissions = []
  const cleanup = run(
    target,
    (key, value) => calls.push([key, value]),
    (data) => submissions.push(data),
  )
  const eventually = async (fn) => {
    const deadline = Date.now() + 2000
    for (;;) {
      try {
        fn()
        return
      } catch (e) {
        if (Date.now() > deadline) throw e
        await new Promise((r) => setTimeout(r, 10))
      }
    }
  }
  const part = (scope, name) =>
    target.querySelector(`[data-scope="${scope}"][data-part="${name}"]`)
  const form = () => target.querySelector("form"),
    input = () => target.querySelector("input"),
    select = () => target.querySelector("select")
  const data = () => [...new win.FormData(form())]
  const state = (checked, value) => {
    assert.equal(input().checked, checked)
    assert.equal(
      part("checkbox", "control").dataset.state,
      checked ? "checked" : "unchecked",
    )
    assert.equal(select().value, value)
    assert.equal(
      part("select", "value-text").textContent,
      value === "b" ? "Beta" : "Choose an option",
    )
    assert.deepEqual(data(), [
      ...(checked ? [["agree", "on"]] : []),
      ["choice", value],
    ])
  }
  await eventually(() => {
    state(false, "")
    assert.ok(input().validity.customError)
    assert.ok(select().validity.customError)
  })
  assert.equal(part("dialog", "content").dataset.state, "closed")
  part("dialog", "trigger").click()
  await eventually(() =>
    assert.equal(part("dialog", "content").dataset.state, "open"),
  )
  assert.ok(part("dialog", "content").contains(form()))
  assert.equal(form().closest("[data-rd-theme]"), target)
  // Explicit event drives the app handler; this does not prove browser submit-button default activation.
  const submit = () =>
    form().dispatchEvent(
      new win.Event("submit", { bubbles: true, cancelable: true }),
    )
  submit()
  assert.deepEqual(submissions, [])
  for (const n of [input(), select()]) {
    assert.equal(n.required, true)
    const refs = (n.getAttribute("aria-describedby") || "")
      .split(/\s+/)
      .filter(Boolean)
    assert.ok(
      refs.some(
        (id) => document.getElementById(id)?.textContent === "Resolve error",
      ),
    )
  }
  target.querySelector("[data-clear]").click()
  await eventually(() => {
    for (const n of [input(), select()]) {
      assert.equal(n.validity.customError, false)
      assert.equal(n.required, true)
      assert.equal(n.validity.valueMissing, true)
      assert.equal(n.getAttribute("aria-describedby"), null)
    }
  })
  submit()
  assert.deepEqual(submissions, [])
  input().click()
  await eventually(() => state(true, ""))
  part("select", "trigger").click()
  await eventually(() =>
    assert.equal(
      part("select", "trigger").getAttribute("aria-expanded"),
      "true",
    ),
  )
  target.querySelector("[data-part=item][data-value=b]").click()
  await eventually(() => {
    state(true, "b")
    assert.equal(
      part("select", "trigger").getAttribute("aria-expanded"),
      "false",
    )
    assert.equal(form().checkValidity(), true)
  })
  submit()
  assert.deepEqual(submissions, [
    [
      ["agree", "on"],
      ["choice", "b"],
    ],
  ])
  part("dialog", "close-trigger").click()
  await eventually(() =>
    assert.equal(part("dialog", "content").dataset.state, "closed"),
  )
  state(true, "b")
  part("dialog", "trigger").click()
  await eventually(() =>
    assert.equal(part("dialog", "content").dataset.state, "open"),
  )
  state(true, "b")
  assert.deepEqual(
    calls.filter(([k]) => k === "open"),
    [
      ["open", true],
      ["open", false],
      ["open", true],
    ],
  )
  form().reset()
  await eventually(() => {
    state(false, "")
    assert.equal(input().validity.valueMissing, true)
    assert.equal(select().validity.valueMissing, true)
  })
  assert.deepEqual(
    calls.filter(([k]) => k === "check"),
    [
      ["check", true],
      ["check", false],
    ],
  )
  assert.deepEqual(
    calls.filter(([k]) => k === "choice"),
    [
      ["choice", "b"],
      ["choice", ""],
    ],
  )
  const count = calls.length
  form().reset()
  await new Promise((r) => setTimeout(r, 100))
  state(false, "")
  assert.equal(
    calls.length,
    count,
    "Pristine reset creates no duplicate callback",
  )
  submit()
  assert.equal(submissions.length, 1)
  part("dialog", "close-trigger").click()
  await eventually(() =>
    assert.equal(part("dialog", "content").dataset.state, "closed"),
  )
  await cleanup()
  assert.equal(target.children.length, 0)
  await win.happyDOM.close()
  console.log(
    "PASS composed controlled form; simulated DOM, not browser submission",
  )
} else
  for (const framework of ["solid", "svelte"])
    test(
      `Ready ${framework} composed controlled dialog form`,
      { timeout: 120000 },
      async () => {
        const folder = await mkdtemp(
          join(root, "node_modules/.ready-form-flow-"),
        )
        try {
          const { build } = await import("vite")
          let plugin, code
          if (framework === "solid") {
            plugin = (await import("vite-plugin-solid")).default()
            code = `import {render} from 'solid-js/web';import {createSignal} from 'solid-js';import {Checkbox,Select,Dialog} from '${root}artifacts/ready-source/solid';export function run(target,change,submitted){const [checked,setChecked]=createSignal(false),[value,setValue]=createSignal(''),[open,setOpen]=createSignal(false),[error,setError]=createSignal('Resolve error');return render(()=><Dialog trigger="Open" title="Form" open={open()} onOpenChange={v=>{change('open',v);setOpen(v)}}><form onSubmit={e=>{e.preventDefault();if(e.currentTarget.checkValidity())submitted([...new FormData(e.currentTarget)])}}><Checkbox label="Agree" name="agree" required error={error()} checked={checked()} onCheckedChange={v=>{change('check',v);setChecked(v)}}/><Select label="Choice" name="choice" required error={error()} value={value()} options={[{label:'Alpha',value:'a'},{label:'Beta',value:'b'}]} onValueChange={v=>{change('choice',v);setValue(v)}}/><button type="button" data-clear onClick={()=>setError('')}>Clear errors</button><button type="submit">Submit</button></form></Dialog>,target)}`
          } else {
            plugin = (await import("@sveltejs/vite-plugin-svelte")).svelte({
              configFile: false,
            })
            await writeFile(
              join(folder, "Fixture.svelte"),
              `<script>import {Checkbox,Select,Dialog} from '${root}artifacts/ready-source/svelte';let {change,submitted}=$props();let checked=$state(false),value=$state(''),open=$state(false),error=$state('Resolve error')</script><Dialog trigger="Open" title="Form" {open} onOpenChange={v=>{change('open',v);open=v}}><form onsubmit={e=>{e.preventDefault();if(e.currentTarget.checkValidity())submitted([...new FormData(e.currentTarget)])}}><Checkbox label="Agree" name="agree" required {error} {checked} onCheckedChange={v=>{change('check',v);checked=v}}/><Select label="Choice" name="choice" required {error} {value} options={[{label:'Alpha',value:'a'},{label:'Beta',value:'b'}]} onValueChange={v=>{change('choice',v);value=v}}/><button type="button" data-clear onclick={()=>error=''}>Clear errors</button><button type="submit">Submit</button></form></Dialog>`,
            )
            code = `import {mount,unmount} from 'svelte';import Fixture from './Fixture.svelte';export function run(target,change,submitted){const app=mount(Fixture,{target,props:{change,submitted}});return()=>unmount(app)}`
          }
          const entry = join(
            folder,
            framework === "solid" ? "entry.tsx" : "entry.mjs",
          )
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
          for (const theme of ["default", "midnight"])
            console.log(
              framework,
              theme,
              execFileSync(
                process.execPath,
                [
                  fileURLToPath(import.meta.url),
                  "--worker",
                  join(folder, "out/client.mjs"),
                  theme,
                ],
                { cwd: root, encoding: "utf8", timeout: 30000 },
              ),
            )
        } finally {
          await rm(folder, { recursive: true, force: true })
        }
      },
    )
