/** Real Storybook coverage of free text, async suggestions and IME. */
import assert from "node:assert/strict"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, type Page } from "playwright"

const root = resolve(process.env.STORYBOOK_DIST ?? "artifacts/storybook")
const out = resolve("artifacts/storybook-autocomplete")
await mkdir(out, { recursive: true })
const origin = "http://storybook-autocomplete.test"
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
}
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const records: string[] = []
const match = (key: string, value: string) =>
  !process.argv.some((arg) => arg.startsWith("--" + key + "=")) ||
  process.argv.includes("--" + key + "=" + value)

async function open(
  page: Page,
  framework: string,
  preset: string,
  story: string,
  theme: string,
) {
  await page.goto(
    `${origin}/iframe.html?id=${framework}-autocomplete--${story}&viewMode=story&globals=readyPreset:${preset};readyTheme:${theme}`,
  )
  await page
    .locator('[data-ready-story="Autocomplete"][data-status=ready]')
    .waitFor()
  assert.equal(
    await page.locator("html").getAttribute("data-rd-preset"),
    preset,
  )
  return page.getByRole("combobox", { name: "City" })
}

try {
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    if (!match("framework", framework)) continue
    for (const preset of ["element-plus", "shadcn"]) {
      if (!match("preset", preset)) continue
      for (const theme of ["default", "dark"]) {
        if (!match("theme", theme)) continue
        const page = await browser.newPage({
          viewport: { width: theme === "dark" ? 320 : 900, height: 720 },
          reducedMotion: "reduce",
        })
        page.setDefaultTimeout(6_000)
        const errors: string[] = []
        page.on("pageerror", (error) => errors.push(error.message))
        await page.route(origin + "/**", async (route) => {
          const file = resolve(
            root,
            "." + new URL(route.request().url()).pathname,
          )
          if (!file.startsWith(root + sep)) return route.abort()
          try {
            await route.fulfill({
              body: await readFile(file),
              contentType: mime[extname(file)] ?? "application/octet-stream",
            })
          } catch {
            await route.abort()
          }
        })
        const key = [framework, preset, theme].join("-")
        const input = await open(page, framework, preset, "default", theme)
        try {
          const list = page.getByRole("listbox", { name: "City" })
          assert.equal(await input.getAttribute("aria-expanded"), "false")
          await input.focus()
          await page
            .getByRole("status")
            .filter({ hasText: "Loading suggestions" })
            .waitFor()
          await page.getByRole("option", { name: "Paris" }).waitFor()
          const box = await list.boundingBox()
          const inputBox = await input.boundingBox()
          assert.ok(
            box && inputBox && Math.abs(box.width - inputBox.width) <= 2,
          )
          assert.ok(
            box.x >= 0 &&
              box.x + box.width <= (theme === "dark" ? 320 : 900) + 1,
          )
          assert.notEqual(
            await list.evaluate(
              (node) => getComputedStyle(node).backgroundColor,
            ),
            "rgba(0, 0, 0, 0)",
          )
          if (preset === "element-plus") {
            assert.equal(
              await page
                .getByRole("option", { name: "Paris" })
                .evaluate((node) => node.getBoundingClientRect().height),
              34,
            )
            assert.equal(Math.round(inputBox.height), 32)
          }
          await input.press("ArrowDown")
          const id = await input.getAttribute("aria-activedescendant")
          assert.equal(
            id,
            await page
              .getByRole("option", { name: "Paris" })
              .getAttribute("id"),
          )
          await input.press("Enter")
          assert.equal(await input.inputValue(), "Paris")
          assert.equal(await input.getAttribute("aria-expanded"), "false")
          assert.equal(
            await input.evaluate((node) => document.activeElement === node),
            true,
          )

          // Let the first provider start. It intentionally ignores cancellation
          // and finishes after the faster second query.
          await input.fill("p")
          await page.waitForTimeout(340)
          await input.fill("s")
          await page.getByRole("option", { name: "Seattle" }).waitFor()
          await page.waitForTimeout(260)
          assert.deepEqual(await page.getByRole("option").allTextContents(), [
            "Seattle",
          ])
          await page.getByRole("option", { name: "Seattle" }).click()
          assert.equal(await input.inputValue(), "Seattle")

          await input.fill("Kyoto")
          await page
            .getByRole("status")
            .filter({ hasText: "No matching cities" })
            .waitFor()
          await input.press("Escape")
          assert.equal(await input.inputValue(), "Kyoto")
          assert.equal(await input.getAttribute("aria-expanded"), "false")
          assert.equal(
            await input.evaluate((node) => document.activeElement === node),
            true,
          )

          await input.evaluate((node: HTMLInputElement) => {
            const set = Object.getOwnPropertyDescriptor(
              HTMLInputElement.prototype,
              "value",
            )!.set!
            node.dispatchEvent(
              new CompositionEvent("compositionstart", { bubbles: true }),
            )
            set.call(node, "東")
            node.dispatchEvent(
              new InputEvent("input", {
                bubbles: true,
                data: "東",
                isComposing: true,
              }),
            )
          })
          await page.waitForTimeout(450)
          assert.equal(await input.getAttribute("aria-expanded"), "false")
          await input.evaluate((node: HTMLInputElement) => {
            const set = Object.getOwnPropertyDescriptor(
              HTMLInputElement.prototype,
              "value",
            )!.set!
            set.call(node, "東京")
            node.dispatchEvent(
              new CompositionEvent("compositionend", {
                bubbles: true,
                data: "東京",
              }),
            )
            node.dispatchEvent(
              new InputEvent("input", { bubbles: true, data: "東京" }),
            )
          })
          await page.getByRole("option", { name: "東京" }).waitFor()
          await input.press("Tab")
          await list.waitFor({ state: "hidden" })
          assert.equal(await input.inputValue(), "東京")
          assert.equal(await input.getAttribute("aria-expanded"), "false")

          const typing = await open(
            page,
            framework,
            preset,
            "input-only",
            theme,
          )
          await typing.focus()
          assert.equal(await typing.getAttribute("aria-expanded"), "false")
          await typing.fill("p")
          await typing.press("Escape")
          await page.waitForTimeout(830)
          assert.equal(await typing.getAttribute("aria-expanded"), "false")

          const disabled = await open(
            page,
            framework,
            preset,
            "disabled",
            theme,
          )
          assert.equal(await disabled.isDisabled(), true)
          const readOnly = await open(
            page,
            framework,
            preset,
            "read-only",
            theme,
          )
          await readOnly.focus()
          assert.equal(await readOnly.getAttribute("readonly"), "")
          assert.equal(await readOnly.getAttribute("aria-expanded"), "false")
          if (theme === "default") {
            // Mount the same public consumer inside the actual Ready Dialog.
            // The first Escape is owned by the list; the second by the dialog.
            await page.goto(
              `${origin}/iframe.html?id=${framework}-dialog--default&viewMode=story&globals=readyPreset:${preset};readyTheme:${theme}`,
            )
            const trigger = page.getByRole("button", {
              name: "Review settings",
            })
            await trigger.click()
            const dialog = page.getByRole("dialog")
            await dialog.waitFor()
            await dialog.evaluate(
              (dialog, framework) => {
                const host = document.createElement(
                  "destyler-ready-story",
                ) as HTMLElement & {
                  definition: object
                  setArgs(args: object): void
                }
                const args = {
                  label: "Nested city",
                  name: "city",
                  value: "Paris",
                  getSuggestions: (query: string) => [
                    { value: query || "Paris" },
                  ],
                  debounce: 0,
                }
                host.id = "autocomplete-composition"
                host.definition = {
                  name: "Autocomplete",
                  framework,
                  demo: { args },
                  initialOnly: [],
                }
                host.setArgs(args)
                const form = document.createElement("form")
                form.append(host)
                dialog.append(form)
              },
              framework[0].toUpperCase() + framework.slice(1),
            )
            const nested = page.getByRole("combobox", { name: "Nested city" })
            await nested.focus()
            await dialog.getByRole("option", { name: "Paris" }).waitFor()
            assert.equal(
              await nested.evaluate((node) =>
                new FormData((node as HTMLInputElement).form!).get("city"),
              ),
              "Paris",
            )
            await page.locator("#autocomplete-composition").evaluate((node) => {
              ;(node as HTMLElement & { setArgs(args: object): void }).setArgs({
                label: "Nested city",
                name: "city",
                value: "Tokyo",
                getSuggestions: (query: string) => [
                  { value: query || "Paris" },
                ],
                debounce: 0,
              })
            })
            await page
              .getByRole("option", { name: "Paris" })
              .waitFor({ state: "hidden" })
            assert.equal(await nested.inputValue(), "Tokyo")
            await nested.press("ArrowDown")
            await dialog.getByRole("option", { name: "Tokyo" }).waitFor()
            await nested.press("Escape")
            await dialog.getByRole("listbox").waitFor({ state: "hidden" })
            assert.equal(await dialog.isVisible(), true)
            assert.equal(
              await nested.evaluate((node) => document.activeElement === node),
              true,
            )
            await nested.press("Escape")
            await dialog.waitFor({ state: "hidden" })
            // The trap may restore focus on a later animation frame.
            await trigger.and(page.locator(":focus")).waitFor()
          }
          assert.deepEqual(errors, [])
          records.push(key)
          console.log("PASS", key)
        } catch (error) {
          await page
            .screenshot({ path: resolve(out, key + "-failed.png") })
            .catch(() => {})
          throw new Error(key, { cause: error })
        } finally {
          await page.close()
        }
      }
    }
  }
} finally {
  await browser.close()
  await writeFile(
    resolve(out, "results.json"),
    JSON.stringify(records, null, 2),
  )
}
assert.ok(records.length > 0)
console.log(`Autocomplete: ${records.length} native Storybook profiles passed.`)
