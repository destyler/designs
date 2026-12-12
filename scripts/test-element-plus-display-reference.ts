/** Paired official Element Plus display controls and the native Ready catalog. */
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { createServer } from "node:http"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join, resolve, extname, sep } from "node:path"
import { chromium, type Page, type Locator } from "playwright"

const source = JSON.parse(
  readFileSync("packages/presets/element-plus/UPSTREAM.json", "utf8"),
)
const root = resolve("artifacts/element-plus-reference")
const selectedFamilies = process.argv
  .find((arg) => arg.startsWith("--families="))
  ?.slice(11)
  .split(",")
const output = join(
  root,
  selectedFamilies ? "display-comparisons-targeted" : "display-comparisons",
)
mkdirSync(output, { recursive: true })
const archive = join(root, "element-plus-" + source.version + ".tgz")
if (!existsSync(archive))
  execFileSync(
    "npm",
    [
      "pack",
      "element-plus@" + source.version,
      "--ignore-scripts",
      "--pack-destination",
      root,
    ],
    { stdio: "inherit" },
  )
assert.equal(
  "sha512-" +
    createHash("sha512").update(readFileSync(archive)).digest("base64"),
  source.tarballIntegrity,
)
const official = join(root, "package")
execFileSync("tar", [
  "-xzf",
  archive,
  "-C",
  root,
  "package/dist/index.full.min.js",
  "package/dist/index.css",
  "package/theme-chalk/dark/css-vars.css",
])
const ready = resolve("artifacts/system-catalog-element-plus/dist")
assert.ok(
  existsSync(join(ready, "index.html")),
  "Run catalog browser --preset=element-plus first",
)
const upstreamHtml =
  '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/upstream.css"><link rel="stylesheet" href="/upstream-dark.css"><div id="app"></div><script src="/vue.js"></script><script src="/upstream.js"></script><script>' +
  `
const { h, createApp, ref } = Vue; const E = ElementPlus;
let app;
window.mountOfficial=(name,size)=>{
 app?.unmount();
 const step=ref(0), date=ref(new Date(2026,4,15)), slider=ref(50);
 const avatarSize={sm:"small",md:"",lg:"large"}[size];
 const slides=["1 · Start with your workspace overview.","2 · Invite the people you work with.","3 · Start your first project."];
 const copy="The release adds a new theme and improves support for keyboard navigation. Forms now report invalid fields before submitting, so it is easier to correct an entry. Overlays restore focus to their triggers when dismissed. Use the arrow keys or a pointer to continue scrolling to the end of this preview.";
 const demos={
 AvatarGroup:()=>h(E.ElAvatarGroup,{size:avatarSize||undefined,collapseAvatars:true,maxCollapseAvatars:3},()=>["AL","GH","KJ","AT","MH"].map(v=>h(E.ElAvatar,null,()=>v))),
 Carousel:()=>h(E.ElCarousel,{height:({sm:200,md:300,lg:400}[size])+"px",autoplay:false,loop:false,arrow:"always",trigger:"click"},()=>slides.map(v=>h(E.ElCarouselItem,{style:{padding:"12px",background:"var(--el-fill-color-light)",color:"var(--el-text-color-regular)",fontSize:"14px",lineHeight:"1.5",borderRadius:"4px"}},()=>v))),
 Steps:()=>h(E.ElSteps,{active:step.value,direction:"vertical"},()=>[["Profile","Add your name."],["Preferences","Choose how you work."],["Review","Check your settings."]].map(([title,description])=>h(E.ElStep,{title,description}))),
 Separator:()=>h("div",null,[h("div",null,"Workspace details"),h(E.ElDivider),h("div",null,"Notification preferences")]),
 ScrollArea:()=>h(E.ElScrollbar,{maxHeight:76,style:{fontSize:"14px",lineHeight:"1.5",color:"var(--el-text-color-primary)"}},()=>copy),
 Splitter:()=>h("div",{style:{height:"128px"}},[h(E.ElSplitter,null,()=>[h(E.ElSplitterPanel,{size:"35%"},()=>"Files and folders"),h(E.ElSplitterPanel,null,()=>"Selected file details")])]),
 Calendar:()=>h(E.ElCalendar,{modelValue:date.value,"onUpdate:modelValue":v=>date.value=v}),
 Slider:()=>h(E.ElSlider,{modelValue:slider.value,"onUpdate:modelValue":v=>slider.value=v,size:avatarSize||undefined}),
 Progress:()=>h(E.ElProgress,{percentage:50,indeterminate:true,duration:3}),
 };
 app=createApp({setup(){return ()=>demos[name]()}});app.use(E);app.mount("#app");
};
` +
  "</script>"
