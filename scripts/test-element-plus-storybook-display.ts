/** Inspect the actual Storybook Canvas, rather than only the standalone catalog fixture. */
import assert from "node:assert/strict"
import { mkdir, readFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium } from "playwright"

const built = resolve(process.env.STORYBOOK_DIR ?? "artifacts/storybook")
const output = resolve("artifacts/element-plus-storybook-display")
await mkdir(output, { recursive: true })
const origin = "http://storybook-display.test"
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
}
const filter = (key: string, values: string[]) =>
  values.filter((value) =>
    process.argv.some((arg) => arg.startsWith("--" + key + "="))
      ? process.argv.includes("--" + key + "=" + value)
      : true,
  )
const frameworks = filter("framework", ["react", "vue", "solid", "svelte"])
const modes = filter("mode", ["default", "dark"])
const widths = filter("width", ["900", "360"]).map(Number)
const families = filter("family", [
  "avatar",
  "avatargroup",
  "aspectratio",
  "calendar",
  "progress",
  "qrcode",
  "scrollarea",
  "separator",
  "splitter",
  "timer",
])
assert.ok(frameworks.length && modes.length && widths.length && families.length)
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const report = []
try {
  for (const framework of frameworks) {
    for (const mode of modes) {
      for (const width of widths) {
        const page = await browser.newPage({
          viewport: { width, height: 800 },
          reducedMotion: "no-preference",
        })
        const errors: string[] = []
        page.on("pageerror", (error) => errors.push(error.message))
        // Serve the real built static document unchanged, without reliance on
        // a network listener or development server that can trigger reloads.
        await page.route(origin + "/**", async (route) => {
          const path = resolve(
            built,
            "." + new URL(route.request().url()).pathname,
          )
          if (!path.startsWith(built + sep)) return route.abort()
          try {
            await route.fulfill({
              status: 200,
              body: await readFile(path),
              contentType: mime[extname(path)] ?? "application/octet-stream",
            })
          } catch {
            await route.abort()
          }
        })
        const part = (name: string) =>
          page.locator('[data-ready-story] [data-part="' + name + '"]')
        const open = async (family: string, scenario = "default") => {
          const url =
            origin +
            "/iframe.html?id=" +
            framework +
            "-" +
            family +
            "--" +
            scenario +
            "&viewMode=story&globals=readyPreset:element-plus;readyTheme:" +
            mode
          await page.mouse.move(5, 5)
          await page.goto(url)
          const host = page.locator("[data-ready-story][data-status=ready]")
          await host
            .locator(".rd-component")
            .first()
            .waitFor({ state: "visible" })
          assert.equal(
            await page.locator("html").getAttribute("data-rd-preset"),
            "element-plus",
          )
          assert.equal(
            await page.locator("html").getAttribute("data-rd-theme"),
            mode,
          )
          assert.ok(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            url + " overflows horizontally",
          )
          return host
        }
        const snap = (family: string, state: string) =>
          page.screenshot({
            path: resolve(
              output,
              [framework, mode, width, family, state].join("-") + ".png",
            ),
          })
        try {
          for (const family of families) {
            const host = await open(family)
            await snap(family, "default")
            if (family === "avatar") {
              assert.equal(
                await host.getByRole("img", { name: "Ada Lovelace" }).count(),
                1,
              )
              const root = await part("root").boundingBox()
              assert.ok(root && root.width === 40 && root.height === 40)
              await open(family, "status-dot")
              assert.ok(
                (await page.locator(".rd-avatar-dot").boundingBox())?.width ===
                  10,
              )
              await snap(family, "status-dot")
              await open(family, "image")
              const image = part("image")
              await image.waitFor({ state: "visible" })
              assert.ok(
                await image.evaluate(
                  (node) =>
                    (node as HTMLImageElement).complete &&
                    (node as HTMLImageElement).naturalWidth > 0,
                ),
              )
              await snap(family, "image")
            }
            if (family === "avatargroup") {
              assert.equal(await host.getByRole("img").count(), 4)
              assert.ok(
                await host
                  .getByRole("img", { name: "2 more people" })
                  .isVisible(),
              )
              const avatars = await host
                .locator(".rd-avatar-group-item")
                .evaluateAll((nodes) =>
                  nodes.map((node) => node.getBoundingClientRect().left),
                )
              assert.deepEqual(
                avatars.slice(1).map((left, i) => left - avatars[i]),
                [32, 32],
              )
              await open(family, "all")
              assert.equal(
                await page.locator(".rd-avatar-group-item").count(),
                5,
              )
            }
            if (family === "aspectratio") {
              const root = await part("root").boundingBox()
              assert.ok(
                root && Math.abs(root.width / root.height - 16 / 9) < 0.02,
              )
              await open(family, "square")
              const square = await part("root").boundingBox()
              assert.ok(square && Math.abs(square.width - square.height) < 1)
            }
            if (family === "calendar") {
              const date = (id: string) =>
                page.locator(
                  '[data-part=table-cell-trigger][data-value="' + id + '"]',
                )
              const normal = await date("2026-05-14").evaluate(
                (node) => getComputedStyle(node).backgroundColor,
              )
              await date("2026-05-14").hover()
              await page.waitForTimeout(250)
              assert.notEqual(
                await date("2026-05-14").evaluate(
                  (node) => getComputedStyle(node).backgroundColor,
                ),
                normal,
              )
              await date("2026-05-14").click()
              await date("2026-05-14")
                .and(page.locator("[data-selected]"))
                .waitFor()
              const disabled = date("2026-05-16")
              assert.equal(await disabled.getAttribute("aria-disabled"), "true")
              await disabled.click({ force: true })
              assert.ok(
                (await date("2026-05-14").getAttribute("data-selected")) !==
                  null,
              )
              await page.waitForTimeout(250)
              await snap(family, "selected")
              await part("next-trigger").click()
              await page.getByText("June 2026", { exact: true }).waitFor()
              await part("prev-trigger").click()
              await page.getByText("May 2026", { exact: true }).waitFor()
            }
            if (family === "progress") {
              const track = part("track"),
                range = part("range")
              assert.ok(
                Math.abs(
                  (await range.boundingBox())!.width /
                    (await track.boundingBox())!.width -
                    0.64,
                ) < 0.01,
              )
              await open(family, "indeterminate")
              const start = await range.evaluate(
                (node) => node.getBoundingClientRect().left,
              )
              await page.waitForTimeout(300)
              assert.notEqual(
                await range.evaluate(
                  (node) => node.getBoundingClientRect().left,
                ),
                start,
              )
              assert.equal(
                await range.evaluate(
                  (node) => getComputedStyle(node).animationDuration,
                ),
                "3s",
              )
              await page.waitForTimeout(1000)
              await snap(family, "indeterminate")
            }
            if (family === "qrcode") {
              const frame = part("frame")
              const box = await frame.boundingBox()
              assert.ok(box && box.width === 176 && box.height === 176)
              assert.equal(
                await frame.evaluate(
                  (node) => getComputedStyle(node).backgroundColor,
                ),
                "rgb(255, 255, 255)",
              )
              assert.equal(
                await part("pattern").evaluate(
                  (node) => getComputedStyle(node).fill,
                ),
                "rgb(0, 0, 0)",
              )
            }
            if (family === "scrollarea") {
              const thumb = part("thumb"),
                bar = part("scrollbar"),
                viewport = part("viewport")
              await page.mouse.move(5, 5)
              const opacity = () =>
                bar.evaluate((node) => Number(getComputedStyle(node).opacity))
              await page.waitForFunction(
                () =>
                  Number(
                    getComputedStyle(
                      document.querySelector("[data-part=scrollbar]")!,
                    ).opacity,
                  ) === 0,
              )
              assert.equal(await opacity(), 0)
              const fade = async (enter: boolean) => {
                await bar.evaluate((node) => {
                  const frames: number[] = []
                  const sample = () => {
                    frames.push(Number(getComputedStyle(node).opacity))
                    if (Reflect.get(window, "scrollbarSampling"))
                      requestAnimationFrame(sample)
                  }
                  Reflect.set(window, "scrollbarFrames", frames)
                  Reflect.set(window, "scrollbarSampling", true)
                  sample()
                })
                if (enter) await viewport.hover()
                else await page.mouse.move(5, 5)
                await page.waitForFunction(
                  (enter) =>
                    Number(
                      getComputedStyle(
                        document.querySelector("[data-part=scrollbar]")!,
                      ).opacity,
                    ) === (enter ? 1 : 0),
                  enter,
                )
                const frames: number[] = await bar.evaluate(() => {
                  Reflect.set(window, "scrollbarSampling", false)
                  return Reflect.get(window, "scrollbarFrames")
                })
                assert.ok(
                  new Set(
                    frames.filter((value) => value > 0.02 && value < 0.98),
                  ).size >= 2,
                  "scrollbar must paint intermediate fade frames",
                )
                assert.equal(
                  await bar.evaluate(
                    (node) => getComputedStyle(node).transitionDuration,
                  ),
                  enter ? "0.34s" : "0.12s",
                )
              }
              await fade(true)
              assert.equal(
                await thumb.evaluate((node) => getComputedStyle(node).opacity),
                "0.3",
              )
              await thumb.hover()
              assert.equal(
                await thumb.evaluate((node) => getComputedStyle(node).opacity),
                "0.5",
              )
              const before = await thumb.boundingBox()
              await viewport.hover()
              await page.mouse.wheel(0, 100)
              await page.waitForFunction(
                () =>
                  document.querySelector("[data-part=viewport]")!.scrollTop > 0,
              )
              assert.ok((await thumb.boundingBox())!.y > before!.y)
              await snap(family, "scrolled")
              await fade(false)
              await fade(true)
              const box = (await thumb.boundingBox())!
              await page.mouse.move(
                box.x + box.width / 2,
                box.y + box.height / 2,
              )
              await page.mouse.down()
              await page.mouse.move(5, 5, { steps: 10 })
              assert.equal(
                await opacity(),
                1,
                "dragging keeps the bar visible outside its root",
              )
              await page.mouse.up()
              // Restore visible keyboard focus and scroll position.
              await viewport.focus()
              await viewport.press("Home")
              await page.waitForFunction(
                () =>
                  document.querySelector("[data-part=viewport]")!.scrollTop ===
                  0,
              )
              await page.waitForFunction(
                () =>
                  Number(
                    getComputedStyle(
                      document.querySelector("[data-part=scrollbar]")!,
                    ).opacity,
                  ) === 1,
              )
              await page.emulateMedia({ reducedMotion: "reduce" })
              assert.equal(
                await bar.evaluate(
                  (node) => getComputedStyle(node).transitionProperty,
                ),
                "none",
              )
              await page.emulateMedia({ reducedMotion: "no-preference" })
            }
            if (family === "separator") {
              assert.equal((await part("root").boundingBox())?.height, 1)
              await open(family, "vertical")
              const divider = (await part("root").boundingBox())!
              const left = (await page
                .getByText("Workspace details", { exact: true })
                .boundingBox())!
              const right = (await page
                .getByText("Notification preferences", { exact: true })
                .boundingBox())!
              assert.equal(divider.width, 1)
              assert.ok(
                left.x + left.width < divider.x &&
                  divider.x + divider.width < right.x,
                "vertical divider must be between the adjacent labels",
              )
              assert.ok(
                Math.abs(
                  left.y + left.height / 2 - (divider.y + divider.height / 2),
                ) < 2,
                "vertical divider and labels share a row",
              )
              assert.ok(
                Math.abs(
                  right.y + right.height / 2 - (divider.y + divider.height / 2),
                ) < 2,
              )
              await snap(family, "vertical")
            }
            if (family === "splitter") {
              const handle = part("resize-trigger")
              const initial = Number(await handle.getAttribute("aria-valuenow"))
              const box = (await handle.boundingBox())!
              await page.mouse.move(
                box.x + box.width / 2,
                box.y + box.height / 2,
              )
              await page.mouse.down()
              await page.mouse.move(
                box.x + box.width / 2 + 40,
                box.y + box.height / 2,
                { steps: 5 },
              )
              await page.mouse.up()
              // Kit restores focus on animation frames after pointer release.
              // Observe settled pointer focus before switching modality.
              await page.evaluate(
                () =>
                  new Promise<void>((resolve) =>
                    requestAnimationFrame(() =>
                      requestAnimationFrame(() => resolve()),
                    ),
                  ),
              )
              const drag = Number(await handle.getAttribute("aria-valuenow"))
              assert.ok(drag > initial)
              assert.equal(
                await handle.evaluate(
                  (node) => getComputedStyle(node).outlineStyle,
                ),
                "none",
              )
              await handle.press("ArrowLeft")
              await page.waitForFunction(
                () =>
                  getComputedStyle(
                    document.querySelector("[data-part=resize-trigger]")!,
                  ).outlineStyle === "solid",
              )
              assert.equal(
                Number(await handle.getAttribute("aria-valuenow")),
                drag - 5,
              )
              assert.equal(
                await handle.evaluate(
                  (node) => getComputedStyle(node).outlineStyle,
                ),
                "solid",
              )
              await snap(family, "keyboard")
              await open(family, "vertical")
              const vertical = Number(
                await handle.getAttribute("aria-valuenow"),
              )
              await handle.focus()
              await handle.press("ArrowDown")
              assert.equal(
                Number(await handle.getAttribute("aria-valuenow")),
                vertical + 5,
              )
              await open(family, "disabled")
              assert.equal(await handle.getAttribute("aria-disabled"), "true")
              const disabled = Number(
                await handle.getAttribute("aria-valuenow"),
              )
              const disabledBox = (await handle.boundingBox())!
              await page.mouse.move(
                disabledBox.x + disabledBox.width / 2,
                disabledBox.y + disabledBox.height / 2,
              )
              await page.mouse.down()
              await page.mouse.move(
                disabledBox.x + disabledBox.width / 2 + 40,
                disabledBox.y + disabledBox.height / 2,
              )
              await page.mouse.up()
              assert.equal(
                Number(await handle.getAttribute("aria-valuenow")),
                disabled,
              )
            }
            if (family === "timer") {
              const area = part("area"),
                action = part("action-trigger")
              assert.equal(await area.textContent(), "00:00:00")
              await action.click()
              await page.waitForFunction(
                () =>
                  document.querySelector("[data-part=area]")?.textContent !==
                  "00:00:00",
              )
              await snap(family, "running")
              await action.click()
              const paused = await area.textContent()
              await page.waitForTimeout(1100)
              assert.equal(await area.textContent(), paused)
              await page.locator("[data-rd-slot=timer-reset]").click()
              assert.equal(await area.textContent(), "00:00:00")
            }
            report.push([framework, mode, width, family].join("/"))
          }
          assert.deepEqual(errors, [], framework + " browser errors")
        } finally {
          await page.close()
        }
      }
    }
  }
  console.log(
    "Actual Element Plus Storybook display groups passed:",
    report.length,
  )
} finally {
  await browser.close()
}
