/** Collection components: compare native Ready render states with real pinned Element Plus render states. */
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { createServer } from "node:http"
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join, resolve, extname, sep } from "node:path"
import { chromium, type Page, type Locator } from "playwright"
import { mountCatalogSample } from "./catalog-mount.ts"

const source = JSON.parse(
  readFileSync("packages/presets/element-plus/UPSTREAM.json", "utf8"),
)
const root = resolve("artifacts/element-plus-reference")
mkdirSync(root, { recursive: true })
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
  "Run catalog browser tests with --preset=element-plus first",
)
const upstreamHtml = `
<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<link rel="stylesheet" href="/upstream.css"><link rel="stylesheet" href="/upstream-dark.css"></head>
<body><div id="app" style="width:min(400px,100%)"></div><script src="/vue.js"></script><script src="/upstream.js"></script><script>
const { h, createApp, ref } = Vue;
const E = ElementPlus;
let app;
const people = ["Ada Lovelace","Grace Hopper","Katherine Johnson"].map(value => ({value}));
window.mountOfficial = (name) => {
  app?.unmount();
  const value = ref(name === "Pagination" ? 3 : name === "Tabs" ? "overview" : "");
  const model = { get modelValue(){return value.value}, "onUpdate:modelValue": v => value.value=v };
  const samples = {
    Select: () => h(E.ElSelect, {...model, placeholder:"Choose a workspace"}, () => [
      h(E.ElOption,{value:"personal",label:"Personal"}),h(E.ElOption,{value:"studio",label:"Studio"}),h(E.ElOption,{value:"enterprise",label:"Enterprise (unavailable)",disabled:true})
    ]),
    Combobox: () => h(E.ElAutocomplete,{...model,placeholder:"Search people",fetchSuggestions:(q,cb)=>cb(people.filter(p=>p.value.toLowerCase().includes(q.toLowerCase()))),debounce:0}),
    Menu: () => h(E.ElDropdown,{trigger:"click"},{default:()=>h(E.ElButton,{},"Document actions"),dropdown:()=>h(E.ElDropdownMenu,{},()=>[
      h(E.ElDropdownItem,{command:"rename"},()=>"Rename"),h(E.ElDropdownItem,{command:"duplicate"},()=>"Duplicate"),h(E.ElDropdownItem,{command:"archive",disabled:true},()=>"Archive")
    ])}),
    NavigationMenu:()=>h(E.ElMenu,{mode:"horizontal",defaultActive:"overview",menuTrigger:"click",ellipsis:false},()=>[
      h(E.ElMenuItem,{index:"overview"},()=>"Overview"),
      h(E.ElSubMenu,{index:"resources"},{title:()=>"Resources",default:()=>[h(E.ElMenuItem,{index:"design"},()=>"Design"),h(E.ElMenuItem,{index:"engineering"},()=>"Engineering")]})
    ]),
    Tabs: () => h(E.ElTabs,{...model},()=>[
      h(E.ElTabPane,{label:"Overview",name:"overview"},()=>"See recent activity."),h(E.ElTabPane,{label:"Members",name:"members"},()=>"Manage workspace members."),h(E.ElTabPane,{label:"Billing",name:"billing",disabled:true})
    ]),
    Tree: () => h(E.ElTree,{nodeKey:"value",defaultExpandedKeys:["documents"],highlightCurrent:true,expandOnClickNode:false,data:[
      {value:"documents",label:"Documents",children:[{value:"guide",label:"Guide.md"},{value:"notes",label:"Notes.md"}]},
      {value:"assets",label:"Assets",children:[{value:"logo",label:"Logo.svg"}]}
    ]}),
    Pagination: () => h(E.ElPagination,{currentPage:value.value,"onUpdate:currentPage":v=>value.value=v,total:84,pageSize:10,layout:"prev,pager,next"}),
    Breadcrumbs:()=>h(E.ElBreadcrumb,{separator:"/"},()=>[
      h(E.ElBreadcrumbItem,{},()=>h("a",{href:"#workspace"},"Workspace")),
      h(E.ElBreadcrumbItem,{},()=>h("a",{href:"#projects"},"Projects")),
      h(E.ElBreadcrumbItem,{},()=>"Design system")
    ]),
  };
  app=createApp({setup(){return()=>samples[name]()}}); app.use(E); app.mount("#app");
};
</script></body></html>
`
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
      res.setHeader("Content-Type", "text/html; charset=utf-8")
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
      {
        ".html": "text/html; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
      }[extname(file)] ?? "application/octet-stream",
    )
    res.end(readFileSync(file))
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
const origin = "http://127.0.0.1:" + server.address().port
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const familyFilter = process.argv
  .filter((arg) => arg.startsWith("--family="))
  .map((arg) => arg.slice("--family=".length))
