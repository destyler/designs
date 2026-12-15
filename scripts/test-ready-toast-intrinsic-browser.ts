/** Actual framework Storybook: measure fit rather than guessing from viewport
 * size. The Element Plus overflow extension keeps every notice reachable. */
import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { mkdir, readFile, realpath } from "node:fs/promises"
import { execFileSync } from "node:child_process"
import { extname, resolve, sep } from "node:path"
import { chromium, type Page } from "playwright"

const storybook = await realpath(
  process.env.STORYBOOK_DIR ?? "artifacts/storybook",
)
const output = resolve("artifacts/toast-intrinsic-storybook")
await mkdir(output, { recursive: true })
const origin = "http://127.0.0.1:8765"
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
}
const selected = (axis: string, value: string) =>
  !process.argv.some((arg) => arg.startsWith("--" + axis + "=")) ||
  process.argv.includes("--" + axis + "=" + value)
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  // Playwright otherwise hides native Chromium scrollbars and cannot catch
  // clipping caused by a classical scrollbar occupying layout space.
  ignoreDefaultArgs: ["--hide-scrollbars"],
})
const roots = "[data-scope=toast][data-part=root][data-state=open]"
const region = "[data-scope=toast][data-part=group]"
const trigger = (page: Page) =>
  page.getByRole("button", { name: "Show notification", exact: true })
const settle = (page: Page) => page.waitForTimeout(420)

async function snapshot(page: Page) {
  return page.locator(region).evaluate((group, rootSelector) => {
    const r = group.getBoundingClientRect()
    const style = getComputedStyle(group)
    return {
      overflow: group.hasAttribute("data-rd-toast-overflow"),
      overflowY: style.overflowY,
      scrollbarWidth: style.scrollbarWidth,
      left: r.left,
      right: r.right,
      clientWidth: group.clientWidth,
      scrollHeight: group.scrollHeight,
      clientHeight: group.clientHeight,
      scrollTop: group.scrollTop,
      top: r.top,
      bottom: r.bottom,
      rows: [...group.querySelectorAll<HTMLElement>(rootSelector)]
        .map((root) => {
          const rect = root.getBoundingClientRect()
          const body = root.querySelector<HTMLElement>(
            "[data-rd-slot=toast-body]",
          )!
          const close = root.querySelector<HTMLElement>(
            "[data-part=close-trigger]",
          )!
          return {
            top: rect.top,
            bottom: rect.bottom,
            left: rect.left,
            right: rect.right,
            height: root.offsetHeight,
            bodyOpacity: getComputedStyle(body).opacity,
            closeOpacity: getComputedStyle(close).opacity,
            transition: getComputedStyle(root).transitionDuration,
            animation: getComputedStyle(root).animationName,
          }
        })
        .sort((a, b) => a.top - b.top),
    }
  }, roots)
}

async function checkFit(page: Page, count: number) {
  await page.waitForFunction(
    (selector) =>
      !document.querySelector(selector)?.hasAttribute("data-rd-toast-overflow"),
    region,
  )
  await page.waitForFunction(
    ({ selector, count }) => {
      const rows = [...document.querySelectorAll(selector)]
        .map((node) => node.getBoundingClientRect())
        .sort((a, b) => a.y - b.y)
      return (
        rows.length === count &&
        rows.every(
          (row, index) =>
            row.y >= 15 &&
            row.bottom <= innerHeight - 15 &&
            (!index || Math.abs(row.y - rows[index - 1].bottom - 16) <= 1),
        )
      )
    },
    { selector: roots, count },
    { timeout: 2500 },
  )
  await settle(page)
  const state = await snapshot(page)
  assert.equal(state.overflow, false)
  assert.equal(state.rows.length, count)
  const view = page.viewportSize()!
  for (const [index, row] of state.rows.entries()) {
    assert.equal(row.bodyOpacity, "1")
    assert.equal(row.closeOpacity, "1")
    assert.ok(
      row.top >= 15 && row.bottom <= view.height - 15,
      JSON.stringify(state),
    )
    assert.ok(row.left >= 0 && row.right <= view.width)
    if (index)
      assert.ok(
        Math.abs(row.top - state.rows[index - 1].bottom - 16) <= 1,
        JSON.stringify(state),
      )
  }
  return state
}

