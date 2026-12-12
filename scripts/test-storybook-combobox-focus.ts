/** Real Storybook Combobox focus opening, across both presets. */
import assert from "node:assert/strict"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, type Page } from "playwright"

const root = resolve(process.env.STORYBOOK_DIST ?? "artifacts/storybook")
const output = resolve("artifacts/storybook-combobox-focus")
await mkdir(output, { recursive: true })
const origin = "http://storybook-combobox-focus.test"
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
}
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const results: object[] = []
async function open(
  framework: string,
  preset: string,
  story: string,
  width: number,
) {
  const page = await browser.newPage({
    viewport: { width, height: 840 },
    reducedMotion: "no-preference",
  })
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.route(origin + "/**", async (route) => {
    const file = resolve(root, "." + new URL(route.request().url()).pathname)
    if (!file.startsWith(root + sep)) return route.abort()
    try {
      await route.fulfill({
        status: 200,
        body: await readFile(file),
        contentType: mime[extname(file)] ?? "application/octet-stream",
      })
    } catch {
      await route.abort()
    }
  })
  await page.goto(
    origin +
      "/iframe.html?id=" +
      framework +
      "-combobox--" +
      story +
      "&viewMode=story&globals=readyPreset:" +
      preset +
      ";readyTheme:default",
  )
  await page
    .locator('[data-ready-story][data-status="ready"] [role=combobox]')
    .waitFor()
  assert.equal(
    await page.locator("html").getAttribute("data-rd-preset"),
    preset,
  )
  return { page, errors }
}

async function expectOpen(page: Page, expected: boolean) {
  const input = page.getByRole("combobox")
  await page.waitForFunction(
    (value) =>
      document
        .querySelector('[role="combobox"]')
        ?.getAttribute("aria-expanded") === String(value),
    expected,
  )
  // The state must stay settled, not briefly toggle then reopen.
  await page.waitForTimeout(120)
  assert.equal(await input.getAttribute("aria-expanded"), String(expected))
}
try {
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    for (const preset of ["shadcn", "element-plus"]) {
      for (const story of [
        "default",
        "focus-open",
        "focus-open-selected",
        "focus-open-disabled",
        "focus-open-read-only",
      ]) {
        const key = [framework, preset, story].join("-")
        const { page, errors } = await open(framework, preset, story, 900)
        try {
          const input = page.getByRole("combobox")
          const trigger = page.getByRole("button", { name: "Show options" })
          const clear = page.getByRole("button", { name: "Clear selection" })
          // Real preceding/following focusable controls avoid relying on browser chrome.
          await page.evaluate(() => {
            const host = document.querySelector("[data-ready-story]")!
            for (const [id, position] of [
              ["before-combobox", "beforebegin"],
              ["after-combobox", "afterend"],
            ] as const) {
              const button = document.createElement("button")
              button.id = id
              button.textContent = id
              host.insertAdjacentElement(position, button)
            }
          })
          const before = page.locator("#before-combobox")
          await expectOpen(page, false)
          if (story === "focus-open-disabled") {
            assert.equal(await input.isDisabled(), true)
            assert.equal(await trigger.isDisabled(), true)
            await before.focus()
            await page.keyboard.press("Tab")
            await expectOpen(page, false)
          } else if (story === "focus-open-read-only") {
            assert.equal(await input.getAttribute("readonly"), "")
            const value = await input.inputValue()
            assert.equal(value, "Ada Lovelace")
            await input.focus()
            await expectOpen(page, false)
            await input.press("ArrowDown")
            await input.press("A")
            await trigger.click()
            assert.equal(await clear.isVisible(), true)
            await clear.click()
            await expectOpen(page, false)
            assert.equal(await input.inputValue(), value)
          } else if (story === "default") {
            await input.focus()
            await input.click()
            await expectOpen(page, false)
            await trigger.click()
            await expectOpen(page, true)
            await trigger.click()
            await expectOpen(page, false)
          } else {
            if (story === "focus-open-selected")
              assert.equal(await input.inputValue(), "Ada Lovelace")
            await before.focus()
            await page.keyboard.press("Tab")
            await expectOpen(page, true)
            assert.equal(
              await input.evaluate(
                (element) => element.ownerDocument.activeElement === element,
              ),
              true,
            )
            await input.press("Escape")
            await expectOpen(page, false)
            await input.click()
            await expectOpen(page, true)
            await input.press("Escape")
            await expectOpen(page, false)
            await before.focus()
            await trigger.click()
            await expectOpen(page, true)
            await trigger.click()
            await expectOpen(page, false)
            await before.focus()
            const transitions = await input.evaluate((element) => {
              const values: string[] = []
              const observer = new MutationObserver((records) => {
                for (const record of records) values.push(record.oldValue ?? "")
              })
              observer.observe(element, {
                attributes: true,
                attributeFilter: ["aria-expanded"],
                attributeOldValue: true,
              })
              Reflect.set(window, "__comboboxFocusTransitions", values)
              return values.length
            })
            assert.equal(transitions, 0)
            await input.click()
            await expectOpen(page, true)
            const firstClick = await page.evaluate(
              () =>
                Reflect.get(window, "__comboboxFocusTransitions") as string[],
            )
            assert.deepEqual(
              firstClick,
              ["false"],
              "First focus/click must open only once",
            )
            await page.getByRole("option", { name: "Grace Hopper" }).click()
            await expectOpen(page, false)
            assert.equal(await input.inputValue(), "Grace Hopper")
            await input.press("Tab")
            await expectOpen(page, false)
            await page.keyboard.press("Shift+Tab")
            await expectOpen(page, true)
            await input.press("Escape")
            await expectOpen(page, false)
            await before.focus()
            await clear.click()
            await expectOpen(page, false)
            assert.equal(await input.inputValue(), "")
            await before.focus()
            await page.keyboard.press("Tab")
            await expectOpen(page, true)
            await input.fill("Grace")
            await expectOpen(page, true)
            assert.equal(await page.getByRole("option").count(), 1)
            await input.press("Escape")
            await expectOpen(page, false)
            assert.equal(await input.inputValue(), "")
            await input.click()
            await expectOpen(page, true)
            assert.equal(await page.getByRole("option").count(), 4)
          }
          assert.deepEqual(errors, [], key)
          await page.screenshot({ path: resolve(output, key + ".png") })
          results.push({ key })
          console.log("PASS", key)
        } catch (error) {
          await page
            .screenshot({ path: resolve(output, key + "-failed.png") })
            .catch(() => {})
          throw new Error(key, { cause: error })
        } finally {
          await page.close()
        }
      }
    }
  }
  await writeFile(
    resolve(output, "results.json"),
    JSON.stringify(results, null, 2),
  )
  console.log(
    "Combobox focus opening, " +
      results.length +
      " actual Storybook scenarios verified.",
  )
} finally {
  await browser.close()
}
