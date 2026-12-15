import test from "node:test"
import assert from "node:assert/strict"
import { fileURLToPath } from "node:url"
import {
  openReadyDom,
  readyEventually,
  runReadyFixture,
} from "./helpers/ready-browser-fixture.ts"

const root = fileURLToPath(new URL("../", import.meta.url))
const worker = fileURLToPath(import.meta.url)
const data = `
window.requests={free:[],veto:[],accepted:[],bounded:[],hidden:[]};
const record=(name)=>value=>window.requests[name].push(value);
`
const jsx = (framework) => `
import { Calendar } from '../../artifacts/ready-source/${framework}/components/calendar/calendar';
${framework === "react" ? "import React,{useState} from 'react';import {createRoot} from 'react-dom/client';" : "import {createSignal} from 'solid-js';import {render} from 'solid-js/web';"}
${data}
function Fixture(){
  const [value,setValue]=${framework === "react" ? "useState" : "createSignal"}('2026-05-15');
  return <>
    <Calendar label="Free" navigationMode="select" defaultValue="2026-05-15" onValueChange={record('free')} />
    <Calendar label="Veto" navigationMode="select" value="2026-05-15" onValueChange={record('veto')} />
    <Calendar label="Accepted" navigationMode="select" value={${framework === "react" ? "value" : "value()"}} onValueChange={date=>{record('accepted')(date);setValue(date)}} />
    <Calendar label="Bounded" navigationMode="select" defaultValue="2026-05-15" min="2026-05-10" max="2026-06-15" disabledDates={['2026-06-01']} onValueChange={record('bounded')} />
    <Calendar label="Hidden" navigationMode="select" defaultValue="2026-05-15" showOutsideDays={false} allowOutsideDays={true} onValueChange={record('hidden')} />
    <button type="button" data-external onClick={()=>setValue('2026-07-10')}>Change externally</button>
  </>
}
${framework === "react" ? "createRoot(document.querySelector('#app')).render(<Fixture/>);" : "render(()=><Fixture/>,document.querySelector('#app'));"}
`
const fixtures = {
  react: jsx("react"),
  solid: jsx("solid"),
  vue: `
<script setup>
import Calendar from '../../artifacts/ready-source/vue/components/calendar/calendar.vue'
import {ref} from 'vue'
${data}
const value=ref('2026-05-15')
</script><template>
<Calendar label="Free" navigation-mode="select" default-value="2026-05-15" @value-change="record('free')($event)" />
<Calendar label="Veto" navigation-mode="select" value="2026-05-15" @value-change="record('veto')($event)" />
<Calendar label="Accepted" navigation-mode="select" :value="value" @update:value="date=>{record('accepted')(date);value=date}" />
<Calendar label="Bounded" navigation-mode="select" default-value="2026-05-15" min="2026-05-10" max="2026-06-15" :disabled-dates="['2026-06-01']" @value-change="record('bounded')($event)" />
<Calendar label="Hidden" navigation-mode="select" default-value="2026-05-15" :show-outside-days="false" :allow-outside-days="true" @value-change="record('hidden')($event)" />
<button type="button" data-external @click="value='2026-07-10'">Change externally</button>
</template>`,
  svelte: `
<script>
import Calendar from '../../artifacts/ready-source/svelte/components/calendar/calendar.svelte'
${data}
let value=$state('2026-05-15')
</script>
<Calendar label="Free" navigationMode="select" defaultValue="2026-05-15" onValueChange={record('free')} />
<Calendar label="Veto" navigationMode="select" value="2026-05-15" onValueChange={record('veto')} />
<Calendar label="Accepted" navigationMode="select" {value} onValueChange={date=>{record('accepted')(date);value=date}} />
<Calendar label="Bounded" navigationMode="select" defaultValue="2026-05-15" min="2026-05-10" max="2026-06-15" disabledDates={['2026-06-01']} onValueChange={record('bounded')} />
<Calendar label="Hidden" navigationMode="select" defaultValue="2026-05-15" showOutsideDays={false} allowOutsideDays={true} onValueChange={record('hidden')} />
<button type="button" data-external onclick={()=>value='2026-07-10'}>Change externally</button>
`,
}

