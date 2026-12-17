/** Visual and interaction edge cases on the actual deployed-style Storybook. */
import assert from "node:assert/strict"
import { mkdir, readFile, realpath } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, type Locator, type Page } from "playwright"

const storybook = await realpath(
  process.env.STORYBOOK_DIR ?? "artifacts/storybook",
)
const output = resolve("artifacts/element-plus-storybook-overlay-edges")
await mkdir(output, { recursive: true })
const origin = "http://127.0.0.1:8765"
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
}
const frameworks = ["react", "vue", "svelte", "solid"]
const selected = (axis: string, value: string) =>
  !process.argv.some((arg) => arg.startsWith("--" + axis + "=")) ||
  process.argv.includes("--" + axis + "=" + value)
const box = async (locator: Locator) => {
  const rect = await locator.boundingBox()
  assert.ok(rect, "expected a visible element")
  return rect
}
const visible = (page: Page, scope: string, part: string) =>
  page.locator(`[data-scope="${scope}"][data-part="${part}"]:visible`)
const settled = (page: Page) => page.waitForTimeout(380)
const button = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true })

async function stack(page: Page) {
  return await visible(page, "toast", "root").evaluateAll((nodes) =>
    nodes
      .map((node) => {
        const rect = node.getBoundingClientRect()
        const body = node.querySelector("[data-rd-slot=toast-body]")!
        const close = node.querySelector("[data-part=close-trigger]")!
        return {
          y: rect.y,
          bottom: rect.bottom,
          x: rect.x,
          right: rect.right,
          bodyOpacity: getComputedStyle(body).opacity,
          closeOpacity: getComputedStyle(close).opacity,
        }
      })
      .sort((a, b) => a.y - b.y),
  )
}

