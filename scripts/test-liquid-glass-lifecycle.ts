/** Resource and focus checks for the actual built browser entry. */
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { resolve } from "node:path"
import { chromium } from "playwright"

const source = await readFile(
  resolve(
    process.env.GLASS_ENTRY ?? "packages/plugins/liquid-glass/dist/index.js",
  ),
)
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
  ],
})
try {
  const origin = "http://glass-lifecycle.test"
  const page = await browser.newPage({ viewport: { width: 750, height: 420 } })
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  const html = `<!doctype html><meta charset=utf-8><style>
body{margin:0} #group{position:relative;width:612px;height:280px}
#backdrop{position:absolute;inset:0;width:100%;height:100%;z-index:-1}
#controls{display:grid;grid-template-columns:repeat(5,1fr);gap:6px;padding:6px}
button{height:44px;border-radius:12px}
</style><section id=group><canvas id=backdrop width=612 height=280></canvas><div id=controls></div></section>
<output id=count>0</output><script type=module>
import {mountLiquidGlass, liquidGlassCSS} from '/glass.js'
const style=document.createElement('style'); style.textContent=liquidGlassCSS; document.head.append(style)
const get=HTMLCanvasElement.prototype.getContext, contexts=new Set()
HTMLCanvasElement.prototype.getContext=function(type,...args){
 const value=Reflect.apply(get,this,[type,...args])
 if(type==='webgl2'&&value)contexts.add(value)
 return value
}
const group=document.getElementById('group'), backdrop=document.getElementById('backdrop')
const context=backdrop.getContext('2d')
context.fillStyle='navy';context.fillRect(0,0,612,280);context.fillStyle='gold';context.fillRect(150,24,330,130)
for(let i=0;i<25;i++){
 const button=document.createElement('button')
 button.textContent='Control '+i;button.id='control-'+i;button.dataset.liquidGlassTarget=''
 button.addEventListener('click',()=>{const count=document.getElementById('count');count.textContent=String(Number(count.textContent)+1)})
 document.getElementById('controls').append(button)
}
let glass
globalThis.probe={
 mount(){glass=mountLiquidGlass(group,{backdrop})},
 destroy(){glass.destroy();glass.destroy()},
 counts(){return {created:contexts.size,live:[...contexts].filter(ctx=>!ctx.isContextLost()).length,lenses:group.querySelectorAll('.rd-liquid-glass-lens').length,marked:group.querySelectorAll('[data-liquid-glass],[data-liquid-glass-positioned]').length}}
}
</script>`
  await page.route(origin + "/**", (route) =>
    route.request().url().endsWith("/glass.js")
      ? route.fulfill({ contentType: "text/javascript", body: source })
      : route.fulfill({ contentType: "text/html", body: html }),
  )
  await page.goto(origin)
  type Counts = {
    created: number
    live: number
    lenses: number
    marked: number
  }
  type Probe = { mount(): void; destroy(): void; counts(): Counts }
  const run = (operation: "mount" | "destroy" | "counts") =>
    page.evaluate(
      (key) =>
        (globalThis as typeof globalThis & { probe: Probe }).probe[key](),
      operation,
    )
  const focused = page.locator("#control-5")
  await focused.focus()
  for (let round = 1; round <= 5; round++) {
    await run("mount")
    await page.waitForFunction(
      () =>
        document.querySelectorAll('[data-liquid-glass="webgl"]').length === 24,
    )
    assert.deepEqual(await run("counts"), {
      created: round,
      live: 1,
      lenses: 24,
      marked: 24,
    })
    assert.equal(
      await page
        .locator(round === 1 ? "#control-24" : "#control-extra")
        .getAttribute("data-liquid-glass"),
      null,
    )
    if (round === 1) {
      await page.locator("#control-0").evaluate((el) => el.remove())
      await page.waitForFunction(
        () =>
          document
            .querySelector("#control-24")
            ?.getAttribute("data-liquid-glass") === "webgl",
      )
      assert.deepEqual(await run("counts"), {
        created: round,
        live: 1,
        lenses: 24,
        marked: 24,
      })
      await page.locator("#controls").evaluate((el) => {
        const replacement = document.createElement("button")
        replacement.textContent = "Additional control"
        replacement.id = "control-extra"
        replacement.dataset.liquidGlassTarget = ""
        el.append(replacement)
      })
      await page.waitForFunction(
        () =>
          !document
            .querySelector("#control-extra")
            ?.hasAttribute("data-liquid-glass"),
      )
    }
    await run("destroy")
    await page.waitForFunction(
      () =>
        (globalThis as typeof globalThis & { probe: Probe }).probe.counts()
          .live === 0,
    )
    assert.deepEqual(await run("counts"), {
      created: round,
      live: 0,
      lenses: 0,
      marked: 0,
    })
    assert.equal(
      await focused.evaluate((element) => element === document.activeElement),
      true,
    )
    await page.keyboard.press("Enter")
    assert.equal(await page.locator("#count").textContent(), String(round))
  }
  assert.deepEqual(errors, [])
  console.log(
    "Liquid Glass lifecycle: 24 slots, one context, five remounts, native focus and Enter passed",
  )
} finally {
  await browser.close()
}
