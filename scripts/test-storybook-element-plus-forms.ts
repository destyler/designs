/** Test actual Storybook Canvas user input, not only standalone reference fixtures. */
import assert from "node:assert/strict"
import { mkdir, readFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, type Locator, type Page } from "playwright"

const root = resolve(process.env.STORYBOOK_DIST ?? "artifacts/storybook")
const origin = "http://storybook.test"
const output = resolve("artifacts/storybook-element-plus-forms")
await mkdir(output, { recursive: true })
const mediaTypes: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
}
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
// Serve the actual production build's resources via Playwright. No fake
// components, fixtures, or CSS are injected; this is the real iframe entry.
const context = await browser.newContext({
  viewport: { width: 360, height: 640 },
  reducedMotion: "no-preference",
})
await context.route(origin + "/**", async (route) => {
  const file = resolve(root, "." + new URL(route.request().url()).pathname)
  if (!file.startsWith(root + sep)) return route.abort()
  try {
    await route.fulfill({
      status: 200,
      body: await readFile(file),
      contentType: mediaTypes[extname(file)] ?? "application/octet-stream",
    })
  } catch {
    await route.abort()
  }
})
const part = (host: Locator, part: string) =>
  host.locator(`[data-part="${part}"]`)
const rect = async (locator: Locator) =>
  await locator.evaluate((node) => {
    const r = node.getBoundingClientRect()
    return {
      x: r.x,
      y: r.y,
      width: r.width,
      height: r.height,
      bottom: r.bottom,
    }
  })

