import assert from "node:assert/strict"
import test from "node:test"
import { fileURLToPath } from "node:url"
import {
  openReadyDom,
  readyEventually,
  runReadyFixture,
} from "./helpers/ready-browser-fixture.ts"

const root = fileURLToPath(new URL("../", import.meta.url))
const ready = `${root}artifacts/ready-source`
const presets = "['#123abc', '#bb7700', '#BB7700']"
const log =
  "const record=(label,hex)=>document.querySelector('#events').textContent += label+':'+hex+';';"
const markup = (bind, event, managed, disabled) => `<main>
  <section id="local"><ColorPicker label="Accent" defaultValue="#123abc" ${bind("presets", presets)}
    ${event('record("local",next)')} /></section>
  <section id="fixed"><ColorPicker label="Fixed accent" value="#123abc" ${bind("presets", presets)}
    ${event('record("fixed",next)')} /></section>
  <section id="managed"><ColorPicker label="Managed accent" ${bind("value", managed)} ${bind("presets", presets)}
    ${event("accept(next)")} /></section>
  <section id="disabled"><ColorPicker label="Disabled accent" defaultValue="#123abc" ${bind("presets", presets)} ${disabled}
    ${event('record("disabled",next)')} /></section>
  <output id="events"></output>
</main>`
const jsx = (name, code) => `${name}={${code}}`
const event = (code) => `onValueChange={next=>${code}}`
const fixtures = {
  react: `import {createRoot} from 'react-dom/client';import {useState} from 'react';import {ColorPicker} from '${ready}/react/components/color-picker/color-picker.tsx';
    ${log} function App(){const [chosen,setChosen]=useState('#123ABC');const accept=next=>{record('managed',next);setChosen(next)};return(${markup(jsx, event, "chosen", "disabled")})}
    createRoot(document.getElementById('app')).render(<App/>)`,
  solid: `import {createSignal} from 'solid-js';import {render} from 'solid-js/web';import {ColorPicker} from '${ready}/solid/components/color-picker/color-picker.tsx';
    ${log} function App(){const [chosen,setChosen]=createSignal('#123ABC');const accept=next=>{record('managed',next);setChosen(next)};return(${markup(jsx, event, "chosen()", "disabled")})}
    render(()=> <App/>,document.getElementById('app'))`,
  vue: `<script setup>import {ref} from 'vue';import ColorPicker from '${ready}/vue/components/color-picker/color-picker.vue';${log}
    const chosen=ref('#123ABC');const accept=next=>{record('managed',next);chosen.value=next};</script><template>${markup(
      (name, code) => `:${name}="${code}"`,
      (code) => `@value-change='next=>${code}'`,
      "chosen",
      "disabled",
    )}</template>`,
  svelte: `<script>import ColorPicker from '${ready}/svelte/components/color-picker/color-picker.svelte';${log}
    let chosen=$state('#123ABC');const accept=next=>{record('managed',next);chosen=next};</script>${markup(jsx, event, "chosen", "disabled")}`,
}