assert.ok(
  familyFilter.every((name) => /^[A-Z][A-Za-z]*$/.test(name)),
  "Invalid family filter",
)
const output = join(
  root,
  "comparisons",
  "collections",
  ...(familyFilter.length ? ["focused-" + familyFilter.join("-")] : []),
)
mkdirSync(output, { recursive: true })
type Family =
  | "Select"
  | "Combobox"
  | "Menu"
  | "NavigationMenu"
  | "Tabs"
  | "Tree"
  | "Pagination"
  | "Breadcrumbs"
type Pair = {
  mode: string
  framework: string
  family: Family
  state: string
  actual: Record<string, unknown>
  official: Record<string, unknown>
}
const families: Family[] = [
  "Select",
  "Combobox",
  "Menu",
  "NavigationMenu",
  "Tabs",
  "Tree",
  "Pagination",
  "Breadcrumbs",
]
// Explicitly record API/structure adaptations outside equivalent metric comparisons.
const knownDifferences = {
  Select:
    "Ready keeps its accessible field label; the Element Plus preset now reserves 12px total popup gutter and placement-aware decorative arrow using Kit collision geometry.",
  Combobox:
    "Ready adds a label, clear trigger and dropdown trigger; upstream autocomplete is input-only.",
  Menu: "Ready default trigger includes a chevron, while the upstream sample uses a caller-supplied button. The preset uses the official 12px popup gutter and arrow; narrow panels center on their trigger while wider panels retain safe start alignment.",
  NavigationMenu:
    "Ready exposes a navigation landmark with anchor links and Escape; upstream horizontal ElMenu uses menu-item selection.",
  Tabs: "The comparison targets line-style Tabs; Element Plus supports additional card types outside the current API.",
  Tree: "Ready requires an accessible label; upstream tree does not render one. Kit Collapsible controls branch presence and measured height; height keyframes mirror Element Plus child transition.",
  Pagination:
    "Ready retains visible custom Previous/Next labels and its own ellipsis/count policy; the official default uses icon-only arrows and a different pager count.",
  Breadcrumbs:
    "Ready supports a responsive wrap layout and semantic navigation links.",
}
const results: Pair[] = []
const mismatches: string[] = []
const part = (page: Page, scope: string, name: string) =>
  page.locator('[data-scope="' + scope + '"][data-part="' + name + '"]')
const style = async (locator: Locator, keys: string[]) => {
  await locator.waitFor()
  return locator.evaluate((element, keys) => {
    const css = getComputedStyle(element)
    return Object.fromEntries(
      keys.map((key) => [
        key,
        key === "height" || key === "width"
          ? element.getBoundingClientRect()[key]
          : css.getPropertyValue(key),
      ]),
    )
  }, keys)
}
const setup = async (mode: string, framework: string, family: Family) => {
  await officialPage.setViewportSize({ width: 900, height: 600 })
  await native.setViewportSize({ width: 900, height: 600 })
  await officialPage.mouse.move(899, 599)
  await native.mouse.move(899, 599)
  await navigateFixture(officialPage, origin + "/upstream")
  await navigateFixture(native, origin)
  await native.waitForFunction(() => Boolean(window.catalogNames))
  await officialPage.evaluate((mode) => {
    document.documentElement.classList.toggle("dark", mode === "dark")
    document.body.style.backgroundColor = "var(--el-bg-color)"
    document.body.style.fontFamily = "var(--el-font-family)"
  }, mode)
  await native.evaluate((mode) => {
    document.documentElement.dataset.rdTheme =
      mode === "dark" ? "dark" : "default"
    document.querySelector<HTMLElement>("#app")!.style.width = "min(400px,100%)"
    document.body.style.backgroundColor = "var(--rd-system-colors--surface)"
  }, mode)
  await mountCatalogSample(native, { framework, family })
  await officialPage.evaluate((family) => window.mountOfficial(family), family)
}
type MotionEvent = {
  type: string
  name: string
  target: string
  duration: string
  easing: string
  visible: boolean
  width: number
  height: number
}
const motionEvents = (page: Page) =>
  page.evaluate(() => {
    const events: MotionEvent[] = []
    Reflect.set(window, "collectionMotionEvents", events)
    for (const type of ["animationstart", "transitionrun"]) {
      document.addEventListener(type, (event) => {
        if (!(event.target instanceof Element)) return
        const target = event.target
        const css = getComputedStyle(target)
        const rect = target.getBoundingClientRect()
        events.push({
          type,
          name:
            event instanceof AnimationEvent
              ? event.animationName
              : (event as TransitionEvent).propertyName,
          target:
            target.getAttribute("data-part") ?? target.className.toString(),
          duration:
            event instanceof AnimationEvent
              ? css.animationDuration
              : css.transitionDuration,
          easing:
            event instanceof AnimationEvent
              ? css.animationTimingFunction
              : css.transitionTimingFunction,
          visible:
            css.visibility !== "hidden" &&
            css.display !== "none" &&
            rect.width > 0 &&
            rect.height > 0,
          width: rect.width,
          height: rect.height,
        })
      })
    }
  })
