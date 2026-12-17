/** Exercise real Storybook controls and the GPU and fallback rendering paths. */
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium } from "playwright"
import type { BrowserContext, Page } from "playwright"

const origin = "http://storybook-glass.test"
const dist = resolve(process.env.STORYBOOK_DIST ?? "artifacts/storybook")
const mime: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".woff2": "font/woff2",
}
const profiles = ["react", "vue", "svelte", "solid"]
const switchTarget = "[data-scope=switch][data-part=thumb]"
const sliderTarget = "[data-scope=slider][data-part=thumb]"
const checkboxTarget = "[data-scope=checkbox][data-part=control]"
const buttonTarget = "button[data-liquid-glass-target]"

async function serve(context: BrowserContext) {
  await context.route(origin + "/**", async (route) => {
    const file = resolve(dist, "." + new URL(route.request().url()).pathname)
    if (!file.startsWith(dist + sep)) return route.abort()
    try {
      await route.fulfill({
        body: await readFile(file),
        contentType: mime[extname(file)] ?? "application/octet-stream",
      })
    } catch {
      await route.abort()
    }
  })
}
async function open(page: Page, framework: string, preset = "shadcn") {
  await page.goto(
    origin +
      "/iframe.html?id=plugins-liquid-glass--" +
      framework +
      "&viewMode=story&globals=readyPreset:" +
      preset +
      ";readyTheme:default",
  )
  await page.getByRole("heading", { name: "Liquid Glass" }).waitFor()
  for (const target of [
    buttonTarget,
    switchTarget,
    sliderTarget,
    checkboxTarget,
  ]) {
    await page.locator(target + "[data-liquid-glass]").waitFor()
  }
}
async function keyboard(page: Page, expectedPresses = 1) {
  const button = page.getByRole("button", { name: "Press glass" })
  await button.focus()
  await page.keyboard.press("Enter")
  assert.equal(
    await page.locator(".rd-glass-demo output").textContent(),
    `Pressed ${expectedPresses}`,
  )
  const toggle = page.getByRole("switch", { name: "Ambient sound" })
  await toggle.focus()
  await page.keyboard.press("Space")
  assert.ok(
    await toggle.evaluate((el) =>
      el instanceof HTMLInputElement
        ? el.checked
        : el.getAttribute("aria-checked") === "true",
    ),
  )
  const thumb = page.getByRole("slider", { name: "Brightness" })
  assert.equal(await thumb.getAttribute("aria-valuenow"), "50")
  await thumb.focus()
  await page.keyboard.press("ArrowRight")
  assert.equal(await thumb.getAttribute("aria-valuenow"), "55")
  assert.equal(
    await thumb.evaluate((el) => document.activeElement === el),
    true,
  )
  const check = page.getByRole("checkbox", { name: "Share with studio" })
  await check.focus()
  await page.keyboard.press("Space")
  assert.equal(
    await check.evaluate((el) => (el as HTMLInputElement).checked),
    true,
  )
}
const executablePath = process.env.CHROMIUM_PATH
const browser = await chromium.launch({
  executablePath,
  args: [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader",
  ],
})
try {
  const context = await browser.newContext({
    viewport: { width: 720, height: 620 },
  })
  await serve(context)
  for (const framework of profiles) {
    for (const preset of ["shadcn", "element-plus"]) {
      const page = await context.newPage()
      const errors: string[] = []
      page.on("pageerror", (error) => errors.push(error.message))
      await open(page, framework, preset)
      const output = page.locator(
        sliderTarget + '[data-liquid-glass="webgl"] canvas',
      )
      await output.waitFor()
      const pixels = () =>
        output.evaluate((el) => {
          const canvas = el as HTMLCanvasElement
          const rgba = canvas
            .getContext("2d")!
            .getImageData(0, 0, canvas.width, canvas.height).data
          return {
            visible: rgba.some(
              (value, index) => index % 4 === 3 && value > 200,
            ),
            signature: canvas.toDataURL(),
          }
        })
      assert.ok(
        (await pixels()).visible,
        framework + " must draw real lens pixels",
      )
      assert.equal(await output.getAttribute("aria-hidden"), "true")
      assert.equal(
        await output.evaluate((el) => getComputedStyle(el).pointerEvents),
        "none",
      )
      const baseline = (await pixels()).signature
      const slider = page.getByRole("slider")
      await slider.hover()
      await page.waitForFunction(
        ({ selector, baseline }) =>
          document
            .querySelector<HTMLCanvasElement>(selector + " canvas")
            ?.toDataURL() !== baseline,
        { selector: sliderTarget, baseline },
      )
      // A pointer over the decorative canvas still presses the native button.
      const button = page.getByRole("button", { name: "Press glass" })
      await button.hover()
      await page.mouse.down()
      await page.waitForFunction((selector) => {
        const lens = document.querySelector<HTMLElement>(selector + " canvas")
        return lens
          ? new DOMMatrix(getComputedStyle(lens).transform).a > 1.07
          : false
      }, buttonTarget)
      await page.mouse.up()
      assert.equal(
        await page.locator(".rd-glass-demo output").textContent(),
        "Pressed 1",
      )
      await keyboard(page, 2)
      assert.deepEqual(errors, [])
      if (
        process.env.GLASS_SCREENSHOT &&
        framework === "react" &&
        preset === "shadcn"
      ) {
        await page.screenshot({ path: process.env.GLASS_SCREENSHOT })
      }
      await page.close()
    }
  }

  const lostContext = await browser.newContext()
  await serve(lostContext)
  await lostContext.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (
      type: string,
      options?: unknown,
    ) {
      const ctx = Reflect.apply(get, this, [
        type,
        options,
      ]) as RenderingContext | null
      if (type === "webgl2" && ctx) {
        window.addEventListener(
          "rd-test-lose-context",
          () =>
            (ctx as WebGL2RenderingContext)
              .getExtension("WEBGL_lose_context")
              ?.loseContext(),
          { once: true },
        )
      }
      return ctx
    } as typeof get
  })
  const lost = await lostContext.newPage()
  await open(lost, "react")
  await lost
    .locator(buttonTarget + '[data-liquid-glass="webgl"] canvas')
    .waitFor()
  await lost.evaluate(() =>
    window.dispatchEvent(new Event("rd-test-lose-context")),
  )
  await lost.locator(buttonTarget + '[data-liquid-glass="fallback"]').waitFor()
  assert.equal(await lost.locator(".rd-liquid-glass-lens:visible").count(), 0)
  await keyboard(lost)
  await lostContext.close()

  const reduced = await context.newPage()
  await reduced.emulateMedia({ reducedMotion: "reduce" })
  await open(reduced, "react")
  const lens = reduced.locator(
    sliderTarget + '[data-liquid-glass="webgl"] canvas',
  )
  await lens.waitFor()
  const before = await lens.evaluate((el) =>
    (el as HTMLCanvasElement).toDataURL(),
  )
  await reduced.getByRole("slider").hover()
  await reduced.waitForTimeout(180)
  assert.equal(
    await lens.evaluate((el) => (el as HTMLCanvasElement).toDataURL()),
    before,
  )
  await reduced.emulateMedia({ forcedColors: "active" })
  await lens.waitFor({ state: "hidden" })
  await reduced.close()
} finally {
  await browser.close()
}

const noGpu = await chromium.launch({
  executablePath,
  args: ["--disable-webgl"],
})
try {
  const context = await noGpu.newContext({
    viewport: { width: 360, height: 620 },
  })
  await serve(context)
  for (const framework of profiles) {
    const page = await context.newPage()
    await open(page, framework)
    assert.equal(
      await page.locator('[data-liquid-glass="fallback"]').count(),
      4,
    )
    assert.equal(await page.locator(".rd-liquid-glass-lens:visible").count(), 0)
    await keyboard(page)
    await page.close()
  }
} finally {
  await noGpu.close()
}
console.log(
  "Liquid Glass: 8 WebGL, 4 no-WebGL, context loss, reduced-motion and forced-colors profiles passed.",
)
