/** Real native Storybook empty Select: popup surface, semantics and keyboard. */
import assert from "node:assert/strict"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium } from "playwright"

const root = resolve(process.env.STORYBOOK_DIST ?? "artifacts/storybook")
const origin = "http://storybook-select-empty.test"
const output = resolve("artifacts/storybook-select-empty")
await mkdir(output, { recursive: true })
const mime: Record<string, string> = {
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
const results: object[] = []
try {
  for (const framework of ["react", "vue", "svelte", "solid"]) {
    for (const preset of ["shadcn", "element-plus"]) {
      for (const mode of ["default", "dark"]) {
        const page = await browser.newPage({
          viewport: { width: 360, height: 640 },
          reducedMotion: "no-preference",
        })
        const key = [framework, preset, mode].join("-")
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
              status: 200,
              body: await readFile(file),
              contentType: mime[extname(file)] ?? "application/octet-stream",
            })
          } catch {
            await route.abort()
          }
        })
        try {
          await page.goto(
            origin +
              "/iframe.html?id=" +
              framework +
              "-select--empty&viewMode=story&globals=readyPreset:" +
              preset +
              ";readyTheme:" +
              mode,
          )
          const host = page.locator('[data-ready-story][data-status="ready"]')
          const part = (name: string) =>
            host.locator('[data-scope=select][data-part="' + name + '"]')
          const trigger = part("trigger"),
            panel = part("content")
          const message = host.locator(".rd-empty"),
            native = host.locator("select")
          await trigger.waitFor()
          assert.equal(
            await page.locator("html").getAttribute("data-rd-preset"),
            preset,
          )
          assert.equal(
            await page.locator("html").getAttribute("data-rd-theme"),
            mode,
          )
          assert.equal(await message.textContent(), "No workspaces available")
          assert.equal(await message.count(), 1)
          assert.equal(
            await message.isVisible(),
            false,
            "Closed empty text must be hidden",
          )
          assert.equal(await panel.isVisible(), false)
          const id = await message.getAttribute("id")
          assert.ok(id)
          for (const control of [trigger, native]) {
            assert.ok(
              (await control.getAttribute("aria-describedby"))
                ?.split(/\s+/)
                .includes(id),
            )
          }
          assert.equal(
            await trigger.evaluate(
              (node) =>
                node.closest("form")?.querySelector("select")?.value ?? "",
            ),
            "",
          )
          assert.equal(
            await native.evaluate((node: HTMLSelectElement) => node.value),
            "",
          )
          await page.screenshot({ path: resolve(output, key + "-closed.png") })
          await trigger.click()
          await message.waitFor()
          await panel.waitFor()
          await panel.and(page.locator(":focus")).waitFor()
          await page.waitForTimeout(400)
          assert.equal(await trigger.getAttribute("aria-expanded"), "true")
          assert.equal(
            await message.evaluate((node) =>
              Boolean(node.closest("[role=listbox]")),
            ),
            false,
            "Status must be outside the semantic listbox",
          )
          assert.equal(
            await message.evaluate((node) =>
              node.parentElement
                ?.querySelector("[role=listbox]")
                ?.contains(node),
            ),
            false,
          )
          assert.equal(await panel.getByRole("option").count(), 0)
          assert.equal(await panel.getAttribute("aria-describedby"), id)
          const panelRect = await panel.boundingBox(),
            msgRect = await message.boundingBox()
          assert.ok(panelRect && msgRect)
          assert.ok(panelRect.height >= 30, "No blank 14px popup")
          assert.ok(
            Math.abs(panelRect.x - msgRect.x) < 1 &&
              Math.abs(panelRect.y - msgRect.y) < 1 &&
              Math.abs(panelRect.width - msgRect.width) < 1 &&
              Math.abs(panelRect.height - msgRect.height) < 1,
            "The message must be inside the actual painted popup surface",
          )
          if (preset === "element-plus")
            assert.ok(
              Math.abs(panelRect.height - 42) <= 1,
              "Theme Chalk empty popup height",
            )
          assert.equal(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            true,
          )
          await page.screenshot({ path: resolve(output, key + "-open.png") })
          for (const keypress of ["ArrowDown", "ArrowUp", "Home", "End"]) {
            await page.keyboard.press(keypress)
            assert.equal(
              await native.evaluate((node: HTMLSelectElement) => node.value),
              "",
            )
            const dangling = await panel.evaluate((node) => {
              const id = node.getAttribute("aria-activedescendant")
              return Boolean(id && !document.getElementById(id))
            })
            assert.equal(dangling, false)
          }
          // Enter cannot select the non-option message, whether Kit leaves
          // the popup open or dismisses it after an empty activation request.
          await page.keyboard.press("Enter")
          assert.equal(
            await native.evaluate((node: HTMLSelectElement) => node.value),
            "",
          )
          if ((await trigger.getAttribute("aria-expanded")) === "false") {
            await panel.waitFor({ state: "hidden" })
            await trigger.click()
            await panel.waitFor()
          }
          // Kit transfers focus on the next animation frame after reopening.
          // Wait for that real focus transfer, rather than synthesizing focus.
          await panel.and(page.locator(":focus")).waitFor()
          await page.keyboard.press("Escape")
          await panel.waitFor({ state: "hidden" })
          await message.waitFor({ state: "hidden" })
          assert.equal(await trigger.getAttribute("aria-expanded"), "false")
          assert.equal(
            await message.getAttribute("id"),
            id,
            "Description remains stable",
          )
          assert.equal(
            await native.evaluate((node: HTMLSelectElement) => node.value),
            "",
          )
          assert.deepEqual(errors, [])
          results.push({
            key,
            panelRect,
            msgRect,
            message: await message.textContent(),
          })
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
  console.log("Select empty popup, 16 actual Storybook scenarios verified.")
} finally {
  await browser.close()
}