async function openStory(
  framework: string,
  family: string,
  variant: string,
  mode: "default" | "dark",
  preset = "element-plus",
): Promise<{ page: Page; host: Locator; errors: string[] }> {
  const page = await context.newPage()
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto(
    origin +
      `/iframe.html?id=${framework}-${family}--${variant}&viewMode=story&globals=readyPreset:${preset};readyTheme:${mode}`,
  )
  const host = page.locator('[data-ready-story][data-status="ready"]')
  await host.locator("[data-rd-recipe]").first().waitFor()
  assert.equal(
    await page.locator("html").getAttribute("data-rd-preset"),
    preset,
  )
  assert.equal(await page.locator("html").getAttribute("data-rd-theme"), mode)
  return { page, host, errors }
}
async function checkArrow(page: Page, host: Locator, target: Locator) {
  const trigger = await rect(part(host, "control"))
  const panel = await rect(target)
  const gap =
    panel.y >= trigger.bottom
      ? panel.y - trigger.bottom
      : trigger.y - panel.bottom
  assert.ok(Math.abs(gap - 12) <= 1, `Combobox panel gap ${gap}px`)
  const arrow = await part(host, "positioner").evaluate((node) => {
    const css = getComputedStyle(node, "::before")
    return [css.content, css.width, css.height]
  })
  assert.deepEqual(arrow, ['""', "10px", "10px"])
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  )
  assert.ok(
    panel.x >= 0 &&
      panel.y >= 0 &&
      panel.bottom <= (page.viewportSize()?.height ?? 640),
  )
}
let checked = 0
try {
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    for (const mode of ["default", "dark"] as const) {
      const combobox = await openStory(framework, "combobox", "default", mode)
      const { page, host } = combobox
      const input = part(host, "input")
      await input.click()
      await input.fill("Grace")
      await part(host, "content").waitFor()
      await page.waitForTimeout(350)
      await checkArrow(page, host, part(host, "content"))
      await page.screenshot({
        path: resolve(output, `${framework}-${mode}-combobox-open.png`),
      })
      await page.keyboard.press("ArrowDown")
      await page.keyboard.press("Enter")
      assert.equal(await input.inputValue(), "Grace Hopper")
      await input.fill("No-matching-value")
      const empty = host.getByRole("status")
      await empty.waitFor()
      await page.waitForTimeout(350)
      await checkArrow(page, host, empty)
      await page.screenshot({
        path: resolve(output, `${framework}-${mode}-combobox-empty.png`),
      })
      assert.equal(
        (await rect(part(host, "content"))).height,
        0,
        "Empty listbox must not leave a border stripe",
      )
      const emptyStyle = await empty.evaluate((node) => {
        const css = getComputedStyle(node)
        return [css.borderTopWidth, css.backgroundColor, css.boxShadow]
      })
      assert.equal(emptyStyle[0], "1px")
      assert.notEqual(emptyStyle[1], "rgba(0, 0, 0, 0)")
      assert.notEqual(emptyStyle[2], "none")
      await page.keyboard.press("Escape")
      await empty.waitFor({ state: "hidden" })
      // The natural centered Canvas gives the popup more space above when
      // the viewport is short. The arrow and gutter must follow the flip.
      await page.setViewportSize({ width: 360, height: 180 })
      await input.click()
      await input.fill("Grace")
      await part(host, "content").waitFor()
      await page.waitForTimeout(350)
      await checkArrow(page, host, part(host, "content"))
      assert.ok(
        (
          await part(host, "content").getAttribute("data-placement")
        )?.startsWith("top"),
      )
      assert.deepEqual(combobox.errors, [])
      await page.close()

      const slider = await openStory(framework, "slider", "default", mode)
      const thumb = part(slider.host, "thumb")
      const valueText = part(slider.host, "value-text")
      assert.equal(await valueText.getAttribute("aria-hidden"), "true")
      assert.equal(
        await valueText.isVisible(),
        false,
        "Value popup must not appear at rest",
      )
      await thumb.hover()
      await slider.page.waitForTimeout(350)
      assert.equal(
        await valueText.isVisible(),
        true,
        "Value popup missing on hover",
      )
      assert.equal(
        await valueText.textContent(),
        await thumb.getAttribute("aria-valuenow"),
      )
      const bubble = await rect(valueText)
      const handle = await rect(thumb)
      assert.ok(Math.abs(bubble.height - 32) < 1)
      assert.ok(Math.abs(handle.y - bubble.bottom - 11) < 2)
      await slider.page.screenshot({
        path: resolve(output, `${framework}-${mode}-slider-hover.png`),
      })
      const start = await thumb.getAttribute("aria-valuenow")
      await slider.page.mouse.move(
        handle.x + handle.width / 2,
        handle.y + handle.height / 2,
      )
      await slider.page.mouse.down()
      await slider.page.mouse.move(
        handle.x + handle.width / 2 + 55,
        handle.y + handle.height / 2,
        { steps: 7 },
      )
      assert.equal(await valueText.isVisible(), true)
      assert.equal(
        await valueText.textContent(),
        await thumb.getAttribute("aria-valuenow"),
      )
      assert.notEqual(await thumb.getAttribute("aria-valuenow"), start)
      await slider.page.mouse.up()
      await slider.page.mouse.move(359, 639)
      await slider.page.waitForTimeout(350)
      assert.equal(await valueText.isVisible(), false)
      await slider.page.emulateMedia({ reducedMotion: "reduce" })
      await thumb.press("ArrowRight")
      assert.equal(
        await valueText.isVisible(),
        true,
        "Keyboard focus reveals current value",
      )
      assert.equal(
        await valueText.textContent(),
        await thumb.getAttribute("aria-valuenow"),
      )
      assert.equal(
        await valueText.evaluate(
          (node) => getComputedStyle(node).transitionDuration,
        ),
        "0s",
      )
      assert.deepEqual(slider.errors, [])
      await slider.page.close()

      const disabled = await openStory(framework, "slider", "disabled", mode)
      const disabledThumb = part(disabled.host, "thumb")
      await disabledThumb.hover()
      await disabled.page.waitForTimeout(350)
      assert.equal(await part(disabled.host, "value-text").isVisible(), false)
      assert.equal(await disabledThumb.getAttribute("aria-disabled"), "true")
      assert.deepEqual(disabled.errors, [])
      await disabled.page.close()
      checked++
      console.log(`Element Plus Storybook forms: ${framework}/${mode} passed`)
    }
    const shadcn = await openStory(
      framework,
      "slider",
      "default",
      "default",
      "shadcn",
    )
    await part(shadcn.host, "thumb").hover()
    assert.equal(
      await part(shadcn.host, "value-text").isVisible(),
      false,
      "Shadcn appearance should be unchanged",
    )
    await shadcn.page.close()
  }
  console.log(
    `Actual Storybook: ${checked} Element Plus framework/mode form interactions and four Shadcn slider regressions passed`,
  )
} finally {
  await browser.close()
}