async function checkOverflow(page: Page, count: number) {
  await page.waitForFunction(
    (selector) =>
      document.querySelector(selector)?.hasAttribute("data-rd-toast-overflow"),
    region,
  )
  await settle(page)
  const state = await snapshot(page)
  assert.equal(state.rows.length, count)
  assert.equal(state.overflowY, "auto")
  assert.equal(state.scrollbarWidth, "thin")
  assert.ok(state.scrollHeight > state.clientHeight, JSON.stringify(state))
  const intrinsicHeight =
    state.rows.reduce((sum, row) => sum + row.height, 0) +
    Math.max(0, state.rows.length - 1) * 16
  assert.ok(
    Math.abs(state.scrollHeight - intrinsicHeight) <= 1,
    "No invisible ghost scroll padding: " + JSON.stringify(state),
  )
  assert.ok(
    state.top >= 15 && state.bottom <= page.viewportSize()!.height - 15,
    JSON.stringify(state),
  )
  const width = page.viewportSize()!.width
  for (const [index, row] of state.rows.entries()) {
    assert.equal(row.bodyOpacity, "1")
    assert.equal(row.closeOpacity, "1")
    assert.ok(
      Math.abs(row.right - row.left - Math.min(330, width - 32)) <= 1,
      "No card width lost to scrollbar: " + JSON.stringify(state),
    )
    assert.ok(
      Math.abs(row.right - (width - 16)) <= 1,
      "No horizontal jump: " + JSON.stringify(state),
    )
    assert.ok(
      row.left >= state.left - 1 &&
        row.right <= state.left + state.clientWidth + 1,
      "No horizontal clipping: " + JSON.stringify(state),
    )
    if (index)
      assert.ok(
        Math.abs(row.top - state.rows[index - 1].bottom - 16) <= 1,
        JSON.stringify(state),
      )
  }
  return state
}

async function openThree(page: Page) {
  await trigger(page).waitFor()
  for (let i = 0; i < 3; i++) await trigger(page).click()
  await page.mouse.move(1, 1)
  await page.waitForFunction(
    (selector) => document.querySelectorAll(selector).length === 3,
    roots,
  )
}

/** The actual native consumer remains mounted while callers supply different
 * messages. At an identical viewport, a long message can change stack fit. */
async function mixedContent(page: Page, framework: string) {
  await page.evaluate((framework) => {
    document.querySelector("destyler-ready-story")?.remove()
    const host = document.createElement(
      "destyler-ready-story",
    ) as HTMLElement & {
      definition: unknown
      setArgs: (value: Record<string, unknown>) => void
    }
    const args = { label: "Notifications" }
    host.definition = {
      name: "Toast",
      framework: framework[0].toUpperCase() + framework.slice(1),
      demo: {
        args,
        action: {
          label: "Show notification",
          message: { title: "First", duration: 30_000, tone: "success" },
        },
      },
      initialOnly: [],
    }
    host.setArgs(args)
    document.body.append(host)
  }, framework)
  await trigger(page).click()
  const message = async (title: string, description?: string) => {
    await page.locator("destyler-ready-story").evaluate(
      (node, data) => {
        const host = node as HTMLElement & {
          definition: { demo: { action: { message: unknown } } }
        }
        host.definition.demo.action.message = {
          ...data,
          duration: 30_000,
          tone: "success",
        }
      },
      { title, description },
    )
    await trigger(page).click()
  }
  await message("Second")
  await page.mouse.move(1, 1)
  const short = await checkFit(page, 2)
  assert.equal(
    short.rows.every((row) => row.height <= 60),
    true,
  )
  await message(
    "Long content",
    "Additional workspace preferences require a more detailed notification. ".repeat(
      12,
    ),
  )
  await page.mouse.move(1, 1)
  const overflow = await checkOverflow(page, 3)
  assert.ok(
    overflow.rows.some((row) => row.height > 250),
    JSON.stringify(overflow),
  )
  // Resize width only. The overflow decision must be recalculated from
  // actual new line wrapping, not a height breakpoint.
  await page.setViewportSize({ width: 360, height: 360 })
  const narrow = await checkOverflow(page, 3)
  assert.ok(narrow.rows.some((row) => row.height >= 250))
  await page.setViewportSize({ width: 900, height: 360 })
  const longClose = page.getByRole("button", {
    name: "Dismiss Long content",
    exact: true,
  })
  await longClose.focus()
  await page.keyboard.press("Enter")
  await page.waitForFunction(
    (selector) => document.querySelectorAll(selector).length === 2,
    roots,
  )
  await page.mouse.move(1, 1)
  await checkFit(page, 2)
  // Once fit again, the existing Kit reflow path must remain animated.
  await message("Third")
  await page.mouse.move(1, 1)
  await checkFit(page, 3)
  const oldest = page.getByRole("button", {
    name: "Dismiss First",
    exact: true,
  })
  const row = oldest.locator("..")
  await row.waitFor()
  const sample = await Promise.all([
    page.evaluate(async () => {
      const node = [
        ...document.querySelectorAll<HTMLElement>(
          "[data-scope=toast][data-part=root]",
        ),
      ].find(
        (element) =>
          element.querySelector("[data-part=title]")?.textContent === "First",
      )!
      const samples: number[] = []
      const start = performance.now()
      while (performance.now() - start < 750 && node.isConnected) {
        await new Promise(requestAnimationFrame)
        samples.push(node.getBoundingClientRect().y)
      }
      return samples
    }),
    page.getByRole("button", { name: "Dismiss Third", exact: true }).click(),
  ])
  await page.mouse.move(1, 1)
  await checkFit(page, 2)
  const unique = [...new Set(sample[0].map((y) => Math.round(y)))]
  if (
    await page.evaluate(
      () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    )
  )
    assert.ok(unique.length <= 2, JSON.stringify(unique))
  else
    assert.ok(
      unique.length >= 3,
      "fit-mode reflow has actual intermediate positions: " +
        JSON.stringify(unique),
    )
  // Releasing the host must remove the stack and permit a fresh host.
  await page.locator("destyler-ready-story").evaluate((node) => node.remove())
  await page.locator(region).waitFor({ state: "detached" })
}