if (process.argv[2] === "--ready-fixture") {
  const close = await openReadyDom(process.argv[3])
  try {
    await readyEventually(
      () =>
        document.querySelectorAll(
          '[data-scope="color-picker"][data-part="root"]',
        ).length === 4,
    )
    const input = (panel) => document.querySelector(`#${panel} input`)
    const swatch = (panel) =>
      document
        .querySelector(`#${panel} [data-part="swatch"]`)
        .getAttribute("data-value")
    const preset = (panel, hex) =>
      document.querySelector(`#${panel} button[aria-label="Select ${hex}"]`)
    const received = () => document.querySelector("#events").textContent
    const key = (input, value, key = "Enter", extras = {}) => {
      input.value = value
      const e = new KeyboardEvent("keydown", {
        bubbles: true,
        cancelable: true,
        key,
        ...extras,
      })
      input.dispatchEvent(e)
      return e.defaultPrevented
    }
    const trigger = (panel) =>
      document.querySelector(`#${panel} [data-part="trigger"]`)
    const content = (panel) =>
      document.querySelector(`#${panel} [data-part="content"]`)
    const confirm = (panel) =>
      document.querySelector(
        `#${panel} [data-rd-slot="color-picker-confirm-trigger"]`,
      )
    const open = async (panel) => {
      trigger(panel).click()
      await readyEventually(
        () => content(panel)?.getAttribute("data-state") === "open",
      )
    }
    const ok = async (panel) => {
      confirm(panel).click()
      await readyEventually(
        () => content(panel)?.getAttribute("data-state") === "closed",
      )
    }
    assert.equal(trigger("local").labels[0].textContent, "Accent")
    assert.equal(
      new Set(
        ["local", "fixed", "managed", "disabled"].map(
          (panel) => trigger(panel).id,
        ),
      ).size,
      4,
    )
    assert.equal(trigger("disabled").disabled, true)
    trigger("disabled").click()
    assert.equal(trigger("disabled").getAttribute("aria-expanded"), "false")

    await open("local")
    const local = input("local")
    assert.equal(local.value, "#123ABC")
    assert.equal(swatch("local"), "#123ABC")
    assert.equal(
      document.querySelectorAll("#local [data-part=swatch-trigger]").length,
      2,
    )
    assert.equal(
      preset("local", "#123ABC").getAttribute("aria-pressed"),
      "true",
    )
    assert.equal(key(local, "#abcdef", "Enter", { isComposing: true }), false)
    assert.equal(received(), "")
    assert.equal(key(local, "#abcdef"), true)
    await readyEventually(
      () => local.value === "#ABCDEF" && swatch("local") === "#ABCDEF",
    )
    assert.equal(received(), "", "draft must not commit")
    assert.equal(key(local, "#00000080"), true)
    assert.equal(local.value, "#ABCDEF")
    await ok("local")
    await readyEventually(() => received() === "local:#ABCDEF;")
    await open("local")
    preset("local", "#BB7700").click()
    await readyEventually(() => input("local").value === "#BB7700")
    await ok("local")
    await readyEventually(() => received().endsWith("local:#BB7700;"))

    await open("fixed")
    assert.equal(key(input("fixed"), "#abcdef"), true)
    await ok("fixed")
    await readyEventually(() => received().includes("fixed:#ABCDEF;"))
    await open("fixed")
    assert.equal(input("fixed").value, "#123ABC", "controlled veto")
    preset("fixed", "#BB7700").click()
    await readyEventually(() => input("fixed").value === "#BB7700")
    await ok("fixed")
    await readyEventually(() => received().includes("fixed:#BB7700;"))
    assert.equal(swatch("fixed"), "#123ABC")

    await open("managed")
    assert.equal(key(input("managed"), "#fedcba"), true)
    await ok("managed")
    await readyEventually(() => received().includes("managed:#FEDCBA;"))
    await open("managed")
    assert.equal(input("managed").value, "#FEDCBA")
    preset("managed", "#BB7700").click()
    await readyEventually(() => input("managed").value === "#BB7700")
    await ok("managed")
    await readyEventually(() => received().includes("managed:#BB7700;"))
    assert.equal(
      received(),
      "local:#ABCDEF;local:#BB7700;fixed:#ABCDEF;fixed:#BB7700;managed:#FEDCBA;managed:#BB7700;",
    )
  } finally {
    await close()
  }
} else {
  for (const [framework, fixture] of Object.entries(fixtures)) {
    test(
      `Ready ColorPicker ${framework}: popup draft/commit, presets, disabled and controlled veto`,
      { timeout: 120_000 },
      () =>
        runReadyFixture(
          root,
          framework,
          fixture,
          fileURLToPath(import.meta.url),
        ),
    )
  }
  test("Ready ColorPicker validates hex and opt-in alpha in configuration", async () => {
    const { build } = await import("vite")
    const [result] = await build({
      root,
      configFile: false,
      logLevel: "error",
      build: {
        write: false,
        lib: {
          entry: `${ready}/react/components/color-picker/model.ts`,
          formats: ["es"],
          fileName: "color-picker.mjs",
        },
      },
    })
    const source = result.output.find((item) => item.type === "chunk").code
    const { initialColor, colorPickerModel } = await import(
      `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`
    )
    assert.equal(initialColor("#12345680", true), "#12345680")
    assert.equal(initialColor(""), "")
    assert.equal(
      colorPickerModel(
        { label: "Accent", value: "#12345680", showAlpha: true },
        "",
      ).color,
      "#12345680",
    )
    for (const invalid of [
      "#000",
      "#12345678",
      "black",
      "rgb(0, 0, 0)",
      "#000000\n",
    ]) {
      assert.throws(() => initialColor(invalid), /valid hex color/g)
      assert.throws(
        () => colorPickerModel({ label: "Accent", value: invalid }, "#000000"),
        /valid hex color/g,
      )
      assert.throws(
        () =>
          colorPickerModel({ label: "Accent", presets: [invalid] }, "#000000"),
        /valid hex color/g,
      )
    }
  })
}