const animations = (page: Page) =>
  page.evaluate(
    () => Reflect.get(window, "collectionMotionEvents") as MotionEvent[],
  )
const heightMotion = async (content: Locator, trigger: Locator) => {
  // Arm sampling before the real pointer action, then wait for the full motion.
  const samples = content.evaluate(
    (element) =>
      new Promise<number[]>((resolve) => {
        const values: number[] = []
        const end = performance.now() + 700
        const tick = () => {
          values.push(element.getBoundingClientRect().height)
          if (performance.now() < end) requestAnimationFrame(tick)
          else resolve(values)
        }
        tick()
      }),
  )
  await trigger.click()
  return samples
}
const officialPage = await browser.newPage({
  viewport: { width: 900, height: 600 },
})
const native = await browser.newPage({ viewport: { width: 900, height: 600 } })
const errors: string[] = []
const expectedNavigations = new Map<Page, string>()
async function navigateFixture(page: Page, url: string) {
  expectedNavigations.set(page, new URL(url).href)
  try {
    const response = await page.goto(url, { waitUntil: "load" })
    assert.ok(response?.ok(), "Could not load " + url)
  } finally {
    expectedNavigations.delete(page)
  }
}
for (const page of [officialPage, native]) {
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("framenavigated", (frame) => {
    if (frame !== page.mainFrame()) return
    const expected = expectedNavigations.get(page)
    if (frame.url() === expected) {
      expectedNavigations.delete(page)
      return
    }
    errors.push("Unexpected main-frame navigation: " + frame.url())
  })
}
try {
  for (const mode of ["light", "dark"])
    for (const framework of ["react", "vue", "svelte", "solid"])
      for (const family of families.filter(
        (f) => !familyFilter.length || familyFilter.includes(f),
      )) {
        await setup(mode, framework, family)
        const prefix = mode + "-" + framework + "-" + family
        const compare = async (
          state: string,
          actual: Locator,
          official: Locator,
          keys: string[],
        ) => {
          const [a, b] = await Promise.all([
            style(actual, keys),
            style(official, keys),
          ])
          results.push({
            mode,
            framework,
            family,
            state,
            actual: a,
            official: b,
          })
          for (const key of keys) {
            const x = a[key],
              y = b[key]
            const equal =
              typeof x === "number" && typeof y === "number"
                ? Math.abs(x - y) < 1
                : x === y
            if (!equal)
              mismatches.push(
                prefix +
                  " " +
                  state +
                  " " +
                  key +
                  ": " +
                  String(x) +
                  " != " +
                  String(y),
              )
          }
        }
        const shot = async (state: string) => {
          await native.screenshot({
            path: join(output, prefix + "-" + state + "-ready.png"),
          })
          await officialPage.screenshot({
            path: join(output, prefix + "-" + state + "-official.png"),
          })
        }
        const settle = () =>
          Promise.all([
            native.waitForTimeout(360),
            officialPage.waitForTimeout(360),
          ])
        await settle()
        await motionEvents(native)
        await motionEvents(officialPage)
        switch (family) {
          case "Select": {
            const trigger = part(native, "select", "trigger").first()
            const reference = officialPage.locator(".el-select__wrapper")
            await compare("closed", trigger, reference, [
              "height",
              "font-size",
              "padding-left",
              "padding-right",
              "border-radius",
              "box-shadow",
            ])
            await shot("closed")
            const [a, b] = await Promise.all([
              trigger.click(),
              reference.click(),
            ])
            void a
            void b
            const content = part(native, "select", "content")
            const option = part(native, "select", "item").first()
            const upstreamOption = officialPage
              .locator(".el-select-dropdown__item")
              .first()
            await option.waitFor()
            await upstreamOption.waitFor()
            await settle()
            await compare("open-option", option, upstreamOption, [
              "height",
              "padding-left",
              "padding-right",
              "font-size",
              "line-height",
              "color",
            ])
            const readyPositioner = part(native, "select", "positioner")
            const officialPopper = officialPage.locator(
              ".el-select__popper:visible",
            )
            const measurePopup = async (
              target: Locator,
              popup: Locator,
              arrow?: Locator,
            ) => {
              const [t, p] = await Promise.all([
                target.boundingBox(),
                popup.boundingBox(),
              ])
              assert.ok(t && p)
              const side = p.y > t.y ? "bottom" : "top"
              const gap =
                side === "bottom" ? p.y - t.y - t.height : t.y - p.y - p.height
              const decoration = arrow
                ? await arrow.evaluate((element) => {
                    const pseudo = getComputedStyle(element, "::before")
                    return {
                      content: pseudo.content,
                      width: pseudo.width,
                      height: pseudo.height,
                      top: pseudo.top,
                      bottom: pseudo.bottom,
                      backgroundColor: pseudo.backgroundColor,
                    }
                  })
                : undefined
              return {
                side,
                gap,
                top: p.y,
                bottom: p.y + p.height,
                left: p.x,
                right: p.x + p.width,
                decoration,
              }
            }
            const assertPopup = async (state: string, side: string) => {
              const actual = await measurePopup(
                trigger,
                content,
                readyPositioner,
              )
              const official = await measurePopup(reference, officialPopper)
              results.push({ mode, framework, family, state, actual, official })
              assert.equal(actual.side, side, prefix + " " + state + " side")
              assert.equal(
                official.side,
                side,
                prefix + " upstream " + state + " side",
              )
              assert.ok(
                Math.abs(actual.gap - official.gap) <= 1,
                prefix +
                  " " +
                  state +
                  " gutter: " +
                  actual.gap +
                  " != " +
                  official.gap,
              )
              assert.equal(actual.decoration?.width, "10px")
              assert.equal(actual.decoration?.height, "10px")
              assert.notEqual(actual.decoration?.content, "none")
              assert.equal(
                actual.decoration?.backgroundColor,
                await content.evaluate(
                  (el) => getComputedStyle(el).backgroundColor,
                ),
                prefix + " " + state + " arrow surface differs",
              )
              const viewport = native.viewportSize()!
              assert.ok(
                actual.top >= -1 &&
                  actual.bottom <= viewport.height + 1 &&
                  actual.left >= -1 &&
                  actual.right <= viewport.width + 1,
                prefix + " " + state + " popup clipped",
              )
            }
            await assertPopup("bottom-position", "bottom")
            await shot("open")
            await Promise.all([option.click(), upstreamOption.click()])
            await settle()
            await content.waitFor({ state: "hidden" })
            assert.match((await trigger.textContent()) ?? "", /Personal/)
            await shot("selected")
            assert.equal(
              await readyPositioner.evaluate(
                (el) => getComputedStyle(el, "::before").content,
              ),
              "none",
            )
            // A narrow window with the trigger at its bottom must flip upward
            // without a stale downward arrow or off-screen scrollable content.
            for (const p of [native, officialPage]) {
              await p.setViewportSize({ width: 360, height: 300 })
              await p.evaluate(() => {
                Object.assign(
                  document.querySelector<HTMLElement>("#app")!.style,
                  {
                    position: "fixed",
                    left: "8px",
                    right: "8px",
                    bottom: "12px",
                    width: "auto",
                  },
                )
              })
            }
            await Promise.all([trigger.click(), reference.click()])
            await content.waitFor()
            await officialPopper.waitFor()
            await settle()
            await assertPopup("narrow-top-position", "top")
            await shot("narrow-top")
            await native.keyboard.press("Escape")
            await content.waitFor({ state: "hidden" })
            assert.equal(
              await readyPositioner.evaluate(
                (el) => getComputedStyle(el, "::before").content,
              ),
              "none",
            )

            break
          }
          case "Combobox": {
            const input = part(native, "combobox", "input")
            const reference = officialPage.locator(".el-input__inner")
            await compare("input", input, reference, ["font-size", "color"])
            await shot("closed")
            await Promise.all([input.fill("Ada"), reference.fill("Ada")])
            const option = part(native, "combobox", "item").first(),
              upstreamOption = officialPage
                .locator(".el-autocomplete-suggestion li")
                .first()
            await option.waitFor()
            await upstreamOption.waitFor()
            await settle()
            await compare("suggestion", option, upstreamOption, [
              "height",
              "line-height",
              "font-size",
              "padding-left",
              "padding-right",
              "color",
            ])
            await shot("open")
            await Promise.all([option.click(), upstreamOption.click()])
            await settle()
            assert.equal(await input.inputValue(), "Ada Lovelace")
            await shot("selected")
            break
          }
          case "Menu": {
            await shot("closed")
            await Promise.all([
              part(native, "menu", "trigger").click(),
              officialPage.locator(".el-dropdown .el-button").click(),
            ])
            const option = part(native, "menu", "item").first()
            const reference = officialPage
              .locator(".el-dropdown-menu__item")
              .first()
            await option.waitFor()
            await reference.waitFor()
            await settle()
            await compare("option", option, reference, [
              "height",
              "font-size",
              "line-height",
              "padding-left",
              "padding-right",
            ])
            await compare(
              "disabled",
              part(native, "menu", "item").last(),
              officialPage.locator(".el-dropdown-menu__item").last(),
              ["color", "cursor"],
            )
            await shot("open")
            await Promise.all([option.click(), reference.click()])
            await part(native, "menu", "content").waitFor({ state: "hidden" })
            await shot("selected")
            break
          }
          case "NavigationMenu": {
            // Ready adds a semantic navigation landmark; compare the horizontal ElMenu row and popup link height.
            const trigger = part(native, "navigation-menu", "trigger")
            const officialTrigger = officialPage
              .locator(".el-sub-menu__title")
              .first()
            await compare("closed-trigger", trigger, officialTrigger, [
              "height",
              "font-size",
              "font-weight",
            ])
            await shot("closed")
            await Promise.all([trigger.click(), officialTrigger.click()])
            const link = native.getByRole("link", {
              name: "Design",
              exact: true,
            })
            const officialLink = officialPage
              .locator(".el-menu--popup .el-menu-item")
              .first()
            await link.waitFor()
            await officialLink.waitFor()
            await settle()
            await compare("popup-link", link, officialLink, [
              "height",
              "font-size",
              "padding-left",
              "padding-right",
            ])
            await shot("open")
            await native.keyboard.press("Escape")
            await link.waitFor({ state: "hidden" })
            break
          }
          case "Tabs": {
            const tabs = part(native, "tabs", "trigger"),
              reference = officialPage.locator(".el-tabs__item")
            await compare("first-tab", tabs.first(), reference.first(), [
              "height",
              "font-size",
              "font-weight",
              "padding-left",
              "padding-right",
              "color",
            ])
            await shot("overview")
            await Promise.all([tabs.nth(1).click(), reference.nth(1).click()])
            await settle()
            await compare("selected-tab", tabs.nth(1), reference.nth(1), [
              "height",
              "color",
            ])
            assert.equal(
              await tabs.nth(1).getAttribute("aria-selected"),
              "true",
            )
            await shot("members")
            break
          }
          case "Tree": {
            const row = part(native, "tree-view", "branch-control").first()
            const reference = officialPage
              .locator(".el-tree-node__content")
              .first()
            await compare("branch", row, reference, [
              "height",
              "font-size",
              "color",
            ])
            await shot("expanded")
            const leaf = part(native, "tree-view", "item").first()
            await Promise.all([
              leaf.click(),
              officialPage.getByText("Guide.md", { exact: true }).click(),
            ])
            await settle()
            await compare(
              "selected-leaf",
              leaf,
              officialPage.locator(
                ".el-tree-node.is-current > .el-tree-node__content",
              ),
              ["height", "color", "background-color"],
            )
            await shot("selected")
            const branchContent = part(
              native,
              "tree-view",
              "branch-content",
            ).first()
            const branchTrigger = part(
              native,
              "tree-view",
              "branch-trigger",
            ).first()
            const officialChildren = officialPage
              .locator(".el-tree-node__children")
              .first()
            const officialExpand = reference.locator(
              ".el-tree-node__expand-icon",
            )
            const [nativeClose, upstreamClose] = await Promise.all([
              heightMotion(branchContent, branchTrigger),
              heightMotion(officialChildren, officialExpand),
            ])
            await leaf.waitFor({ state: "hidden" })
            await settle()
            await shot("collapsed")
            const [nativeOpen, upstreamOpen] = await Promise.all([
              heightMotion(branchContent, branchTrigger),
              heightMotion(officialChildren, officialExpand),
            ])
            await leaf.waitFor()
            await settle()
            await shot("reopened")
            for (const [state, left, right] of [
              ["height-close", nativeClose, upstreamClose],
              ["height-open", nativeOpen, upstreamOpen],
            ] as const) {
              results.push({
                mode,
                framework,
                family,
                state,
                actual: { heights: left },
                official: { heights: right },
              })
              for (const heights of [left, right]) {
                const peak = Math.max(...heights)
                assert.ok(
                  peak > 40 &&
                    heights.some((h) => h < 1) &&
                    heights.filter((h) => h > 1 && h < peak - 1).length >= 3,
                  prefix + " " + state + " lacks intermediate frames",
                )
              }
              assert.ok(
                Math.abs(Math.max(...left) - Math.max(...right)) < 1,
                prefix + " " + state + " expanded height differs",
              )
            }
            break
          }
          case "Pagination": {
            const item = part(native, "pagination", "item").first(),
              reference = officialPage.locator(".el-pager li").first()
            await compare("page", item, reference, [
              "height",
              "font-size",
              "font-weight",
              "border-radius",
              "color",
            ])
            await shot("default")
            await Promise.all([
              part(native, "pagination", "next-trigger").click(),
              officialPage.locator(".btn-next").click(),
            ])
            const current = native.locator(
              '[data-scope="pagination"][data-part="item"][aria-current="page"]',
            )
            await compare(
              "current",
              current,
              officialPage.locator(".el-pager li.is-active"),
              ["height", "font-weight", "color"],
            )
            assert.equal(await current.textContent(), "4")
            await shot("selected")
            break
          }
          case "Breadcrumbs": {
            const link = native.getByRole("link", {
              name: "Workspace",
              exact: true,
            })
            const reference = officialPage
              .locator(".el-breadcrumb__item a")
              .first()
            await compare("link", link, reference, [
              "font-size",
              "font-weight",
              "color",
            ])
            await compare(
              "separator",
              part(native, "breadcrumbs", "separator").first(),
              officialPage.locator(".el-breadcrumb__separator").first(),
              ["margin-left", "margin-right", "color"],
            )
            await shot("default")
            await Promise.all([link.hover(), reference.hover()])
            await settle()
            await compare("hover", link, reference, ["color"])
            await shot("hover")
            break
          }
        }
        const a = await animations(native),
          b = await animations(officialPage)
        results.push({
          mode,
          framework,
          family,
          state: "motion-events",
          actual: { events: a },
          official: { events: b },
        })
        if (["Select", "Combobox", "Menu", "NavigationMenu"].includes(family)) {
          for (const direction of ["in", "out"]) {
            assert.ok(
              a.some(
                (e) =>
                  e.type === "animationstart" &&
                  e.visible &&
                  e.duration === "0.3s" &&
                  e.name.includes("zoom-" + direction) &&
                  e.easing === "cubic-bezier(0.23, 1, 0.32, 1)",
              ),
              prefix + " missing visible native overlay zoom-" + direction,
            )
          }
          assert.ok(
            b.some(
              (e) =>
                e.type === "transitionrun" &&
                e.visible &&
                e.name === "transform" &&
                e.duration.includes("0.3s") &&
                e.easing.includes("cubic-bezier(0.23, 1, 0.32, 1)"),
            ),
            prefix + " upstream overlay transform not observed",
          )
        }
        if (family === "Tree" || family === "Breadcrumbs") {
          const property = family === "Tree" ? "transform" : "color"
          assert.ok(
            a.some(
              (e) =>
                e.type === "transitionrun" && e.name === property && e.visible,
            ),
            prefix + " did not render " + property + " transition",
          )
        }
      }
} finally {
  writeFileSync(
    join(output, "results.json"),
    JSON.stringify({ results, mismatches, errors, knownDifferences }, null, 2),
  )
  await browser.close()
  server.close()
}
assert.deepEqual(errors, [])
assert.deepEqual(mismatches, [])
console.log(
  "Element Plus collection reference: " +
    results.length +
    " groups (including actual hover/open/selection/motion states).",
)