async function reference() {
  const source = JSON.parse(
    await readFile("packages/presets/element-plus/UPSTREAM.json", "utf8"),
  )
  const dir = resolve("artifacts/element-plus-reference")
  await mkdir(dir, { recursive: true })
  const archive = resolve(dir, "element-plus-" + source.version + ".tgz")
  let bytes: Buffer
  try {
    bytes = await readFile(archive)
  } catch {
    execFileSync(
      "npm",
      [
        "pack",
        "element-plus@" + source.version,
        "--ignore-scripts",
        "--pack-destination",
        dir,
      ],
      { stdio: "inherit" },
    )
    bytes = await readFile(archive)
  }
  assert.equal(
    "sha512-" + createHash("sha512").update(bytes).digest("base64"),
    source.tarballIntegrity,
  )
  const pkg = resolve(dir, "package")
  execFileSync("tar", [
    "-xzf",
    archive,
    "-C",
    dir,
    "package/dist/index.full.min.js",
    "package/dist/index.css",
    "package/theme-chalk/dark/css-vars.css",
  ])
  const upstream =
    '<!doctype html><html><head><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/ep.css"><link rel="stylesheet" href="/dark.css"></head><body><button id="show">Show notification</button><script src="/vue.js"></script><script src="/ep.js"></script><script>document.querySelector("#show").onclick=()=>ElementPlus.ElNotification({title:"Settings saved",message:"Your preferences are up to date.",type:"success",duration:0,position:"bottom-right"})</script></body></html>'
  const files: Record<string, string> = {
    "/ep.css": resolve(pkg, "dist/index.css"),
    "/dark.css": resolve(pkg, "theme-chalk/dark/css-vars.css"),
    "/ep.js": resolve(pkg, "dist/index.full.min.js"),
    "/vue.js": resolve("node_modules/vue/dist/vue.global.prod.js"),
  }
  for (const theme of ["default", "dark"]) {
    const context = await browser.newContext({
      viewport: { width: 900, height: 360 },
    })
    try {
      await context.route(origin + "/**", async (route) => {
        const path = new URL(route.request().url()).pathname
        if (path === "/upstream")
          await route.fulfill({ body: upstream, contentType: mime[".html"] })
        else if (files[path])
          await route.fulfill({
            body: await readFile(files[path]),
            contentType: mime[extname(path)],
          })
        else await route.abort()
      })
      const page = await context.newPage()
      await page.goto(origin + "/upstream")
      if (theme === "dark")
        await page.locator("html").evaluate((n) => n.classList.add("dark"))
      for (let i = 0; i < 3; i++) await page.locator("#show").click()
      await settle(page)
      const cards = await page
        .locator(".el-notification")
        .evaluateAll((nodes) =>
          nodes
            .map((n) => {
              const r = n.getBoundingClientRect()
              return { top: r.top, bottom: r.bottom, height: r.height }
            })
            .sort((a, b) => a.top - b.top),
        )
      assert.equal(cards.length, 3)
      for (const [i, r] of cards.entries()) {
        assert.ok(r.top >= 15 && r.bottom <= 345)
        if (i) assert.ok(Math.abs(r.top - cards[i - 1].bottom - 16) <= 1)
      }
      await page.screenshot({
        path: resolve(output, "upstream-900x360-" + theme + ".png"),
      })
      console.log("UPSTREAM Element Plus", source.version, theme, cards)
    } finally {
      await context.close()
    }
  }
}

