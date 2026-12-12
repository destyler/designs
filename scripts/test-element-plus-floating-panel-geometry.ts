/** Actual Storybook: the native floating rectangle must fit small viewports and remain dismissible. */
import assert from "node:assert/strict"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import { extname, resolve, sep } from "node:path"
import { chromium, type Page } from "playwright"

const root = resolve(process.env.STORYBOOK_DIR ?? "artifacts/storybook")
const output = resolve("artifacts/floating-panel-geometry")
await mkdir(output, { recursive: true })
const routeMode = process.argv.includes("--route")
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
}
async function asset(url: string) {
  const path = resolve(root, "." + new URL(url, "http://127.0.0.1").pathname)
  if (!path.startsWith(root + sep)) throw new Error("Invalid static path")
  return {
    body: await readFile(path),
    contentType: mime[extname(path)] ?? "application/octet-stream",
  }
}
const server = createServer(async (request, response) => {
  try {
    const { body, contentType } = await asset(request.url ?? "/")
    response.writeHead(200, { "Content-Type": contentType }).end(body)
  } catch {
    response.writeHead(404).end()
  }
})
if (!routeMode) {
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
}
const origin =
  "http://127.0.0.1:" +
  (routeMode ? 8765 : (server.address() as AddressInfo).port)
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const results: unknown[] = []
const pageErrors: string[] = []
const near = (a: number, b: number) => Math.abs(a - b) <= 1
async function panelGeometry(page: Page, name: string) {
  const panel = page.locator(
    '[data-ready-story][data-status="ready"] [data-scope="floating-panel"][data-part="content"]',
  )
  await panel.waitFor()
  await panel.evaluate(async (node) => {
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    )
    await Promise.allSettled(
      node
        .getAnimations()
        .filter(
          (animation) =>
            animation.effect?.getComputedTiming().iterations !== Infinity,
        )
        .map((animation) => animation.finished),
    )
  })
  const geometry = await panel.evaluate((node) => {
    const pos = node.closest<HTMLElement>('[data-part="positioner"]')!
    const box = node.getBoundingClientRect()
    const close = node
      .querySelector<HTMLElement>('[data-part="close-trigger"]')!
      .getBoundingClientRect()
    const view = node.ownerDocument.defaultView!
    const width = view.visualViewport?.width || view.innerWidth
    const height = view.visualViewport?.height || view.innerHeight
    const css = getComputedStyle(pos)
    return {
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height,
      right: box.right,
      bottom: box.bottom,
      viewportWidth: width,
      viewportHeight: height,
      nativeWidth: parseFloat(css.getPropertyValue("--width")),
      nativeHeight: parseFloat(css.getPropertyValue("--height")),
      close: {
        x: close.x,
        y: close.y,
        right: close.right,
        bottom: close.bottom,
      },
    }
  })
  assert.ok(
    near(geometry.width, Math.min(280, geometry.viewportWidth - 16)),
    name + ": incorrect fitted CSS width",
  )
  assert.ok(
    near(geometry.height, Math.min(216, geometry.viewportHeight - 16)),
    name + ": incorrect fitted CSS height",
  )
  assert.ok(
    near(geometry.nativeWidth, geometry.width),
    name + ": native width and painted width disagree",
  )
  assert.ok(
    near(geometry.nativeHeight, geometry.height),
    name + ": native height and painted height disagree",
  )
  assert.ok(geometry.x >= -1 && geometry.y >= -1, name + ": negative position")
  assert.ok(
    geometry.right <= geometry.viewportWidth + 1 &&
      geometry.bottom <= geometry.viewportHeight + 1,
    name + ": panel extends beyond viewport",
  )
  assert.ok(
    geometry.close.x >= 0 &&
      geometry.close.y >= 0 &&
      geometry.close.right <= geometry.viewportWidth &&
      geometry.close.bottom <= geometry.viewportHeight,
    name + ": close action clipped",
  )
  return geometry
}

