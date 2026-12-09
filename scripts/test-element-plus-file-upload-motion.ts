/** Real Storybook upload-list transition, immediate selection semantics and reduced motion. */
import assert from "node:assert/strict"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import { extname, resolve, sep } from "node:path"
import { chromium, type Page } from "playwright"

const root = resolve(process.env.STORYBOOK_DIR ?? "artifacts/storybook")
const output = resolve("artifacts/element-plus-file-upload-motion")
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
type Frame = {
  opacity: number
  translate: number
  state: string | null
  inert: boolean
  ariaHidden: string | null
  animation: string
  duration: string
  timing: string
}
async function startFrames(page: Page, name: string) {
  await page.evaluate((name) => {
    const frames: Frame[] = []
    const start = performance.now()
    function frame() {
      const row = [
        ...document.querySelectorAll<HTMLElement>(
          '[data-scope="file-upload"][data-part="item"]',
        ),
      ].find(
        (node) =>
          node.querySelector('[data-part="item-name"]')?.textContent === name,
      )
      if (row) {
        const style = getComputedStyle(row)
        const transform =
          style.transform === "none"
            ? 0
            : new DOMMatrixReadOnly(style.transform).m42
        frames.push({
          opacity: Number(style.opacity),
          translate: transform,
          state: row.getAttribute("data-state"),
          inert: row.inert,
          ariaHidden: row.getAttribute("aria-hidden"),
          animation: style.animationName,
          duration: style.animationDuration,
          timing: style.animationTimingFunction,
        })
      }
      if (performance.now() - start < 1500) requestAnimationFrame(frame)
    }
    Reflect.set(window, "uploadMotionFrames", frames)
    frame()
  }, name)
}
async function frames(page: Page): Promise<Frame[]> {
  await page.waitForTimeout(1150)
  return page.evaluate(() => Reflect.get(window, "uploadMotionFrames"))
}
function intermediate(list: Frame[]) {
  return list.filter(
    (frame) =>
      frame.opacity > 0.02 &&
      frame.opacity < 0.98 &&
      frame.translate > -29 &&
      frame.translate < -1,
  )
}
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const reports: unknown[] = []
const errors: string[] = []
try {
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    if (
      process.argv.some((arg) => arg.startsWith("--framework=")) &&
      !process.argv.includes("--framework=" + framework)
    )
      continue
    for (const [preset, reducedMotion] of [
      ["element-plus", "no-preference"],
      ["element-plus", "reduce"],
      ["shadcn", "no-preference"],
    ] as const) {
      const page = await browser.newPage({
        viewport: { width: 360, height: 640 },
        reducedMotion,
      })
      const key = [framework, preset, reducedMotion].join("-")
      page.on("pageerror", (error) => errors.push(key + ": " + error.message))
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
          `${origin}/iframe.html?id=${framework}-fileupload--default&viewMode=story&globals=readyPreset:${preset}`,
        )
        const host = page.locator('[data-ready-story][data-status="ready"]')
        const part = (name: string) =>
          host.locator('[data-scope="file-upload"][data-part="' + name + '"]')
        const row = part("item")
        const trigger = part("trigger")
        await trigger.waitFor()
        assert.equal(
          await page.locator("html").getAttribute("data-rd-preset"),
          preset,
        )
        await startFrames(page, "first.txt")
        await host.locator("input[type=file]").setInputFiles([
          {
            name: "first.txt",
            mimeType: "text/plain",
            buffer: Buffer.from("first"),
          },
          {
            name: "second.txt",
            mimeType: "text/plain",
            buffer: Buffer.from("second"),
          },
        ])
        await host.getByText("2 files selected.", { exact: true }).waitFor()
        const entry = await frames(page)
        assert.equal(
          await row.count(),
          2,
          key + ": incorrect accepted file list",
        )
        const firstId = await row.nth(0).getAttribute("id")
        const secondId = await row.nth(1).getAttribute("id")
        await startFrames(page, "first.txt")
        await part("item-delete-trigger").first().click()
        await host.getByText("1 file selected.", { exact: true }).waitFor()
        const animating =
          preset === "element-plus" && reducedMotion === "no-preference"
        if (animating) {
          const closing = row.filter({
            hasText: "first.txt",
          })
          assert.equal(
            await closing.getAttribute("data-state"),
            "closed",
            key + ": row removed before leave animation",
          )
          assert.equal(await closing.getAttribute("aria-hidden"), "true")
          assert.equal(
            await closing.evaluate((node) => (node as HTMLElement).inert),
            true,
          )
        } else {
          assert.equal(
            await row.count(),
            1,
            key + ": row retained despite no motion",
          )
        }
        const exit = await frames(page)
        assert.equal(await row.count(), 1, key + ": exit left stale DOM")
        assert.equal(
          await row.first().getAttribute("id"),
          secondId,
          key + ": surviving item identity changed",
        )
        assert.notEqual(firstId, secondId)
        if (animating) {
          assert.ok(
            intermediate(entry).length >= 5,
            key + ": no genuine enter frames",
          )
          assert.ok(
            intermediate(exit).filter(
              (x) => x.state === "closed" && x.inert && x.ariaHidden === "true",
            ).length >= 5,
            key + ": no genuine accessible exit frames",
          )
          assert.ok(exit.some((x) => x.animation === "rd-element-upload-out"))
          for (const frame of [...intermediate(entry), ...intermediate(exit)]) {
            assert.equal(frame.duration, "0.5s")
            assert.equal(frame.timing, "cubic-bezier(0.55, 0, 0.1, 1)")
          }
        } else {
          assert.equal(intermediate(entry).length, 0)
          assert.equal(intermediate(exit).length, 0)
        }
        await part("item-delete-trigger").focus()
        await page.keyboard.press("Enter")
        await host.getByText("No files selected.", { exact: true }).waitFor()
        assert.equal(
          await trigger.evaluate((node) => node === document.activeElement),
          true,
          key + ": keyboard focus was lost",
        )
        await row.waitFor({ state: "detached" })
        reports.push({ key, entry, exit })
        console.log(
          key,
          "enter",
          intermediate(entry).length,
          "exit",
          intermediate(exit).length,
        )
      } finally {
        await page.close()
      }
    }
  }
  assert.deepEqual(errors, [])
  await writeFile(
    resolve(output, "frames.json"),
    JSON.stringify(reports, null, 2),
  )
  console.log(
    "FileUpload Storybook motion, focus, logical removal and reduced-motion checks passed:",
    reports.length,
  )
} finally {
  await browser.close()
  if (server.listening)
    await new Promise<void>((resolve) => server.close(() => resolve()))
}