let passed = 0
try {
  if (process.argv.includes("--reference")) await reference()
  for (const framework of ["react", "vue", "svelte", "solid"].filter((v) =>
    selected("framework", v),
  )) {
    for (const theme of ["default", "dark"].filter((v) =>
      selected("theme", v),
    )) {
      for (const reducedMotion of ["no-preference", "reduce"] as const) {
        const context = await browser.newContext({
          viewport: { width: 900, height: 360 },
          reducedMotion,
        })
        try {
          await context.route(origin + "/**", async (route) => {
            const file = resolve(
              storybook,
              "." + new URL(route.request().url()).pathname,
            )
            if (!file.startsWith(storybook + sep)) {
              await route.abort()
              return
            }
            try {
              await route.fulfill({
                body: await readFile(file),
                contentType: mime[extname(file)] ?? "application/octet-stream",
              })
            } catch {
              await route.abort()
            }
          })
          const page = await context.newPage()
          page.setDefaultTimeout(8000)
          const errors: string[] = []
          page.on("pageerror", (error) => errors.push(error.message))
          await page.goto(
            origin +
              "/iframe.html?id=" +
              framework +
              "-toast--default&viewMode=story&globals=readyPreset:element-plus;readyTheme:" +
              theme,
          )
          await openThree(page)
          const fit = await checkFit(page, 3)
          // Verified pinned Element Plus 2.14.9 geometry for this same
          // 900x360 example, not merely three non-overlapping rectangles.
          for (const [index, row] of fit.rows.entries()) {
            assert.equal(row.height, 84)
            assert.ok(
              Math.abs(row.top - (60 + index * 100)) <= 1,
              JSON.stringify(fit),
            )
          }
          await page.screenshot({
            path: resolve(
              output,
              framework + "-" + theme + "-" + reducedMotion + "-fit.png",
            ),
          })
          await page.setViewportSize({ width: 900, height: 220 })
          await checkOverflow(page, 3)
          const state = await snapshot(page)
          if (reducedMotion === "reduce")
            for (const row of state.rows) {
              assert.equal(row.transition, "0s")
              assert.equal(row.animation, "none")
            }
          // Real wheel scroll reaches older off-screen controls, rather than
          // restoring a clipped/overlapping stack on hover.
          await page.mouse.move(740, 100)
          await page.mouse.wheel(0, -500)
          await settle(page)
          const scrolled = await snapshot(page)
          assert.ok(
            scrolled.scrollTop < state.scrollTop,
            JSON.stringify({ state, scrolled }),
          )
          assert.ok(
            Math.abs(scrolled.rows[0].top - scrolled.top) <= 1,
            JSON.stringify(scrolled),
          )
          await page.screenshot({
            path: resolve(
              output,
              framework + "-" + theme + "-" + reducedMotion + "-overflow.png",
            ),
          })
          const oldest = page
            .locator(roots)
            .last()
            .getByRole("button", { name: "Dismiss Settings saved" })
          await oldest.focus()
          assert.ok(
            await oldest.evaluate((n) => {
              const r = n.getBoundingClientRect(),
                g = n.closest("[data-part=group]")!.getBoundingClientRect()
              return r.top >= g.top - 1 && r.bottom <= g.bottom + 1
            }),
          )
          await page.keyboard.press("Enter")
          await page.waitForFunction(
            (selector) => document.querySelectorAll(selector).length === 2,
            roots,
          )
          await page.mouse.move(1, 1)
          // Two 84px notices fit in 220px when there is one 16px gap.
          await checkFit(page, 2)
          await page.setViewportSize({ width: 900, height: 360 })
          await trigger(page).click()
          await page.mouse.move(1, 1)
          await checkFit(page, 3)
          await mixedContent(page, framework)
          assert.deepEqual(errors, [])
          console.log(
            "PASS",
            framework,
            theme,
            reducedMotion,
            "fit→scroll→wheel→dismiss→fit→reopen",
          )
          passed++
        } finally {
          await context.close()
        }
      }
    }
  }
  console.log("Toast intrinsic groups", passed)
} finally {
  await browser.close()
}