const paths: Record<string, string> = {
  "/vue.js": resolve("node_modules/vue/dist/vue.global.prod.js"),
  "/upstream.js": join(official, "dist/index.full.min.js"),
  "/upstream.css": join(official, "dist/index.css"),
  "/upstream-dark.css": join(official, "theme-chalk/dark/css-vars.css"),
}
const server = createServer((req, res) => {
  try {
    const path = (req.url ?? "/").split("?")[0]
    if (path === "/upstream") {
      res.setHeader("Content-Type", "text/html")
      res.end(upstreamHtml)
      return
    }
    const file =
      paths[path] ?? resolve(ready, "." + (path === "/" ? "/index.html" : path))
    if (!paths[path] && !file.startsWith(ready + sep)) {
      res.writeHead(404).end()
      return
    }
    res.setHeader(
      "Content-Type",
      (
        {
          ".html": "text/html",
          ".js": "text/javascript",
          ".css": "text/css",
        } as Record<string, string>
      )[extname(file)] ?? "application/octet-stream",
    )
    res.end(readFileSync(file))
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r))
const address = server.address()
assert.ok(address && typeof address !== "string")
const origin = "http://127.0.0.1:" + address.port
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const rows: unknown[] = []
const mismatches: string[] = []
const scopes = (scope: string, part: string) =>
  "[data-scope=" + scope + "][data-part=" + part + "]"
const metrics = async (
  page: Page,
  selector: string,
  properties: readonly string[],
  pseudo?: string,
) => {
  const target = page.locator(selector).first()
  await target.waitFor({ state: "visible", timeout: 5000 })
  return target.evaluate(
    (node, { properties, pseudo }) => {
      const css = getComputedStyle(node, pseudo)
      return Object.fromEntries(
        properties.map((prop) => [prop, css.getPropertyValue(prop)]),
      )
    },
    { properties, pseudo },
  )
}
// Observe actual hover transition frames instead of comparing the hidden
// upstream bar as though always=true were its default.
const scrollbarFade = async (page: Page, root: Locator, bar: Locator) => {
  const opacity = (node: Element) => {
    const css = getComputedStyle(node)
    return css.display === "none" ? 0 : Number(css.opacity)
  }
  assert.equal(await bar.evaluate(opacity), 0, "idle scrollbar is hidden")
  const sample = async (enter: boolean) => {
    await bar.evaluate((node) => {
      const samples: { value: number; duration: string }[] = []
      const collect = () => {
        const css = getComputedStyle(node)
        samples.push({
          value: css.display === "none" ? 0 : Number(css.opacity),
          duration: css.transitionDuration,
        })
        if (Reflect.get(window, "scrollbarSampling"))
          requestAnimationFrame(collect)
      }
      Reflect.set(window, "scrollbarFrames", samples)
      Reflect.set(window, "scrollbarSampling", true)
      collect()
    })
    if (enter) await root.hover()
    else await page.mouse.move(899, 739)
    const handle = await bar.elementHandle()
    await page.waitForFunction(
      ({ node, enter }) => {
        const css = getComputedStyle(node)
        return (
          (css.display === "none" ? 0 : Number(css.opacity)) === (enter ? 1 : 0)
        )
      },
      { node: handle, enter },
    )
    const frames = await bar.evaluate(() => {
      Reflect.set(window, "scrollbarSampling", false)
      return Reflect.get(window, "scrollbarFrames") as {
        value: number
        duration: string
      }[]
    })
    const intermediate = frames.filter(
      ({ value }) => value > 0.02 && value < 0.98,
    )
    assert.ok(
      new Set(intermediate.map(({ value }) => value)).size >= 2,
      "scrollbar must fade through intermediate frames",
    )
    assert.ok(
      intermediate.every(
        ({ duration }) => duration === (enter ? "0.34s" : "0.12s"),
      ),
      "scrollbar fade duration must match Theme Chalk",
    )
  }
  await sample(true)
  await sample(false)
  await sample(true)
  // Retain the visible hover state for the source geometry comparisons.
}
const compare = (
  actual: Record<string, string>,
  upstream: Record<string, string>,
  key: string,
) => {
  rows.push({ key, actual, upstream })
  for (const prop of Object.keys(upstream))
    if (actual[prop] !== upstream[prop])
      mismatches.push(
        key + " " + prop + ": " + actual[prop] + " != " + upstream[prop],
      )
}
type Fixture = {
  family: string
  sizes: string[]
  overrides?: Record<string, unknown>
  slots: {
    ready: string
    official: string
    props: string[]
    readyPseudo?: string
    officialPseudo?: string
  }[]
}
const samples: Fixture[] = [
  {
    family: "AvatarGroup",
    sizes: ["sm", "md", "lg"],
    slots: [
      {
        ready: ".rd-avatar-group-item",
        official: ".el-avatar",
        props: [
          "width",
          "height",
          "font-size",
          "border-top-width",
          "border-top-color",
          "background-color",
        ],
      },
      {
        ready: ".rd-avatar-group-item:nth-child(2)",
        official: ".el-avatar:nth-child(2)",
        props: ["margin-left"],
      },
    ],
  },
  {
    family: "Carousel",
    sizes: ["sm", "md", "lg"],
    overrides: { dots: true },
    slots: [
      {
        ready: scopes("carousel", "next-trigger"),
        official: ".el-carousel__arrow--right",
        props: ["width", "height", "border-radius", "background-color"],
      },
      {
        ready: scopes("carousel", "indicator"),
        readyPseudo: "::after",
        official: ".el-carousel__button",
        props: ["width", "height", "background-color"],
      },
    ],
  },
  {
    family: "Steps",
    sizes: ["md"],
    slots: [
      {
        ready: ".rd-steps-list>li",
        readyPseudo: "::before",
        official: ".el-step__icon",
        props: [
          "width",
          "height",
          "font-size",
          "border-top-width",
          "border-top-color",
          "border-radius",
          "background-color",
        ],
      },
      {
        ready: ".rd-steps-list>li",
        official: ".el-step__title",
        props: ["font-size", "line-height", "color", "font-weight"],
      },
      {
        ready: ".rd-steps-list>li>p",
        official: ".el-step__description",
        props: ["font-size", "line-height", "color"],
      },
    ],
  },
  {
    family: "Separator",
    sizes: ["md"],
    slots: [
      {
        ready: "[data-rd-recipe=separator]",
        official: ".el-divider",
        props: [
          "height",
          "border-top-width",
          "border-top-color",
          "margin-top",
          "margin-bottom",
        ],
      },
    ],
  },
  {
    family: "ScrollArea",
    sizes: ["md"],
    slots: [
      {
        ready: scopes("scroll-area", "thumb"),
        official: ".el-scrollbar__bar.is-vertical .el-scrollbar__thumb",
        props: ["background-color", "border-radius", "opacity", "cursor"],
      },
    ],
  },
  {
    family: "Splitter",
    sizes: ["md"],
    slots: [
      {
        ready: scopes("splitter", "resize-trigger"),
        readyPseudo: "::before",
        official: ".el-splitter-bar__dragger",
        officialPseudo: "::before",
        props: ["width", "background-color"],
      },
    ],
  },
  {
    family: "Calendar",
    sizes: ["md"],
    slots: [
      {
        ready: scopes("calendar", "table-header"),
        official: ".el-calendar-table thead th",
        props: ["padding-top", "padding-bottom", "font-weight", "color"],
      },
      {
        ready: scopes("calendar", "table-cell"),
        official: ".el-calendar-table td",
        props: [
          "border-right-width",
          "border-right-color",
          "border-bottom-color",
          "vertical-align",
        ],
      },
      {
        ready: scopes("calendar", "table-cell-trigger"),
        official: ".el-calendar-day",
        props: ["height", "padding-top", "padding-left"],
      },
    ],
  },
  {
    family: "Slider",
    sizes: ["sm", "md", "lg"],
    slots: [
      {
        ready: scopes("slider", "thumb"),
        official: ".el-slider__button",
        props: [
          "width",
          "height",
          "border-top-width",
          "border-top-color",
          "background-color",
        ],
      },
      {
        ready: scopes("slider", "control"),
        official: ".el-slider",
        props: ["height"],
      },
    ],
  },
  {
    family: "Progress",
    sizes: ["md"],
    overrides: { value: null },
    slots: [
      {
        ready: scopes("progress", "range"),
        official: ".el-progress-bar__inner",
        props: [
          "animation-duration",
          "animation-iteration-count",
          "animation-timing-function",
        ],
      },
    ],
  },
]
try {
  for (const mode of ["light", "dark"]) {
    const officialPage = await browser.newPage({
      viewport: { width: 900, height: 740 },
    })
    const native = await browser.newPage({
      viewport: { width: 900, height: 740 },
    })
    await officialPage.goto(origin + "/upstream")
    await native.goto(origin)
    await officialPage.waitForFunction(
      () => typeof Reflect.get(window, "mountOfficial") === "function",
    )
    await native.waitForFunction(() =>
      Boolean(Reflect.get(window, "catalogNames")),
    )
    await officialPage.evaluate((mode) => {
      document.documentElement.classList.toggle("dark", mode === "dark")
      document.body.style.fontFamily = "var(--el-font-family)"
      document.body.style.backgroundColor = "var(--el-bg-color)"
      document.querySelector<HTMLElement>("#app")!.style.width =
        "min(440px,100%)"
    }, mode)
    await native.evaluate((mode) => {
      document.documentElement.dataset.rdTheme =
        mode === "dark" ? "dark" : "default"
      document.querySelector<HTMLElement>("#app")!.style.width =
        "min(440px,100%)"
      document.body.style.backgroundColor = "var(--rd-system-colors--surface)"
    }, mode)
    for (const sample of samples.filter(
      (entry) => !selectedFamilies || selectedFamilies.includes(entry.family),
    )) {
      const width =
        sample.family === "ScrollArea" ? "min(320px,100%)" : "min(440px,100%)"
      await native.locator("#app").evaluate((node, width) => {
        ;(node as HTMLElement).style.width = width
      }, width)
      await officialPage.locator("#app").evaluate((node, width) => {
        ;(node as HTMLElement).style.width = width
      }, width)
      for (const size of sample.sizes) {
        await officialPage.mouse.move(899, 739)
        await officialPage.evaluate(
          ({ family, size }) =>
            Reflect.get(window, "mountOfficial")(family, size),
          { family: sample.family, size },
        )
        await officialPage.waitForTimeout(500)
        if (sample.family === "ScrollArea") {
          await scrollbarFade(
            officialPage,
            officialPage.locator(".el-scrollbar"),
            officialPage.locator(".el-scrollbar__bar.is-vertical"),
          )
        }
        const upstream = await Promise.all(
          sample.slots.map((slot) =>
            metrics(
              officialPage,
              slot.official,
              slot.props,
              slot.officialPseudo,
            ),
          ),
        )
        await officialPage.screenshot({
          path: join(
            output,
            [mode, sample.family, size, "official"].join("-") + ".png",
          ),
        })
        for (const framework of ["react", "vue", "svelte", "solid"]) {
          await native.mouse.move(899, 739)
          const key = [mode, sample.family, size, framework].join("-")
          await native.evaluate(
            ({ framework, family, size, overrides }) =>
              Reflect.get(window, "mountSample")(framework, family, {
                size,
                ...overrides,
              }),
            {
              framework,
              family: sample.family,
              size,
              overrides: sample.overrides,
            },
          )
          await native.waitForTimeout(500)
          if (sample.family === "ScrollArea") {
            await scrollbarFade(
              native,
              native.locator(scopes("scroll-area", "root")),
              native.locator(
                scopes("scroll-area", "scrollbar") +
                  "[data-orientation=vertical]",
              ),
            )
          }
          for (const [index, slot] of sample.slots.entries())
            compare(
              await metrics(native, slot.ready, slot.props, slot.readyPseudo),
              upstream[index],
              key + " " + slot.ready,
            )
          await native.screenshot({ path: join(output, key + "-ready.png") })
          if (sample.family === "Carousel") {
            await native.locator(scopes("carousel", "next-trigger")).click()
            await native.waitForFunction(
              () =>
                document
                  .querySelector(
                    "[data-scope=carousel][data-part=indicator][data-current]",
                  )
                  ?.getAttribute("data-index") === "1",
            )
          }
          if (sample.family === "Steps") {
            await native.locator(scopes("steps", "next-trigger")).click()
            await native.waitForFunction(() =>
              document
                .querySelector(".rd-steps-list>li:nth-child(2)")
                ?.hasAttribute("data-current"),
            )
          }
          if (sample.family === "Calendar") {
            const selected = native.locator(
              scopes("calendar", "table-cell-trigger") +
                '[data-value="2026-05-15"]',
            )
            const officialSelected = await officialPage
              .locator(".el-calendar-table td.is-selected")
              .evaluate((node) => getComputedStyle(node).backgroundColor)
            assert.equal(
              await selected.evaluate(
                (node) => getComputedStyle(node).backgroundColor,
              ),
              officialSelected,
              key + " selected day",
            )
            await native
              .locator(
                scopes("calendar", "table-cell-trigger") +
                  '[data-value="2026-05-14"]',
              )
              .click()
            await native.waitForFunction(() =>
              document
                .querySelector(
                  '[data-scope=calendar][data-part=table-cell-trigger][data-value="2026-05-14"]',
                )
                ?.hasAttribute("data-selected"),
            )
          }
          if (sample.family === "ScrollArea") {
            const thumb = native.locator(
              scopes("scroll-area", "thumb") + "[data-orientation=vertical]",
            )
            const viewport = native.locator(scopes("scroll-area", "viewport"))
            const before = await thumb.evaluate(
              (node) => node.getBoundingClientRect().top,
            )
            await thumb.hover()
            assert.equal(
              await thumb.evaluate((node) => getComputedStyle(node).opacity),
              "0.5",
              key + " scrollbar hover",
            )
            await viewport.hover()
            await native.mouse.wheel(0, 180)
            await native.waitForFunction(
              () =>
                document.querySelector(
                  "[data-scope=scroll-area][data-part=viewport]",
                )!.scrollTop > 0,
            )
            await native.waitForTimeout(200)
            assert.ok(
              (await thumb.evaluate(
                (node) => node.getBoundingClientRect().top,
              )) > before,
              key + " scroll thumb must move",
            )
          }
          if (sample.family === "Splitter") {
            const trigger = native.locator(scopes("splitter", "resize-trigger"))
            assert.equal(
              await trigger.evaluate(
                (node) => getComputedStyle(node).backgroundColor,
              ),
              "rgba(0, 0, 0, 0)",
              key + " transparent drag target",
            )
            assert.equal(
              await trigger.evaluate(
                (node) => getComputedStyle(node).borderTopWidth,
              ),
              "0px",
              key + " no UA button border",
            )
            const before = Number(await trigger.getAttribute("aria-valuenow"))
            await trigger.focus()
            await trigger.press("ArrowRight")
            await native.waitForFunction(
              () =>
                Number(
                  document
                    .querySelector(
                      "[data-scope=splitter][data-part=resize-trigger]",
                    )!
                    .getAttribute("aria-valuenow"),
                ) > 35,
            )
            assert.ok(
              Number(await trigger.getAttribute("aria-valuenow")) > before,
            )
          }
          if (sample.family === "Progress") {
            const range = native.locator(scopes("progress", "range"))
            const before = await range.evaluate(
              (node) => node.getBoundingClientRect().left,
            )
            await native.waitForTimeout(200)
            assert.notEqual(
              await range.evaluate((node) => node.getBoundingClientRect().left),
              before,
              key + " indeterminate progress moves",
            )
          }
          if (sample.family === "Slider") {
            const thumb = native.locator(scopes("slider", "thumb"))
            await thumb.hover()
            await native.waitForTimeout(250)
            assert.equal(
              await thumb.evaluate((node) => getComputedStyle(node).scale),
              "1.2",
              key + " slider hover scale",
            )
            await native.mouse.move(899, 739)
          }
        }
      }
    }
    await native.close()
    await officialPage.close()
  }
} finally {
  writeFileSync(
    join(output, "results.json"),
    JSON.stringify({ rows, mismatches }, null, 2),
  )
  await browser.close()
  server.close()
}
assert.deepEqual(mismatches, [])
console.log(
  "Element Plus display source: " +
    rows.length +
    " paired slot comparisons passed",
)