const cases: {
  family: string
  scenario: string
  width?: number
  height?: number
  preset?: string
  reducedMotion?: "reduce"
  run: (page: Page) => Promise<void>
}[] = [
  {
    family: "dialog",
    scenario: "default",
    width: 320,
    height: 220,
    async run(page) {
      const trigger = button(page, "Review settings")
      await trigger.focus()
      await page.keyboard.press("Enter")
      const panel = visible(page, "dialog", "content")
      await panel.waitFor()
      await settled(page)
      const rect = await box(panel)
      // Theme Chalk's 15vh start must leave room for scrolling inside the
      // dialog, not allow the fixed viewport to clip the lower content.
      assert.ok(rect.y >= 0 && rect.y + rect.height <= 204.5)
      assert.ok(
        await panel.evaluate((node) => node.scrollHeight > node.clientHeight),
      )
      await panel.evaluate((node) => {
        node.scrollTop = node.scrollHeight
      })
      assert.ok(
        await panel.evaluate(
          (node) =>
            Math.abs(node.scrollHeight - node.clientHeight - node.scrollTop) <=
            1,
        ),
      )
      for (const key of ["Tab", "Shift+Tab", "Tab"]) {
        await page.keyboard.press(key)
        assert.ok(
          await panel.evaluate((node) => node.contains(document.activeElement)),
        )
      }
      await page.keyboard.press("Escape")
      await panel.waitFor({ state: "hidden" })
      assert.ok(
        await trigger.evaluate((node) => node === document.activeElement),
      )
    },
  },
  ...[360, 900].map((width) => ({
    family: "toast",
    scenario: "default",
    width,
    height: 640,
    async run(page: Page) {
      const trigger = button(page, "Show notification")
      for (let i = 0; i < 3; i++) await trigger.click()
      await page.mouse.move(0, 0)
      await settled(page)
      const rows = await stack(page)
      assert.equal(rows.length, 3)
      for (const [i, row] of rows.entries()) {
        assert.equal(row.bodyOpacity, "1")
        assert.equal(row.closeOpacity, "1")
        assert.ok(
          row.y >= 0 && row.bottom <= 640 && row.x >= 0 && row.right <= width,
        )
        // Pinned official notification/src/notify.ts uses GAP_SIZE = 16.
        if (i) assert.ok(Math.abs(row.y - rows[i - 1].bottom - 16) <= 1)
      }
      await page.screenshot({
        path: resolve(
          output,
          "toast-stack-" +
            page.viewportSize()!.width +
            "-" +
            (await page.locator("html").getAttribute("data-rd-theme")) +
            "-" +
            new URL(page.url()).searchParams.get("id") +
            ".png",
        ),
      })
      const middle = visible(page, "toast", "root").nth(1)
      await middle
        .getByRole("button", { name: "Dismiss Settings saved" })
        .click()
      await middle
        .page()
        .waitForFunction(
          () =>
            document.querySelectorAll(
              "[data-scope=toast][data-part=root][data-state=open]",
            ).length === 2,
        )
      await page.mouse.move(0, 0)
      // The primitive removes its exiting actor after 300ms, then reflows
      // the remaining cards. Wait for the exact painted gap, not a fixed
      // sleep that may sample the final few pixels of a transition under load.
      await page.waitForFunction(
        () => {
          const rows = [
            ...document.querySelectorAll("[data-scope=toast][data-part=root]"),
          ]
            .map((node) => node.getBoundingClientRect())
            .sort((a, b) => a.y - b.y)
          return (
            rows.length === 2 && Math.abs(rows[1].y - rows[0].bottom - 16) <= 1
          )
        },
        undefined,
        { timeout: 2500 },
      )
      const remaining = await stack(page)
      assert.equal(remaining.length, 2)
      assert.ok(Math.abs(remaining[1].y - remaining[0].bottom - 16) <= 1)
    },
  })),
  {
    family: "toast",
    scenario: "default",
    width: 900,
    height: 640,
    preset: "shadcn",
    async run(page) {
      const trigger = button(page, "Show notification")
      for (let i = 0; i < 3; i++) await trigger.click()
      await page.mouse.move(0, 0)
      await settled(page)
      const rows = await stack(page)
      assert.equal(rows.length, 3)
      assert.equal(
        rows.filter((row) => row.bodyOpacity === "0").length,
        2,
        "preserve Shadcn compact stack",
      )
      assert.ok(rows[1].y < rows[0].bottom)
    },
  },
  {
    family: "dialog",
    scenario: "default",
    width: 360,
    height: 640,
    reducedMotion: "reduce",
    async run(page) {
      await button(page, "Review settings").click()
      const panel = visible(page, "dialog", "content")
      await panel.waitFor()
      assert.equal(
        await panel.evaluate((n) => getComputedStyle(n).animationName),
        "none",
      )
      const trigger = button(page, "Review settings")
      await page.keyboard.press("Escape")
      await panel.waitFor({ state: "hidden" })
      // Closing the panel and returning focus can complete in separate tasks.
      // Reduced motion still must close without animation; only the focus assertion waits.
      const opener = await trigger.elementHandle()
      try {
        await page.waitForFunction(
          (node) => document.activeElement === node,
          opener,
          { timeout: 500 },
        )
      } finally {
        await opener.dispose()
      }
    },
  },
  ...(["element-plus", "shadcn"] as const).flatMap((preset) =>
    [
      { scenario: "custom-width", width: 900, requested: 260 },
      { scenario: "preferred-top", width: 900, requested: undefined },
      { scenario: "custom-width-narrow", width: 320, requested: 480 },
    ].map(({ scenario, width, requested }) => ({
      family: "popover",
      scenario,
      width,
      height: 640,
      preset,
      async run(page: Page) {
        const trigger = button(page, "Notification settings")
        await trigger.click()
        const panel = visible(page, "popover", "content")
        await panel.waitFor()
        await settled(page)
        const bounds = await box(panel)
        const anchor = await box(trigger)
        if (scenario === "preferred-top") {
          assert.match(
            (await panel.getAttribute("data-placement")) ?? "",
            /^top/,
          )
          assert.ok(bounds.y + bounds.height < anchor.y)
        }
        if (requested === 260) assert.ok(Math.abs(bounds.width - 260) <= 1)
        if (requested === 480)
          assert.ok(bounds.width < 480 && bounds.width >= 250)
        assert.ok(bounds.x >= 0 && bounds.x + bounds.width <= width + 1)
        await page.keyboard.press("Escape")
        await panel.waitFor({ state: "hidden" })
        assert.ok(
          await trigger.evaluate((node) => node === document.activeElement),
        )
      },
    })),
  ),
  ...(["element-plus", "shadcn"] as const).map((preset) => ({
    family: "popover",
    scenario: "content-only",
    width: 360,
    height: 640,
    preset,
    async run(page: Page) {
      const trigger = button(page, "Notification settings")
      await trigger.focus()
      await page.keyboard.press("Enter")
      const panel = page.getByRole("dialog", { name: "Notification settings" })
      await panel.waitFor()
      assert.equal(await panel.locator("[data-part=title]").count(), 0)
      assert.equal(await panel.locator("[data-part=close-trigger]").count(), 0)
      assert.ok(
        await panel
          .textContent()
          .then((text) => text?.includes("You can dismiss this popover")),
      )
      // Wait until the nonmodal dialog owns focus (there is no focusable child)
      // and its dismissal layer has mounted; then exercise the actual key.
      await page.waitForFunction(() => {
        const content = document.querySelector(
          '[data-scope="popover"][data-part="content"][data-state="open"]',
        )
        return content?.contains(document.activeElement)
      })
      await settled(page)
      await page.keyboard.press("Escape")
      await panel.waitFor({ state: "hidden" })
      assert.ok(
        await trigger.evaluate((node) => node === document.activeElement),
      )
      await trigger.click()
      await panel.waitFor()
      // Kit installs its dismissal layer on the next frame; wait for the
      // actual open transition before exercising pointer-outside dismissal.
      await settled(page)
      await page.mouse.click(1, 1)
      await panel.waitFor({ state: "hidden" })
    },
  })),
  {
    family: "popover",
    scenario: "default",
    width: 320,
    height: 220,
    async run(page) {
      const trigger = button(page, "Notification settings")
      await trigger.click()
      const panel = visible(page, "popover", "content")
      await panel.waitFor()
      await settled(page)
      const rect = await box(panel)
      assert.ok(
        rect.x >= 0 &&
          rect.y >= 0 &&
          rect.x + rect.width <= 320 &&
          rect.y + rect.height <= 220,
      )
      assert.ok(await panel.evaluate((n) => n.scrollHeight > n.clientHeight))
      await panel.evaluate((n) => {
        n.scrollTop = n.scrollHeight
      })
      const close = button(page, "Close")
      await close.click()
      await panel.waitFor({ state: "hidden" })
      assert.ok(await trigger.evaluate((n) => n === document.activeElement))
    },
  },
  {
    family: "tour",
    scenario: "default",
    async run(page) {
      const trigger = button(page, "Start workspace tour")
      await trigger.focus()
      await page.keyboard.press("Enter")
      const dialog = page.locator("dialog[open]")
      await dialog.waitFor()
      await button(page, "Next").click()
      await dialog.getByText("Invite teammates", { exact: true }).waitFor()
      await button(page, "Finish").click()
      await dialog.waitFor({ state: "hidden" })
      assert.ok(await trigger.evaluate((n) => n === document.activeElement))
      await trigger.press("Enter")
      await dialog.getByText("Find your projects", { exact: true }).waitFor()
      await button(page, "Close").click()
      await dialog.waitFor({ state: "hidden" })
    },
  },
  {
    family: "floatingpanel",
    scenario: "default",
    async run(page) {
      await button(page, "Open notes").click()
      const panel = visible(page, "floating-panel", "content")
      await panel.waitFor()
      await settled(page)
      const first = await box(panel)
      const drag = await box(visible(page, "floating-panel", "drag-trigger"))
      const { width, height } = page.viewportSize()!
      await page.mouse.move(drag.x + drag.width / 2, drag.y + drag.height / 2)
      await page.mouse.down()
      await page.mouse.move(width - 1, height - 1, { steps: 12 })
      await page.mouse.up()
      const moved = await box(panel)
      assert.ok(moved.x > first.x && moved.y > first.y)
      assert.ok(
        moved.x >= 0 &&
          moved.y >= 0 &&
          moved.x + moved.width <= width + 1 &&
          moved.y + moved.height <= height + 1,
      )
      await visible(page, "floating-panel", "close-trigger").click()
      await panel.waitFor({ state: "hidden" })
    },
  },
  ...["collapse", "collapsible"].flatMap((family) =>
    [
      { scenario: "small", headerHeight: 40, fontSize: 12, padding: 20 },
      { scenario: "default", headerHeight: 48, fontSize: 13, padding: 25 },
      { scenario: "large", headerHeight: 56, fontSize: 14, padding: 30 },
    ].map(({ scenario, headerHeight, fontSize, padding }) => ({
      family,
      scenario,
      async run(page: Page) {
        const accordion = family === "collapse"
        const trigger = visible(
          page,
          family,
          accordion ? "item-trigger" : "trigger",
        ).first()
        const panel = visible(
          page,
          family,
          accordion ? "item-content" : "content",
        ).first()
        const height = await box(trigger)
        assert.equal(height.height, headerHeight + (accordion ? 1 : 0))
        assert.equal(
          await trigger.evaluate((node) => getComputedStyle(node).fontSize),
          fontSize + "px",
        )
        if ((await trigger.getAttribute("aria-expanded")) === "false")
          await trigger.click()
        await panel.waitFor()
        await settled(page)
        assert.equal(
          await panel.evaluate((node) => getComputedStyle(node).fontSize),
          fontSize + "px",
        )
        assert.equal(
          await panel.evaluate((node) => getComputedStyle(node).paddingBottom),
          padding + "px",
        )
        // User interaction must still paint intermediate frames for each
        // semantic density, including expansion after a real close.
        const measure = async (opening: boolean) => {
          const selector = accordion
            ? "[data-scope=collapse][data-part=item-content]"
            : "[data-scope=collapsible][data-part=content]"
          await page.evaluate((selector) => {
            const state = { frames: [] as number[], running: true }
            Reflect.set(window, "densityFrames", state)
            const sample = () => {
              state.frames.push(
                document.querySelector(selector)?.getBoundingClientRect()
                  .height ?? 0,
              )
              if (state.running) requestAnimationFrame(sample)
            }
            sample()
          }, selector)
          await trigger.click()
          await settled(page)
          const frames = await page.evaluate(() => {
            const state = Reflect.get(window, "densityFrames") as {
              frames: number[]
              running: boolean
            }
            state.running = false
            return state.frames
          })
          const max = Math.max(...frames)
          assert.ok(max > 25)
          assert.ok(
            new Set(frames.filter((h) => h > 2 && h < max - 2)).size >= 3,
          )
          assert.ok(opening ? frames.at(-1)! > 25 : frames.at(-1)! < 2)
        }
        await measure(false)
        await measure(true)
      },
    })),
  ),
  {
    family: "collapse",
    scenario: "multiple",
    async run(page) {
      const triggers = visible(page, "collapse", "item-trigger")
      assert.equal(await triggers.count(), 3)
      assert.equal(await triggers.nth(0).getAttribute("aria-expanded"), "true")
      assert.equal(await triggers.nth(1).getAttribute("aria-expanded"), "true")
      await triggers.nth(0).press("Enter")
      await settled(page)
      assert.equal(await triggers.nth(0).getAttribute("aria-expanded"), "false")
      assert.equal(await triggers.nth(1).getAttribute("aria-expanded"), "true")
      await triggers.nth(0).press("Space")
      await settled(page)
      assert.equal(await triggers.nth(0).getAttribute("aria-expanded"), "true")
      assert.equal(await triggers.nth(1).getAttribute("aria-expanded"), "true")
      assert.ok(await triggers.nth(2).isDisabled())
      assert.equal(await triggers.nth(2).getAttribute("aria-expanded"), "false")
    },
  },
  {
    family: "collapse",
    scenario: "disabled",
    async run(page) {
      const first = visible(page, "collapse", "item-trigger").first()
      const before = await first.getAttribute("aria-expanded")
      assert.ok(await first.isDisabled())
      await first.click({ force: true })
      await settled(page)
      assert.equal(await first.getAttribute("aria-expanded"), before)
    },
  },
  {
    family: "collapsible",
    scenario: "disabled",
    async run(page) {
      const trigger = visible(page, "collapsible", "trigger")
      assert.ok(await trigger.isDisabled())
      assert.equal(await trigger.getAttribute("aria-expanded"), "false")
      await trigger.click({ force: true })
      assert.equal(await trigger.getAttribute("aria-expanded"), "false")
    },
  },
  {
    family: "dynamic",
    scenario: "tag-limit",
    async run(page) {
      const input = visible(page, "dynamic", "input")
      const tags = visible(page, "dynamic", "item")
      assert.equal(await tags.count(), 2)
      await input.fill("Overflow")
      await input.press("Enter")
      assert.equal(await tags.count(), 2)
      await visible(page, "dynamic", "item-delete-trigger").first().click()
      await input.fill("Design")
      await input.press("Enter")
      assert.deepEqual(
        await visible(page, "dynamic", "item-text").allTextContents(),
        ["Accessibility", "Design"],
      )
    },
  },
  {
    family: "colorpicker",
    scenario: "custom-presets",
    async run(page) {
      const trigger = visible(page, "color-picker", "trigger")
      const input = page.getByRole("textbox")
      await trigger.click()
      await input.waitFor()
      assert.equal(await input.inputValue(), "#525252")
      await input.fill("garbage")
      await input.press("Enter")
      assert.equal(await input.inputValue(), "#525252")
      await input.fill("#1234")
      await input.press("Escape")
      await input.waitFor({ state: "hidden" })
      await trigger.click()
      await input.waitFor()
      assert.equal(await input.inputValue(), "#525252")
      await input.press("Escape")
      await input.waitFor({ state: "hidden" })
    },
  },
  {
    family: "timer",
    scenario: "custom-labels",
    async run(page) {
      const area = visible(page, "timer", "area")
      assert.equal(await area.innerText(), "00:00:00")
      await button(page, "Start session").click()
      await page.waitForFunction(
        () =>
          document.querySelector("[data-scope=timer][data-part=area]")
            ?.textContent !== "00:00:00",
      )
      await button(page, "Pause session").click()
      const paused = await area.innerText()
      assert.notEqual(paused, "00:00:00")
      await page.waitForTimeout(1100)
      assert.equal(await area.innerText(), paused)
      await button(page, "Reset session").click()
      assert.equal(await area.innerText(), "00:00:00")
    },
  },
  ...[
    ["compact", 96],
    ["large", 256],
  ].map(([scenario, size]) => ({
    family: "qrcode",
    scenario: String(scenario),
    width: 320,
    height: 640,
    async run(page: Page) {
      const frame = visible(page, "qr-code", "frame")
      // Kit exports its scope as qr-code; a visible SVG is the primary QR.
      const svg = (await frame.count())
        ? frame
        : page.locator("[data-rd-recipe=qr-code] svg")
      const rect = await box(svg)
      assert.equal(rect.width, size)
      assert.equal(rect.height, size)
      assert.equal(
        await svg.evaluate((n) => getComputedStyle(n).backgroundColor),
        "rgb(255, 255, 255)",
      )
      assert.equal(
        await svg.locator("path").evaluate((n) => getComputedStyle(n).fill),
        "rgb(0, 0, 0)",
      )
      assert.ok((await svg.getAttribute("aria-label"))?.includes("QR code"))
      const path = await svg.locator("path").getAttribute("d")
      assert.ok(path && path.length > 100)
    },
  })),
]

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
let passed = 0
const failures: string[] = []
try {
  for (const framework of frameworks.filter((name) =>
    selected("framework", name),
  ))
    for (const theme of ["default", "dark"].filter((name) =>
      selected("theme", name),
    ))
      for (const test of cases.filter((test) =>
        selected("family", test.family),
      )) {
        const width = test.width ?? 360
        const height = test.height ?? 640
        const key = [
          framework,
          theme,
          test.family,
          test.scenario,
          test.preset ?? "element-plus",
          test.reducedMotion ?? "normal",
          width + "x" + height,
        ].join("-")
        const page = await browser.newPage({
          viewport: { width, height },
          reducedMotion: test.reducedMotion ?? "no-preference",
        })
        const errors: string[] = []
        page.on("pageerror", (error) => errors.push(error.message))
        await page.route(origin + "/**", async (route) => {
          try {
            const file = await realpath(
              resolve(storybook, "." + new URL(route.request().url()).pathname),
            )
            if (!file.startsWith(storybook + sep)) return await route.abort()
            await route.fulfill({
              body: await readFile(file),
              contentType: mime[extname(file)] ?? "application/octet-stream",
            })
          } catch {
            await route.abort()
          }
        })
        page.setDefaultTimeout(8000)
        try {
          await page.goto(
            origin +
              "/iframe.html?id=" +
              framework +
              "-" +
              test.family +
              "--" +
              test.scenario +
              "&viewMode=story&globals=readyPreset:" +
              (test.preset ?? "element-plus") +
              ";readyTheme:" +
              theme,
          )
          await page
            .locator('[data-ready-story][data-status="ready"]')
            .waitFor()
          assert.equal(
            await page.locator("html").getAttribute("data-rd-preset"),
            test.preset ?? "element-plus",
          )
          await test.run(page)
          assert.equal(
            await page.evaluate(() => document.documentElement.scrollWidth),
            width,
          )
          assert.deepEqual(errors, [])
          console.log(key, "OK")
          passed++
        } catch (error) {
          failures.push(key + ": " + String(error))
          console.error(key, error)
          await page
            .screenshot({ path: resolve(output, key + "-failure.png") })
            .catch(() => {})
        } finally {
          await page.close()
        }
      }
  console.log(passed + " real Storybook overlay edge groups passed")
  assert.deepEqual(failures, [])
} finally {
  await browser.close()
}