if (process.argv[2] === "--ready-fixture") {
  const close = await openReadyDom(process.argv[3])
  try {
    const calendar = (label) =>
      document
        .querySelector('[role="grid"][aria-label="' + label + '"]')
        ?.closest(".rd-calendar")
    const day = (label, iso) =>
      calendar(label)?.querySelector(
        'button[data-part="table-cell-trigger"][data-value="' + iso + '"]',
      )
    const selected = (label, iso) =>
      day(label, iso)?.hasAttribute("data-selected")
    const header = (label, part) => calendar(label)?.querySelector(part)
    const next = (label) => header(label, '[data-part="next-trigger"]')
    const prev = (label) => header(label, '[data-part="prev-trigger"]')
    const today = (label) => header(label, ".rd-calendar-today")
    const month = (label) => header(label, ".rd-calendar-month")?.textContent
    const awaitSelected = (label, iso) =>
      readyEventually(() => selected(label, iso), label + " selected " + iso)

    await awaitSelected("Free", "2026-05-15")
    next("Free").click()
    await awaitSelected("Free", "2026-06-01")
    assert.deepEqual(window.requests.free, ["2026-06-01"])
    prev("Free").click()
    await awaitSelected("Free", "2026-05-01")
    assert.equal(day("Free", "2026-04-26").getAttribute("aria-disabled"), null)
    day("Free", "2026-04-26").click()
    await awaitSelected("Free", "2026-04-26")
    const now = new Date().toISOString().slice(0, 10)
    today("Free").click()
    await awaitSelected("Free", now)
    assert.deepEqual(window.requests.free, [
      "2026-06-01",
      "2026-05-01",
      "2026-04-26",
      now,
    ])

    next("Veto").click()
    await readyEventually(
      () => window.requests.veto.length === 1,
      "controlled request",
    )
    day("Veto", "2026-04-26").click()
    await readyEventually(
      () => window.requests.veto.length === 2,
      "controlled adjacent request",
    )
    assert.equal(month("Veto"), "May 2026")
    assert.equal(selected("Veto", "2026-05-15"), true)
    assert.deepEqual(window.requests.veto, ["2026-06-01", "2026-04-26"])

    next("Accepted").click()
    await awaitSelected("Accepted", "2026-06-01")
    assert.equal(month("Accepted"), "June 2026")
    document.querySelector("[data-external]").click()
    await awaitSelected("Accepted", "2026-07-10")
    assert.deepEqual(
      window.requests.accepted,
      ["2026-06-01"],
      "external value does not emit extra callback",
    )

    assert.equal(prev("Bounded").disabled, true)
    next("Bounded").click()
    await awaitSelected("Bounded", "2026-06-02")
    assert.equal(next("Bounded").disabled, true)
    day("Bounded", "2026-06-01").click()
    assert.deepEqual(window.requests.bounded, ["2026-06-02"])
    prev("Bounded").click()
    await awaitSelected("Bounded", "2026-05-10")
    assert.deepEqual(window.requests.bounded, ["2026-06-02", "2026-05-10"])

    assert.equal(
      day("Hidden", "2026-04-26").getAttribute("aria-disabled"),
      "true",
    )
    assert.equal(day("Hidden", "2026-04-26").textContent, "")
    day("Hidden", "2026-04-26").click()
    assert.deepEqual(window.requests.hidden, [])
  } finally {
    await close()
  }
} else {
  for (const [framework, fixture] of Object.entries(fixtures)) {
    test(
      "Calendar selection navigation " +
        framework +
        ": controlled veto, accepted values, month boundaries, and hidden dates",
      async () => {
        await runReadyFixture(root, framework, fixture, worker)
      },
    )
  }
}