try {
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    if (
      process.argv.some((arg) => arg.startsWith("--framework=")) &&
      !process.argv.includes("--framework=" + framework)
    )
      continue
    for (const preset of ["element-plus", "shadcn"]) {
      for (const scenario of [
        { name: "narrow", width: 240, height: 280, variant: "default" },
        { name: "short", width: 320, height: 180, variant: "default" },
        { name: "resize-open", width: 640, height: 460, variant: "open" },
      ]) {
        const key = [framework, preset, scenario.name].join("-")
        const page = await browser.newPage({
          viewport: { width: scenario.width, height: scenario.height },
          reducedMotion: "no-preference",
        })
        page.on("pageerror", (error) =>
          pageErrors.push(key + ": " + error.message),
        )
        if (routeMode)
          await page.route(origin + "/**", async (route) => {
            try {
              await route.fulfill({
                status: 200,
                ...(await asset(route.request().url())),
              })
            } catch {
              await route.abort()
            }
          })
        try {
          await page.goto(
            `${origin}/iframe.html?id=${framework}-floatingpanel--${scenario.variant}&viewMode=story&globals=readyPreset:${preset}`,
          )
          const host = page.locator('[data-ready-story][data-status="ready"]')
          const part = (name: string) =>
            host.locator(
              '[data-scope="floating-panel"][data-part="' + name + '"]',
            )
          const trigger = part("trigger")
          const panel = part("content")
          await trigger.waitFor()
          assert.equal(
            await page.locator("html").getAttribute("data-rd-preset"),
            preset,
          )
          if (scenario.variant !== "open") await trigger.click()
          const opened = await panelGeometry(page, key + "/open")
          if (scenario.variant === "open") await panel.focus()
          else
            assert.equal(
              await panel.evaluate((node) => node === document.activeElement),
              true,
              key + ": focus not restored to opened panel",
            )
          await page.keyboard.press("ArrowRight")
          const right = await panelGeometry(page, key + "/right")
          assert.ok(
            near(
              right.x,
              Math.min(opened.x + 8, right.viewportWidth - right.width),
            ),
            key + ": right arrow did not advance fitted rectangle",
          )
          await page.keyboard.press("ArrowDown")
          const down = await panelGeometry(page, key + "/down")
          assert.ok(
            near(
              down.y,
              Math.min(right.y + 8, down.viewportHeight - down.height),
            ),
            key + ": down arrow did not advance fitted rectangle",
          )
          const drag = await part("drag-trigger").boundingBox()
          assert.ok(drag)
          await page.mouse.move(
            drag.x + drag.width / 2,
            drag.y + drag.height / 2,
          )
          await page.mouse.down()
          await page.mouse.move(scenario.width - 2, scenario.height - 2, {
            steps: 6,
          })
          await page.mouse.up()
          const dragged = await panelGeometry(page, key + "/drag")
          assert.ok(
            await panel.evaluate((node) =>
              node.contains(document.activeElement),
            ),
            key + ": pointer drag stranded focus outside panel",
          )
          let shrunk
          let grown
          if (scenario.name === "resize-open") {
            await page.setViewportSize({ width: 240, height: 180 })
            shrunk = await panelGeometry(page, key + "/shrink")
            await page.keyboard.press("ArrowLeft")
            await panelGeometry(page, key + "/shrunken keyboard")
            await page.setViewportSize({ width: 640, height: 460 })
            grown = await panelGeometry(page, key + "/grow")
          }
          await page.screenshot({ path: resolve(output, key + ".png") })
          await page.keyboard.press("Escape")
          await panel.waitFor({ state: "hidden" })
          assert.equal(
            await trigger.evaluate((node) => node === document.activeElement),
            true,
            key + ": Escape did not restore trigger focus",
          )
          await trigger.click()
          const reopened = await panelGeometry(page, key + "/reopen")
          await part("close-trigger").click()
          await panel.waitFor({ state: "hidden" })
          assert.equal(
            await trigger.evaluate((node) => node === document.activeElement),
            true,
          )
          results.push({
            key,
            opened,
            right,
            down,
            dragged,
            shrunk,
            grown,
            reopened,
          })
          console.log(
            key,
            "fitted bounds / pointer / keyboard / Escape / reopen passed",
          )
        } finally {
          await page.close()
        }
      }
    }
  }
  assert.deepEqual(pageErrors, [])
  await writeFile(
    resolve(output, "results.json"),
    JSON.stringify(results, null, 2),
  )
  console.log(
    "FloatingPanel actual Storybook fitted rectangle checks passed:",
    results.length,
  )
} finally {
  await browser.close()
  if (server.listening)
    await new Promise<void>((resolve) => server.close(() => resolve()))
}
