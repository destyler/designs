/** Exercise previously uncovered form states in the actual Storybook Canvas.
 * Theme Chalk supplies the error/required and disabled Select styling, while
 * standalone Label extends the upstream density scale. */
import assert from "node:assert/strict"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, type Locator } from "playwright"

const root = resolve(process.env.STORYBOOK_DIST ?? "artifacts/storybook")
const origin = "http://storybook.test"
const output = resolve("artifacts/element-plus-storybook-form-edges")
await mkdir(output, { recursive: true })
const media: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
}
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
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
      contentType: media[extname(file)] ?? "application/octet-stream",
    })
  } catch {
    await route.abort()
  }
})
const style = (node: Locator, pseudo: string | null = null) =>
  node.evaluate((element, pseudo) => {
    const css = getComputedStyle(element, pseudo)
    return {
      backgroundColor: css.backgroundColor,
      boxShadow: css.boxShadow,
      color: css.color,
      cursor: css.cursor,
      height: css.height,
      content: css.content,
      marginInlineEnd: css.marginInlineEnd,
    }
  }, pseudo)

const results: object[] = []
const danger = "rgb(245, 108, 108) 0px 0px 0px 1px inset"
const primary = "rgb(64, 158, 255) 0px 0px 0px 1px inset"
try {
  for (const framework of ["react", "vue", "svelte", "solid"]) {
    for (const mode of ["default", "dark"] as const) {
      const page = await context.newPage()
      const errors: string[] = []
      page.on("pageerror", (error) => errors.push(error.message))
      const open = async (story: string) => {
        await page.goto(
          origin +
            "/iframe.html?id=" +
            framework +
            "-select--" +
            story +
            "&viewMode=story&globals=readyPreset:element-plus;readyTheme:" +
            mode,
        )
        const host = page.locator('[data-ready-story][data-status="ready"]')
        const part = (name: string) =>
          host.locator("[data-scope=select][data-part=" + name + "]")
        await part("trigger").waitFor()
        assert.equal(
          await page.locator("html").getAttribute("data-rd-preset"),
          "element-plus",
        )
        assert.equal(
          await page.locator("html").getAttribute("data-rd-theme"),
          mode,
        )
        return { host, part, trigger: part("trigger"), panel: part("content") }
      }
      const settle = () => page.waitForTimeout(350)
      const checked = async (story: string) => {
        await page.screenshot({
          path: resolve(output, framework + "-" + mode + "-" + story + ".png"),
        })
        results.push({ framework, mode, story })
      }

      const labelColor =
        mode === "default" ? "rgb(96, 98, 102)" : "rgb(207, 211, 220)"
      const invalid = await open("invalid")
      assert.equal((await style(invalid.part("label"))).color, labelColor)
      assert.equal((await style(invalid.part("label"))).height, "22px")
      assert.equal(await invalid.trigger.getAttribute("aria-invalid"), "true")
      assert.equal((await style(invalid.trigger)).boxShadow, danger)
      await invalid.trigger.hover()
      await settle()
      assert.equal((await style(invalid.trigger)).boxShadow, danger)
      await invalid.trigger.click()
      await invalid.panel.waitFor({ state: "visible" })
      await settle()
      assert.equal(
        (await style(invalid.trigger)).boxShadow,
        danger,
        "Invalid Select must stay red while expanded",
      )
      await checked("invalid-open")
      await page.keyboard.press("Escape")
      await invalid.panel.waitFor({ state: "hidden" })
      assert.equal((await style(invalid.trigger)).boxShadow, danger)

      const disabled = await open("disabled")
      assert.equal((await style(disabled.part("label"))).color, labelColor)
      assert.equal(await disabled.trigger.isDisabled(), true)
      const disabledFill =
        mode === "default" ? "rgb(245, 247, 250)" : "rgb(38, 39, 39)"
      const disabledStyle = await style(disabled.trigger)
      assert.equal(disabledStyle.backgroundColor, disabledFill)
      assert.equal(disabledStyle.cursor, "not-allowed")
      await disabled.trigger.hover({ force: true })
      await settle()
      assert.equal(
        (await style(disabled.trigger)).boxShadow,
        disabledStyle.boxShadow,
      )
      assert.equal(
        (await style(disabled.trigger)).backgroundColor,
        disabledFill,
      )
      await disabled.trigger.click({ force: true })
      assert.equal(await disabled.panel.isVisible(), false)
      await checked("disabled-hover")

      const required = await open("required")
      assert.equal(await required.trigger.getAttribute("aria-required"), "true")
      const asterisk = await style(required.part("label"), "::before")
      assert.equal(asterisk.content, '"*"')
      assert.equal(asterisk.color, "rgb(245, 108, 108)")
      assert.equal(asterisk.marginInlineEnd, "4px")
      await checked("required-label")

      for (const [story, height] of [
        ["small", "24px"],
        ["default", "32px"],
        ["large", "40px"],
        ["filled", "32px"],
      ] as const) {
        const select = await open(story)
        assert.equal((await style(select.trigger)).height, height)
        assert.notEqual(
          (await style(select.part("label"), "::before")).content,
          '"*"',
        )
        await select.trigger.focus()
        await select.trigger.hover()
        await settle()
        assert.equal(
          (await style(select.trigger)).boxShadow,
          primary,
          "Pointer hover must not obscure focus",
        )
        await select.trigger.press("Enter")
        await select.panel.waitFor({ state: "visible" })
        await settle()
        assert.equal((await style(select.trigger)).boxShadow, primary)
        const unavailable = select.host.getByRole("option", {
          name: "Enterprise (unavailable)",
        })
        assert.equal(await unavailable.getAttribute("aria-disabled"), "true")
        // Real keyboard selection must ignore the disabled option.
        await page.keyboard.press("End")
        await page.keyboard.press("Enter")
        await select.panel.waitFor({ state: "hidden" })
        assert.equal(await select.part("value-text").textContent(), "Studio")
        await checked(story + "-keyboard")
      }
      for (const [story, fontSize, height] of [
        ["small", "12px", "22px"],
        ["default", "14px", "22px"],
        ["large", "16px", "24px"],
      ] as const) {
        await page.goto(
          origin +
            "/iframe.html?id=" +
            framework +
            "-label--" +
            story +
            "&viewMode=story&globals=readyPreset:element-plus;readyTheme:" +
            mode,
        )
        const label = page.locator(
          '[data-ready-story][data-status="ready"] [data-rd-recipe=label]',
        )
        await label.waitFor()
        const typography = await label.evaluate((node) => ({
          fontSize: getComputedStyle(node).fontSize,
          height: getComputedStyle(node).height,
        }))
        assert.deepEqual(typography, { fontSize, height })
        await checked("label-" + story)
      }
      const openFamily = async (story: string) => {
        await page.goto(
          origin +
            "/iframe.html?id=" +
            framework +
            "-" +
            story +
            "&viewMode=story&globals=readyPreset:element-plus;readyTheme:" +
            mode,
        )
        const host = page.locator('[data-ready-story][data-status="ready"]')
        await host.locator("[data-rd-recipe]").first().waitFor()
        return (name: string) => host.locator("[data-part=" + name + "]")
      }

      const otp = await openFamily("otpinput--masked")
      const digits = otp("input")
      assert.equal(await digits.count(), 6)
      await digits.first().focus()
      await page.keyboard.type("123456")
      const values = () =>
        digits.evaluateAll((nodes) =>
          nodes.map((node) => (node as HTMLInputElement).value),
        )
      assert.deepEqual(await values(), ["1", "2", "3", "4", "5", "6"])
      assert.deepEqual(
        await digits.evaluateAll((nodes) =>
          nodes.map((node) => (node as HTMLInputElement).type),
        ),
        Array(6).fill("password"),
      )
      await page.keyboard.press("Backspace")
      assert.deepEqual(await values(), ["1", "2", "3", "4", "5", ""])
      await checked("otp-masked-keyboard")

      const decimal = await openFamily("numberinput--decimal")
      const decimalInput = decimal("input")
      const expectNumber = async (expected: string) => {
        await page.waitForFunction(
          (expected) =>
            document.querySelector<HTMLInputElement>(
              "[data-ready-story] [data-scope=number-input][data-part=input]",
            )?.value === expected,
          expected,
        )
      }
      assert.equal(await decimalInput.inputValue(), "2.5")
      await decimalInput.press("ArrowUp")
      await expectNumber("3")
      await decimalInput.press("ArrowDown")
      await expectNumber("2.5")
      await checked("numberinput-decimal-keyboard")

      const readonly = await openFamily("numberinput--read-only")
      assert.equal(await readonly("increment-trigger").isDisabled(), true)
      assert.equal(await readonly("decrement-trigger").isDisabled(), true)
      const readonlyValue = await readonly("input").inputValue()
      await readonly("input").press("ArrowUp")
      await settle()
      assert.equal(await readonly("input").inputValue(), readonlyValue)
      await checked("numberinput-readonly-keyboard")

      const fieldset = await openFamily("fieldset--disabled")
      assert.equal(await fieldset("input").isDisabled(), true)
      await checked("fieldset-disabled-child")

      const radios = await openFamily("radiogroup--horizontal")
      const radioInputs = radios("item").locator("input")
      assert.equal(await radioInputs.count(), 3)
      assert.equal(await radioInputs.nth(2).isDisabled(), true)
      await radioInputs.nth(1).focus()
      await page.keyboard.press("ArrowRight")
      assert.deepEqual(
        await radioInputs.evaluateAll((nodes) =>
          nodes.map((node) => (node as HTMLInputElement).checked),
        ),
        [true, false, false],
      )
      await checked("radio-keyboard-skip-disabled")

      const slider = await openFamily("slider--vertical")
      const thumb = slider("thumb")
      assert.equal(await thumb.getAttribute("aria-valuenow"), "50")
      await thumb.press("ArrowUp")
      await page.waitForFunction(
        () =>
          document
            .querySelector("[data-ready-story] [data-part=thumb]")
            ?.getAttribute("aria-valuenow") === "55",
      )
      assert.equal(await thumb.getAttribute("aria-valuenow"), "55")
      await checked("slider-vertical-keyboard")

      assert.deepEqual(errors, [])
      await page.close()
      console.log(framework + "/" + mode + ": Form edges passed")
    }
  }
} finally {
  await writeFile(
    resolve(output, "results.json"),
    JSON.stringify(results, null, 2),
  )
  await browser.close()
}
console.log("Element Plus form edges: " + results.length + " passed.")
