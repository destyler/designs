/** Native Storybook pagination and tree policy beside pinned Element Plus. */
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync } from "node:fs"
import { mkdir, readFile, realpath, writeFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, type Locator, type Page } from "playwright"

const built = await realpath(process.env.STORYBOOK_DIR ?? "artifacts/storybook")
const output = resolve("artifacts/element-plus-storybook-pager-tree")
await mkdir(output, { recursive: true })
const source = JSON.parse(
  await readFile("packages/presets/element-plus/UPSTREAM.json", "utf8"),
)
const upstream = resolve("artifacts/element-plus-pager-tree-reference")
await mkdir(upstream, { recursive: true })
const existing = resolve(
  "artifacts/element-plus-reference",
  "element-plus-" + source.version + ".tgz",
)
const archive = existsSync(existing)
  ? existing
  : resolve(upstream, "element-plus-" + source.version + ".tgz")
if (!existsSync(archive))
  execFileSync(
    "npm",
    [
      "pack",
      "element-plus@" + source.version,
      "--ignore-scripts",
      "--pack-destination",
      upstream,
    ],
    { stdio: "inherit" },
  )
assert.equal(
  "sha512-" +
    createHash("sha512")
      .update(await readFile(archive))
      .digest("base64"),
  source.tarballIntegrity,
)
execFileSync("tar", [
  "-xzf",
  archive,
  "-C",
  upstream,
  "package/dist/index.full.min.js",
  "package/dist/index.css",
  "package/theme-chalk/dark/css-vars.css",
])
const paths: Record<string, string> = {
  "/reference/vue.js": resolve("node_modules/vue/dist/vue.global.prod.js"),
  "/reference/element-plus.js": resolve(
    upstream,
    "package/dist/index.full.min.js",
  ),
  "/reference/element-plus.css": resolve(upstream, "package/dist/index.css"),
  "/reference/dark.css": resolve(
    upstream,
    "package/theme-chalk/dark/css-vars.css",
  ),
}
const referenceHtml = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<link rel="stylesheet" href="/reference/element-plus.css"><link rel="stylesheet" href="/reference/dark.css"></head>
<body><div id="app" style="width:min(576px,100%)"></div><script src="/reference/vue.js"></script><script src="/reference/element-plus.js"></script><script>
const {h,createApp,ref}=Vue;
const p=new URL(location.href).searchParams;
document.documentElement.classList.toggle("dark",p.get("theme")==="dark");
document.body.style.backgroundColor="var(--el-bg-color)";
document.body.style.fontFamily="var(--el-font-family)";
const nodes=[{id:"documents",label:"Documents",children:[{id:"guide",label:"Guide.md"},{id:"notes",label:"Notes.md"}]},{id:"assets",label:"Assets",children:[{id:"logo",label:"Logo.svg"}]}]
createApp({setup(){const current=ref(Number(p.get("page")||10));return()=>p.get("family")==="tree"
?h(ElementPlus.ElTree,{data:nodes,nodeKey:"id",defaultExpandedKeys:["documents"],expandOnClickNode:p.get("expand")==="true",highlightCurrent:true})
:h(ElementPlus.ElPagination,{total:200,pageSize:10,currentPage:current.value,pagerCount:7,disabled:p.get("disabled")==="true",layout:"prev, pager, next","onUpdate:currentPage":v=>current.value=v})}}).use(ElementPlus).mount("#app")
</script></body></html>`
const origin = "http://pager-tree-storybook.test"
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
}
async function routes(page: Page) {
  await page.route(origin + "/**", async (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === "/reference")
      return route.fulfill({ body: referenceHtml, contentType: mime[".html"] })
    try {
      const file =
        paths[path] ??
        (await realpath(
          resolve(built, "." + (path === "/" ? "/index.html" : path)),
        ))
      if (!paths[path] && !file.startsWith(built + sep))
        throw Error("outside built Storybook")
      await route.fulfill({
        body: await readFile(file),
        contentType: mime[extname(file)] ?? "application/octet-stream",
      })
    } catch {
      await route.abort()
    }
  })
}
const filter = (axis: string, value: string | number) =>
  !process.argv.some((arg) => arg.startsWith("--" + axis + "=")) ||
  process.argv.includes("--" + axis + "=" + value)
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const rows: unknown[] = []
const nativePager = (page: Page) =>
  page.locator('[data-scope="pagination"][data-part="root"]')
const nativeSequence = (root: Locator) =>
  root
    .locator('[data-part="item"],[data-rd-jump]')
    .evaluateAll((nodes) =>
      nodes.map(
        (node) =>
          (node as HTMLElement).dataset.rdJump ?? Number(node.textContent),
      ),
    )
const officialSequence = (page: Page) =>
  page
    .locator(".el-pager > li")
    .evaluateAll((nodes) =>
      nodes.map((node) =>
        node.classList.contains("btn-quickprev")
          ? "previous"
          : node.classList.contains("btn-quicknext")
            ? "next"
            : Number(node.textContent),
      ),
    )
const current = (root: Locator) => root.locator('[aria-current="page"]')
async function verifyCurrent(root: Locator, value: number) {
  await root
    .locator('[aria-current="page"][data-index="' + value + '"]')
    .waitFor()
  assert.equal(await current(root).count(), 1)
}
async function maskPath(node: Locator) {
  return node.evaluate((element) => {
    const css = getComputedStyle(element, "::before").maskImage
    const url = css.match(/^url\("?(.*?[^"])?"?\)$/)?.[1]
    if (!url) throw Error("missing quick jump icon: " + css)
    const svg = decodeURIComponent(url.split(",").slice(1).join(","))
    return new DOMParser()
      .parseFromString(svg, "image/svg+xml")
      .querySelector("path")
      ?.getAttribute("d")
  })
}
async function bounds(root: Locator, width: number, middle: boolean) {
  const boxes = await root.locator("button").evaluateAll((nodes) =>
    nodes.map((node) => {
      const r = node.getBoundingClientRect()
      return { x: r.x, y: r.y, w: r.width, h: r.height }
    }),
  )
  assert.ok(
    boxes.every(
      (box) =>
        box.x >= -1 &&
        box.x + box.w <= width + 1 &&
        box.w >= 23.9 &&
        box.h >= 23.9,
    ),
    "pager controls must stay reachable",
  )
  assert.ok(
    await root.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  )
  if (middle && width >= 320 && width <= 360) {
    assert.equal(boxes.length, 11)
    assert.equal(
      new Set(boxes.map((box) => Math.round(box.y))).size,
      1,
      "11 controls must fit in one narrow row",
    )
  }
}
try {
  for (const framework of ["react", "vue", "svelte", "solid"])
    for (const theme of ["default", "dark"])
      for (const width of [240, 320, 360, 900]) {
        if (
          !filter("framework", framework) ||
          !filter("theme", theme) ||
          !filter("width", width)
        )
          continue
        const key = [framework, theme, width].join("-")
        const page = await browser.newPage({
          viewport: { width, height: 780 },
          reducedMotion: "reduce",
        })
        const official = await browser.newPage({
          viewport: { width: 900, height: 780 },
          reducedMotion: "reduce",
        })
        const errors: string[] = []
        for (const p of [page, official]) {
          p.setDefaultTimeout(9000)
          p.on("pageerror", (error) => errors.push(error.message))
          await routes(p)
        }
        const open = async (
          family: string,
          scenario: string,
          preset = "element-plus",
        ) => {
          await page.goto(
            `${origin}/iframe.html?id=${framework}-${family}--${scenario}&viewMode=story&globals=readyPreset:${preset};readyTheme:${theme}`,
          )
          await page
            .locator("[data-ready-story][data-status=ready] .rd-component")
            .first()
            .waitFor()
          assert.equal(
            await page.locator("html").getAttribute("data-rd-preset"),
            preset,
          )
          assert.equal(
            await page.locator("html").getAttribute("data-rd-theme"),
            theme,
          )
        }
        const jump = (direction: string) =>
          nativePager(page).locator('[data-rd-jump="' + direction + '"]')
        const refJump = (direction: string) =>
          official.locator(
            direction === "previous" ? ".btn-quickprev" : ".btn-quicknext",
          )
        const native = nativePager(page)
        const branch = (id: string) =>
          page.locator(
            '[data-scope="tree-view"][data-part="branch"][data-value="' +
              id +
              '"]',
          )
        const branchControl = (id: string) =>
          branch(id).locator('[data-part="branch-control"]').first()
        const arrow = (id: string) =>
          branchControl(id).locator('[data-part="branch-trigger"]')
        const title = (id: string) =>
          branchControl(id).locator('[data-part="branch-text"]')
        try {
          if (filter("family", "pagination")) {
            for (const [scenario, start, direction, target] of [
              ["fast-jump", 10, "previous", 5],
              ["fast-jump-near-start", 3, "next", 8],
              ["fast-jump-near-end", 17, "previous", 12],
            ] as const) {
              await open("pagination", scenario)
              await verifyCurrent(native, start)
              await official.goto(
                `${origin}/reference?family=pagination&page=${start}&theme=${theme}`,
              )
              await official.locator(".el-pager").waitFor()
              assert.deepEqual(
                await nativeSequence(native),
                await officialSequence(official),
                key + " " + scenario + " window",
              )
              await bounds(native, width, start === 10)
              // Compare real upstream icons in both idle and hovered states.
              await page.mouse.move(0, 0)
              await official.mouse.move(899, 779)
              const idle = await maskPath(jump(direction))
              assert.equal(
                idle,
                await refJump(direction).locator("svg path").getAttribute("d"),
              )
              await jump(direction).hover()
              await refJump(direction).hover()
              await official.waitForFunction((idle) => {
                const path = document.querySelector(
                  ".el-pager li.more:hover svg path",
                )
                return !!path && path.getAttribute("d") !== idle
              }, idle)
              const hover = await maskPath(jump(direction))
              assert.notEqual(hover, idle)
              assert.equal(
                hover,
                await refJump(direction).locator("svg path").getAttribute("d"),
              )
              if (scenario === "fast-jump") {
                await page.screenshot({
                  path: resolve(output, key + "-pager-hover.png"),
                })
                await official.screenshot({
                  path: resolve(output, key + "-pager-official.png"),
                })
              }
              await jump(direction).focus()
              await jump(direction).press("Enter")
              await refJump(direction).click()
              await verifyCurrent(native, target)
              await official
                .locator(".el-pager .is-active")
                .filter({ hasText: new RegExp("^\\s*" + target + "\\s*$") })
                .waitFor()
              assert.deepEqual(
                await nativeSequence(native),
                await officialSequence(official),
                key + " " + scenario + " jumped window",
              )
              if (scenario === "fast-jump") {
                assert.equal(
                  await page.evaluate(() =>
                    document.activeElement?.getAttribute("data-rd-jump"),
                  ),
                  "previous",
                )
                await jump("previous").press("Space")
                await verifyCurrent(native, 1)
                await page.waitForFunction(
                  () =>
                    document.activeElement?.getAttribute("aria-current") ===
                    "page",
                )
                assert.equal(await jump("previous").count(), 0)
                assert.ok(
                  await native
                    .locator('[data-part="prev-trigger"]')
                    .isDisabled(),
                )
              }
              rows.push({ key, family: "Pagination", scenario, start, target })
            }
            await open("pagination", "fast-jump-controlled-veto")
            await jump("next").click()
            await verifyCurrent(native, 10)
            await open("pagination", "fast-jump-disabled")
            await official.goto(
              `${origin}/reference?family=pagination&page=10&disabled=true&theme=${theme}`,
            )
            await official.locator(".el-pager").waitFor()
            const disabledStyle = (locator: Locator) =>
              locator.evaluate((node) => ({
                color: getComputedStyle(node).color,
                cursor: getComputedStyle(node).cursor,
              }))
            assert.deepEqual(
              await disabledStyle(current(native)),
              await disabledStyle(official.locator(".el-pager .is-active")),
            )
            assert.deepEqual(
              await disabledStyle(jump("next")),
              await disabledStyle(refJump("next")),
            )
            assert.ok(
              await native
                .locator("button")
                .evaluateAll((nodes) =>
                  nodes.every((node) => (node as HTMLButtonElement).disabled),
                ),
            )
            await jump("next").click({ force: true })
            await verifyCurrent(native, 10)
            await open("pagination", "fast-jump", "shadcn")
            await jump("next").click()
            await verifyCurrent(native, 15)
            await bounds(native, width, false)
            await open("pagination", "default", "shadcn")
            assert.equal(await native.locator("[data-rd-jump]").count(), 0)
            assert.ok(
              (await native
                .locator('[data-part="ellipsis"][aria-hidden="true"]')
                .count()) > 0,
            )
            // Real manager Controls update the existing native component,
            // rather than remounting with a clamped default.
            if (theme === "default" && width === 900) {
              const manager = await browser.newPage({
                viewport: { width: 1200, height: 800 },
              })
              try {
                await routes(manager)
                const canvas = manager.frameLocator("#storybook-preview-iframe")
                const count = manager.locator("#control-count")
                for (const controlled of [false, true]) {
                  await manager.goto(
                    `${origin}/index.html?path=/story/${framework}-pagination--${controlled ? "fast-jump-controlled-veto" : "fast-jump"}&globals=readyPreset:element-plus`,
                  )
                  const root = canvas.locator(
                    '[data-scope="pagination"][data-part="root"]',
                  )
                  await verifyCurrent(root, 10)
                  await count.fill("30")
                  await verifyCurrent(root, 3)
                  await count.fill("200")
                  await verifyCurrent(root, controlled ? 10 : 3)
                }
              } finally {
                await manager.close()
              }
            }
          }
          if (filter("family", "tree")) {
            for (const [scenario, policy] of [
              ["arrow-only", false],
              ["default", true],
              ["expand-on-click", true],
            ] as const) {
              await open("tree", scenario)
              await official.goto(
                `${origin}/reference?family=tree&expand=${policy}&theme=${theme}`,
              )
              await official.locator(".el-tree").waitFor()
              const officialAsset = official
                .locator(".el-tree-node")
                .filter({ has: official.getByText("Assets", { exact: true }) })
                .last()
              const officialTitle = officialAsset
                .locator(".el-tree-node__label")
                .filter({ hasText: "Assets" })
                .first()
              assert.equal(
                await branch("assets").getAttribute("aria-expanded"),
                "false",
              )
              await title("assets").click()
              await officialTitle.click()
              assert.equal(
                await branch("assets").getAttribute("aria-expanded"),
                String(policy),
              )
              assert.equal(
                await branch("assets").getAttribute("aria-selected"),
                "true",
              )
              assert.equal(
                await officialAsset.getAttribute("aria-expanded"),
                String(policy),
              )
              await arrow("assets").click()
              assert.equal(
                await branch("assets").getAttribute("aria-expanded"),
                String(!policy),
              )
              await branchControl("assets").focus()
              await branchControl("assets").press("ArrowRight")
              assert.equal(
                await branch("assets").getAttribute("aria-expanded"),
                "true",
              )
              // ArrowRight on an already expanded branch can move focus into its child;
              // re-focus the branch before checking its independent collapse operation.
              await branchControl("assets").focus()
              await branchControl("assets").press("ArrowLeft")
              assert.equal(
                await branch("assets").getAttribute("aria-expanded"),
                "false",
              )
              assert.ok(
                await page.evaluate(
                  () => document.documentElement.scrollWidth <= innerWidth + 1,
                ),
              )
              rows.push({ key, family: "Tree", scenario })
            }
            await open("tree", "disabled-branch")
            await title("assets").click({ force: true })
            await arrow("assets").click({ force: true })
            assert.equal(
              await branch("assets").getAttribute("aria-disabled"),
              "true",
            )
            assert.equal(
              await branch("assets").getAttribute("aria-expanded"),
              "false",
            )
            assert.notEqual(
              await branch("assets").getAttribute("aria-selected"),
              "true",
            )
            await open("tree", "expand-on-click", "shadcn")
            await title("assets").click()
            assert.equal(
              await branch("assets").getAttribute("aria-expanded"),
              "true",
            )
          }
          assert.deepEqual(errors, [])
        } finally {
          await page.close()
          await official.close()
        }
      }
  assert.ok(rows.length)
  await writeFile(
    resolve(output, "results.json"),
    JSON.stringify(rows, null, 2),
  )
  console.log(
    "Actual Storybook pager/tree paired behavior groups:",
    rows.length,
  )
} finally {
  await browser.close()
}
