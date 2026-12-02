import test from "node:test"
import assert from "node:assert/strict"
import { mkdtemp, writeFile, readFile, rm } from "node:fs/promises"
import { execFileSync } from "node:child_process"
import { fileURLToPath, pathToFileURL } from "node:url"
import { join } from "node:path"
import { runInThisContext } from "node:vm"
const root = fileURLToPath(new URL("../", import.meta.url))
if (process.argv[2] === "--server") {
  assert.equal(typeof window, "undefined")
  assert.equal(typeof document, "undefined")
  const warnings = []
  console.warn = (...a) => warnings.push(a.join(" "))
  console.error = (...a) => warnings.push(a.join(" "))
  const { html, bootstrap } = await import(pathToFileURL(process.argv[3]))
  await writeFile(process.argv[4], html())
  assert.deepEqual(warnings, [], "SSR warnings")
  if (bootstrap)
    await writeFile(
      process.argv[4] + ".js",
      bootstrap.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1],
    )
} else if (process.argv[2] === "--client") {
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
  const previousFocus = document.createElement("button")
  previousFocus.textContent = "Before dialog"
  document.body.append(previousFocus)
  const target = document.createElement("main")
  document.body.append(target)
  target.innerHTML = await readFile(process.argv[4], "utf8")
  previousFocus.focus()
  const scopes = () => [...document.querySelectorAll("[data-rd-theme]")]
  const ids = () => [...document.querySelectorAll("[id]")].map((e) => e.id)
  const part = (name) => `[data-scope=dialog][data-part=${name}]`
  const firstDialog = () => scopes()[0].querySelector(part("content"))
  const assertInitialDialogs = () =>
    scopes().forEach((s, i) => {
      const content = s.querySelector(part("content"))
      assert.ok(content)
      assert.equal(content.dataset.state, i === 0 ? "open" : "closed")
      assert.equal(content.hidden, i !== 0)
      assert.equal(content.closest("[data-rd-theme]"), s)
    })
  assertInitialDialogs()
  for (const scope of scopes()) {
    assert.equal(
      scope
        .querySelector(
          ".rd-component[data-ssr-wrapper=true][data-rd-recipe=checkbox][data-rd-size=sm]",
        )
        .className.trim(),
      "rd-component ssr-wrapper",
    )
    assert.ok(
      scope
        .querySelector("[data-scope=checkbox][data-part=control]")
        .classList.contains("ssr-control"),
    )
  }
  const focusRequests = []
  const nativeFocus = win.HTMLElement.prototype.focus
  win.HTMLElement.prototype.focus = function (...args) {
    focusRequests.push(this)
    return nativeFocus.apply(this, args)
  }
  const originalBodyStyle = document.body.getAttribute("style")
  const before = ids()
  assert.equal(
    new Set(before).size,
    before.length,
    "SSR IDs unique across themes",
  )
  assert.equal(scopes().length, 4)
  const snapshot = () =>
    scopes().map((s) => ({
      checked: s.querySelector("input").checked,
      value: s.querySelector("select").value,
      data: s.querySelector("select").disabled
        ? null
        : [...new win.FormData(s.querySelector("form"))],
    }))
  const expected = [
    {
      checked: true,
      value: "a",
      data: [
        ["check", "on"],
        ["choice", "a"],
      ],
    },
    { checked: false, value: "b", data: [["choice", "b"]] },
    { checked: false, value: "", data: [["choice", ""]] },
    { checked: true, value: "b", data: null },
  ]
  // Happy DOM incorrectly includes even a bare disabled select in FormData.
  // Assert native disabled semantics here; do not patch components around that shim bug.
  assert.equal(
    scopes()[3].querySelector("select").hasAttribute("disabled"),
    true,
  )
  assert.equal(scopes()[3].querySelector("input").disabled, true)
  assert.deepEqual(
    snapshot(),
    expected,
    "SSR controlled inputs and enabled form entries",
  )
  const assertLinks = () => {
    for (const scope of scopes())
      for (const el of scope.querySelectorAll(
        "[aria-labelledby],[aria-describedby]",
      ))
        for (const attr of ["aria-labelledby", "aria-describedby"])
          for (const id of (el.getAttribute(attr) || "")
            .split(/\s+/)
            .filter(Boolean))
            assert.ok(
              [...scope.querySelectorAll("[id]")].some(
                (node) => node.id === id,
              ),
              `${attr} resolves inside own theme: ${id}`,
            )
  }
  assertLinks()
  const checkErrors = () => {
    for (const scope of scopes()) {
      assert.equal(scope.querySelectorAll(".rd-error").length, 2)
      for (const node of scope.querySelectorAll(
        "input,select,[data-scope=select][data-part=trigger]",
      )) {
        assert.equal(node.getAttribute("aria-invalid"), "true")
        const id = node.getAttribute("aria-describedby")
        assert.equal(
          document.getElementById(id)?.textContent,
          "Please correct this field",
        )
        assert.ok(scope.contains(document.getElementById(id)))
      }
    }
  }
  checkErrors()
  const errorLinks = [
    ...document.querySelectorAll(
      "input,select,[data-scope=select][data-part=trigger]",
    ),
  ].map((node) => [node, node.getAttribute("aria-describedby")])
  for (const node of document.querySelectorAll("input,select")) {
    assert.equal(node.required, true)
    assert.equal(
      node.validity.customError,
      false,
      "SSR ARIA/text do not serialize setCustomValidity state",
    )
  }
  const assertLabels = () =>
    scopes().forEach((s, i) =>
      assert.equal(
        s.querySelector("[data-part=value-text]").textContent,
        expected[i].value
          ? expected[i].value.toUpperCase()
          : "Choose an option",
        "Visible selection matches controlled value",
      ),
    )
  assertLabels()
  const retainedSelector =
    ".rd-error,form,input,select,[data-scope=dialog][data-part=content]"
  const nodes = scopes().map((s) => [...s.querySelectorAll(retainedSelector)])
  const warnings = []
  const warn = console.warn,
    error = console.error
  console.warn = (...a) => warnings.push(a.join(" "))
  console.error = (...a) => warnings.push(a.join(" "))
  if (process.argv[5] === "solid")
    runInThisContext(await readFile(process.argv[4] + ".js", "utf8"))
  const { run } = await import(pathToFileURL(process.argv[3]))
  const cleanup = run(target)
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
  await eventually(() => {
    assert.deepEqual(snapshot(), expected)
  })
  assert.deepEqual(ids(), before, "Hydration preserves server IDs")
  scopes().forEach((s, i) => {
    const current = [...s.querySelectorAll(retainedSelector)]
    assert.equal(current.length, nodes[i].length)
    current.forEach((node, j) =>
      assert.equal(
        node,
        nodes[i][j],
        "Hydrates existing form/input/select/dialog content",
      ),
    )
  })
  assertLinks()
  assertLabels()
  assert.deepEqual(snapshot(), expected, "Hydration preserves form submission")
  assertInitialDialogs()
  checkErrors()
  for (const [node, id] of errorLinks)
    assert.equal(
      node.getAttribute("aria-describedby"),
      id,
      "Error description IDs stable across hydration",
    )
  await eventually(() => {
    for (const node of document.querySelectorAll("input,select")) {
      assert.equal(
        node.validity.customError,
        true,
        "Hydration installs initial custom validity",
      )
      if (!node.disabled)
        assert.equal(node.validationMessage, "Please correct this field")
      assert.equal(node.checkValidity(), node.disabled)
    }
  })
  // This records the focus request in a DOM simulator, not real-browser focus trapping.
  await eventually(() =>
    assert.ok(
      focusRequests.some((node) => firstDialog().contains(node)),
      "Initial open Dialog requests focus inside content",
    ),
  )
  scopes()[0].querySelector(part("close-trigger")).click()
  await eventually(() => assert.equal(firstDialog().dataset.state, "closed"))
  await eventually(() =>
    assert.ok(
      focusRequests.includes(previousFocus),
      "Close requests focus restoration",
    ),
  )
  for (const scope of scopes())
    scope.querySelector("[data-clear-errors]").click()
  await eventually(() => {
    assert.equal(document.querySelectorAll(".rd-error").length, 0)
    for (const node of document.querySelectorAll("input,select")) {
      assert.equal(node.validity.customError, false)
      assert.equal(
        node.required,
        true,
        "Clearing custom error retains required constraint",
      )
      assert.notEqual(node.getAttribute("aria-invalid"), "true", node.outerHTML)
      assert.equal(node.getAttribute("aria-describedby"), null)
    }
  })
  for (const [node] of errorLinks) {
    assert.equal(node.getAttribute("aria-describedby"), null)
    assert.notEqual(node.getAttribute("aria-invalid"), "true")
  }
  assertLinks()
  assert.equal(scopes()[1].querySelector("input").validity.valueMissing, true)
  assert.equal(scopes()[2].querySelector("select").validity.valueMissing, true)
  assert.equal(scopes()[2].querySelector("form").checkValidity(), false)
  for (const [index, s] of scopes().entries()) {
    assert.equal(
      s.querySelectorAll("select").length,
      1,
      "One native Select per component",
    )
    if (index === 3) {
      assert.equal(s.querySelector("select").disabled, true)
      assert.equal(s.querySelector("input").disabled, true)
      continue
    }
    const nextChecked = !expected[index].checked
    const nextValue = expected[index].value === "b" ? "a" : "b"
    s.querySelector("[data-scope=checkbox][data-part=control]").click()
    await eventually(() =>
      assert.equal(s.querySelector("input").checked, nextChecked),
    )
    s.querySelector("[data-scope=select][data-part=trigger]").click()
    await eventually(() =>
      assert.ok(s.querySelector("[data-scope=select][data-part=item]")),
    )
    ;[...s.querySelectorAll("[data-scope=select][data-part=item]")]
      .find((e) => e.textContent.includes(nextValue.toUpperCase()))
      .click()
    await eventually(() =>
      assert.equal(s.querySelector("select").value, nextValue),
    )
    s.querySelector("[data-scope=dialog][data-part=trigger]").click()
    await eventually(() =>
      assert.equal(
        s
          .querySelector("[data-scope=dialog][data-part=content]")
          .getAttribute("data-state"),
        "open",
      ),
    )
    assertLinks()
    assert.deepEqual(
      [...new win.FormData(s.querySelector("form"))],
      [...(nextChecked ? [["check", "on"]] : []), ["choice", nextValue]],
      "Hydrated form submits controlled interaction values",
    )
    s.querySelector("[data-scope=dialog][data-part=close-trigger]").click()
    await eventually(() =>
      assert.notEqual(
        s
          .querySelector("[data-scope=dialog][data-part=content]")
          ?.getAttribute("data-state"),
        "open",
      ),
    )
    expected[index] = {
      checked: nextChecked,
      value: nextValue,
      data: [...(nextChecked ? [["check", "on"]] : []), ["choice", nextValue]],
    }
    assert.deepEqual(
      snapshot(),
      expected,
      "Interaction does not change neighboring scopes",
    )
    assertLabels()
  }
  // Exercise disposal while a modal is open, not only after it has already closed.
  scopes()[0].querySelector(part("trigger")).click()
  await eventually(() => assert.equal(firstDialog().dataset.state, "open"))
  await cleanup()
  await eventually(() => {
    assert.equal(document.querySelectorAll("[data-rd-theme]").length, 0)
    assert.equal(document.querySelectorAll(part("content")).length, 0)
    assert.equal(
      document.body.getAttribute("style") || "",
      originalBodyStyle || "",
    )
  })
  console.warn = warn
  console.error = error
  assert.deepEqual(warnings, [], "No hydration/runtime/cleanup warnings")
  await win.happyDOM.close()
  console.log("PASS SSR hydrate interaction")
} else
  for (const framework of ["solid", "svelte"])
    for (const uncontrolled of [false, true])
      test(
        `Ready ${framework} real server render and client hydration (${uncontrolled ? "defaults" : "controlled"})`,
        { timeout: 120000 },
        async () => {
          const folder = await mkdtemp(
            join(root, "node_modules/.ready-hydration-"),
          )
          try {
            const { build } = await import("vite")
            let server, client
            if (framework === "solid") {
              await writeFile(
                join(folder, "Fixture.tsx"),
                `import {createSignal} from 'solid-js';import {Checkbox,Select,Dialog} from '${root}artifacts/ready-source/solid';export default function App(){return <>{['default','midnight','default','midnight'].map((theme,index)=>{const [checked,setChecked]=createSignal(index===0||index===3);const [value,setValue]=createSignal(['a','b','','b'][index]);const [open,setOpen]=createSignal(index===0);const [error,setError]=createSignal('Please correct this field');return <section data-rd-theme={theme}><form><Checkbox name="check" label="Check" rootProps={{className:"ssr-wrapper",data:{"ssr-wrapper":true}}} slotProps={{control:{className:"ssr-control"}}} size="sm" rootRef={node=>{if(typeof document==="undefined")throw Error("SSR ref")}} required error={error()} disabled={index===3} ${uncontrolled ? "defaultChecked={index===0||index===3}" : "checked={checked()} onCheckedChange={setChecked}"}/><Select name="choice" label="Choice" required error={error()} disabled={index===3} ${uncontrolled ? "defaultValue={['a','b','','b'][index]}" : "value={value()} onValueChange={setValue}"} options={[{label:'A',value:'a'},{label:'B',value:'b'}]}/><Dialog trigger="Open" title="Title" description="Description" ${uncontrolled ? "defaultOpen={index===0}" : "open={open()} onOpenChange={setOpen}"}>Body</Dialog><button type="button" data-clear-errors onClick={()=>setError('')}>Clear errors</button></form></section>})}</>}`,
              )
              server = `import {renderToString,generateHydrationScript} from 'solid-js/web';import App from './Fixture';export const html=()=>renderToString(()=>App());export const bootstrap=generateHydrationScript();`
              client = `import {hydrate} from 'solid-js/web';import App from './Fixture';export const run=target=>hydrate(()=>App(),target);`
            } else {
              await writeFile(
                join(folder, "Scope.svelte"),
                `<script>import {Checkbox,Select,Dialog} from '${root}artifacts/ready-source/svelte';let {theme,initialChecked,initialValue,initialOpen=false,disabled=false}=$props();let checked=$state(initialChecked),value=$state(initialValue),open=$state(initialOpen),error=$state('Please correct this field');</script><section data-rd-theme={theme}><form><Checkbox name="check" label="Check" rootProps={{className:"ssr-wrapper",data:{"ssr-wrapper":true}}} slotProps={{control:{className:"ssr-control"}}} size="sm" rootRef={node=>{if(typeof document==="undefined")throw Error("SSR ref")}} required {error} {disabled} ${uncontrolled ? "defaultChecked={initialChecked}" : "{checked} onCheckedChange={v=>checked=v}"}/><Select name="choice" label="Choice" required {error} {disabled} ${uncontrolled ? "defaultValue={initialValue}" : "{value} onValueChange={v=>value=v}"} options={[{label:'A',value:'a'},{label:'B',value:'b'}]}/><Dialog trigger="Open" title="Title" description="Description" ${uncontrolled ? "defaultOpen={initialOpen}" : "{open} onOpenChange={v=>open=v}"}>Body</Dialog><button type="button" data-clear-errors onclick={()=>error=''}>Clear errors</button></form></section>`,
              )
              await writeFile(
                join(folder, "Fixture.svelte"),
                `<script>import Scope from './Scope.svelte'</script><Scope theme="default" initialChecked={true} initialValue="a" initialOpen={true}/><Scope theme="midnight" initialChecked={false} initialValue="b"/><Scope theme="default" initialChecked={false} initialValue=""/><Scope theme="midnight" initialChecked={true} initialValue="b" disabled={true}/>`,
              )
              server = `import {render} from 'svelte/server';import App from './Fixture.svelte';export const html=()=>render(App).body;`
              client = `import {hydrate,unmount} from 'svelte';import App from './Fixture.svelte';export const run=target=>{const app=hydrate(App,{target,recover:false});return ()=>unmount(app)};`
            }
            for (const mode of ["server", "client"]) {
              const entry = join(folder, mode + ".mjs")
              await writeFile(entry, mode === "server" ? server : client)
              const plugin =
                framework === "solid"
                  ? (await import("vite-plugin-solid")).default({ ssr: true })
                  : (await import("@sveltejs/vite-plugin-svelte")).svelte({
                      configFile: false,
                    })
              await build({
                root,
                configFile: false,
                logLevel: "error",
                plugins: [plugin],
                ssr: { noExternal: true },
                build: {
                  ssr: mode === "server" ? entry : false,
                  outDir: join(folder, mode),
                  minify: false,
                  lib:
                    mode === "client"
                      ? { entry, formats: ["es"], fileName: () => "entry.mjs" }
                      : undefined,
                  rollupOptions: {
                    output: {
                      entryFileNames: "entry.mjs",
                      inlineDynamicImports: true,
                    },
                  },
                },
              })
            }
            const html = join(folder, "ssr.html")
            execFileSync(
              process.execPath,
              [
                fileURLToPath(import.meta.url),
                "--server",
                join(folder, "server/entry.mjs"),
                html,
              ],
              { cwd: root, encoding: "utf8", timeout: 30000 },
            )
            const result = execFileSync(
              process.execPath,
              [
                fileURLToPath(import.meta.url),
                "--client",
                join(folder, "client/entry.mjs"),
                html,
                framework,
              ],
              { cwd: root, encoding: "utf8", timeout: 30000 },
            )
            console.log(framework, result)
            assert.match(result, /PASS SSR hydrate interaction/)
          } finally {
            await rm(folder, { recursive: true, force: true })
          }
        },
      )
