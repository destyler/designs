import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, rm, readFile } from "node:fs/promises"
import { fileURLToPath, pathToFileURL } from "node:url"
import { join } from "node:path"
import { execFileSync } from "node:child_process"
import ts from "typescript"
const source = await readFile(
  new URL(
    "../artifacts/ready-source/react/components/select/model.ts",
    import.meta.url,
  ),
  "utf8",
)
const { outputText } = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.ESNext,
    target: ts.ScriptTarget.ES2022,
  },
})
const { validateSelectOptions } = await import(
  "data:text/javascript;base64," + Buffer.from(outputText).toString("base64")
)
const root = fileURLToPath(new URL("../", import.meta.url))
const message =
  "Ready Select: option.value must not be empty; empty string is reserved for no selection."
const labelMessage =
  "Ready Select: option.label must contain non-whitespace text."
const duplicateMessage =
  'Ready Select: option.value must be unique; duplicate value "0".'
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
  const { run } = await import(pathToFileURL(process.argv[3]))
  const settle = () => new Promise((r) => setTimeout(r, 100))
  const valid = [
    { label: " Same label ", value: "0" },
    { label: " Same label ", value: " " },
  ]
  for (const mode of [
    "legal",
    "initial-empty",
    "initial-disabled",
    "dynamic-empty",
    "dynamic-disabled",
    "initial-duplicate",
    "initial-duplicate-disabled",
    "dynamic-duplicate",
    "dynamic-duplicate-disabled",
    ...["initial", "dynamic"].flatMap((phase) =>
      ["empty", "whitespace"].flatMap((blank) => [
        `${phase}-label-${blank}`,
        `${phase}-label-${blank}-disabled`,
      ]),
    ),
  ]) {
    const form = document.createElement("form")
    document.body.append(form)
    const errors = []
    const changes = []
    const bad = {
      label: mode.includes("-label-")
        ? mode.includes("whitespace")
          ? " \t "
          : ""
        : "Conflicting label",
      value: mode.includes("-label-")
        ? "bad"
        : mode.includes("duplicate")
          ? "0"
          : "",
      disabled: mode.endsWith("disabled"),
    }
    let api
    try {
      api = run(
        form,
        mode.startsWith("initial") ? [...valid, bad] : valid,
        (e) => errors.push(e),
        (v) => changes.push(v),
      )
    } catch (error) {
      errors.push(error)
    }
    await settle()
    if (mode === "legal") {
      for (const [value, label] of [
        ["0", " Same label "],
        [" ", " Same label "],
      ]) {
        form.querySelector('[data-part="trigger"]').click()
        await settle()
        const item = [...form.querySelectorAll('[data-part="item"]')].find(
          (n) => n.getAttribute("data-value") === value,
        )
        assert.ok(item)
        item.click()
        await settle()
        assert.equal(
          form.querySelector('[data-part="value-text"]').textContent,
          label,
        )
        assert.equal(form.querySelector("select").value, value)
        assert.equal(new win.FormData(form).get("choice"), value)
      }
      assert.deepEqual(changes, ["0", " "])
      assert.deepEqual(errors, [])
    } else {
      if (mode.startsWith("dynamic")) {
        try {
          api.update([...valid, bad])
        } catch (error) {
          errors.push(error)
        }
        await settle()
      }
      const expected = mode.includes("-label-")
        ? labelMessage
        : mode.includes("duplicate")
          ? duplicateMessage
          : message
      assert.ok(
        errors.some((e) => e.message === expected),
        `${mode}: expected explicit option validation error, got ${errors.map((e) => e.message)}`,
      )
      assert.deepEqual(
        changes,
        [],
        "Invalid data must not emit a selection callback",
      )
    }
    if (api) await api.cleanup()
    form.remove()
    await settle()
  }
  await win.happyDOM.close()
  console.log("PASS Select reserved empty value")
} else {
  test("Select validator rejects empty values without filtering or trimming", () => {
    const options = [
      { label: "Zero", value: "0" },
      { label: "Space", value: " " },
    ]
    assert.equal(validateSelectOptions(options), options)
    for (const disabled of [false, true])
      assert.throws(
        () => validateSelectOptions([{ label: "Bad", value: "", disabled }]),
        { message },
      )
  })
  test("Select validator rejects exact duplicate keys regardless of label or disabled state", () => {
    for (const firstDisabled of [false, true])
      for (const disabled of [false, true])
        for (const label of ["First", "Other"])
          assert.throws(
            () =>
              validateSelectOptions([
                { label: "First", value: "0", disabled: firstDisabled },
                { label, value: "0", disabled },
              ]),
            { message: duplicateMessage },
          )
    assert.throws(
      () =>
        validateSelectOptions([
          { label: "A", value: "0" },
          { label: "B", value: "0" },
          { label: "Empty", value: "" },
        ]),
      { message },
    )
    const options = ["a", "A", " a", "a ", " ", "__proto__", "constructor"].map(
      (value) => ({ label: "Same", value }),
    )
    assert.equal(validateSelectOptions(options), options)
    assert.throws(
      () =>
        validateSelectOptions([
          { label: "A", value: "__proto__" },
          { label: "B", value: "__proto__" },
        ]),
      /must be unique/,
    )
  })
  test("Select validator rejects blank option labels without rewriting valid labels", () => {
    for (const label of ["", " ", "\n\t", "\u00a0", undefined, null])
      for (const disabled of [false, true])
        assert.throws(
          () => validateSelectOptions([{ label, value: "a", disabled }]),
          { message: labelMessage },
        )
    const options = [
      { label: " Same label ", value: "a" },
      { label: " Same label ", value: "b" },
    ]
    assert.equal(validateSelectOptions(options), options)
    assert.equal(options[0].label, " Same label ")
  })
  test("Select validation helper is included in the source package whitelist", async () => {
    const pkg = JSON.parse(
      await readFile(
        new URL("../artifacts/ready-source/package.json", import.meta.url),
        "utf8",
      ),
    )
    for (const framework of ["react", "vue", "solid", "svelte"]) {
      assert.ok(pkg.files.includes(framework))
      assert.match(
        await readFile(
          new URL(
            "../artifacts/ready-source/" +
              framework +
              "/components/select/model.ts",
            import.meta.url,
          ),
          "utf8",
        ),
        /export function validateSelectOptions/,
      )
    }
  })
  for (const framework of ["react", "solid", "vue", "svelte"])
    test(
      `Ready ${framework} Select rejects initial/dynamic invalid keys or blank labels and preserves valid data`,
      { timeout: 120000 },
      async () => {
        const folder = await mkdtemp(join(root, "node_modules/.ready-options-"))
        try {
          const { build } = await import("vite")
          let plugin, code
          if (framework === "react") {
            plugin = (await import("@vitejs/plugin-react")).default()
            code = `import {createElement,useState} from 'react';import {createRoot} from 'react-dom/client';import {Select} from '${root}artifacts/ready-source/react';export function run(target,options,error,change){let update;function App(){const [o,set]=useState(options);update=set;return createElement(Select,{label:'Choice',name:'choice',options:o,onValueChange:change})}const r=createRoot(target,{onUncaughtError:error});r.render(createElement(App));return{update:o=>update(o),cleanup:()=>r.unmount()}}`
          } else if (framework === "solid") {
            plugin = (await import("vite-plugin-solid")).default()
            code = `import {render} from 'solid-js/web';import {createComponent,createSignal,ErrorBoundary} from 'solid-js';import {Select} from '${root}artifacts/ready-source/solid';export function run(target,options,error,change){const [o,update]=createSignal(options);const cleanup=render(()=>createComponent(ErrorBoundary,{fallback:e=>{error(e);return null},get children(){return createComponent(Select,{label:'Choice',name:'choice',get options(){return o()},onValueChange:change})}}),target);return{update,cleanup}}`
          } else if (framework === "vue") {
            plugin = (await import("@vitejs/plugin-vue")).default()
            code = `import {createApp,h,ref} from 'vue';import {Select} from '${root}artifacts/ready-source/vue';export function run(target,options,error,change){const o=ref(options);const app=createApp({render:()=>h(Select,{label:'Choice',name:'choice',options:o.value,onValueChange:change})});app.config.errorHandler=error;app.mount(target);return{update:v=>o.value=v,cleanup:()=>app.unmount()}}`
          } else {
            plugin = (await import("@sveltejs/vite-plugin-svelte")).svelte()
            await writeFile(
              join(folder, "Fixture.svelte"),
              `<script>import Select from '${root}artifacts/ready-source/svelte/components/select/select.svelte';let {initial,error,change}=$props();let options=$state(initial);export function update(next){options=next}</script><svelte:boundary onerror={error}><Select label="Choice" name="choice" {options} onValueChange={change}/></svelte:boundary>`,
            )
            code = `import {mount,unmount} from 'svelte';import Fixture from './Fixture.svelte';export function run(target,options,error,change){const app=mount(Fixture,{target,props:{initial:options,error,change}});return{update:app.update,cleanup:()=>unmount(app)}}`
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
          const out = execFileSync(
            process.execPath,
            [
              fileURLToPath(import.meta.url),
              "--worker",
              join(folder, "out/client.mjs"),
            ],
            { cwd: root, encoding: "utf8", timeout: 30000 },
          )
          assert.match(out, /PASS Select reserved/)
        } finally {
          await rm(folder, { recursive: true, force: true })
        }
      },
    )
}
