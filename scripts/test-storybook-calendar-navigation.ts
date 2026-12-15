/** Real Storybook Calendar selection navigation, across both presets. */
import assert from "node:assert/strict"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, type Page } from "playwright"

const root = resolve(process.env.STORYBOOK_DIST ?? "artifacts/storybook")
const output = resolve("artifacts/storybook-calendar-navigation")
await mkdir(output, { recursive: true })
const origin = "http://storybook-calendar-navigation.test"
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
const selected = (page: Page, iso: string) =>
  page.locator(
    '[data-part=table-cell-trigger][data-value="' + iso + '"][data-selected]',
  )
const day = (page: Page, iso: string) =>
  page.locator('[data-part=table-cell-trigger][data-value="' + iso + '"]')
const month = (page: Page) => page.locator(".rd-calendar-month")
const todayISO = new Date().toISOString().slice(0, 10)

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
      "-calendar--" +
      story +
      "&viewMode=story&globals=readyPreset:" +
      preset +
      ";readyTheme:default",
  )
  await page
    .locator('[data-ready-story][data-status="ready"] [role=grid]')
    .waitFor()
  assert.equal(
    await page.locator("html").getAttribute("data-rd-preset"),
    preset,
  )
  return { page, errors }
}

try {
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    for (const preset of ["shadcn", "element-plus"]) {
      async function run(
        story: string,
        width: number,
        verify: (page: Page) => Promise<void>,
      ) {
        const key = [framework, preset, story, width].join("-")
        const { page, errors } = await open(framework, preset, story, width)
        try {
          await verify(page)
          assert.equal(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            true,
          )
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
      for (const story of ["default", "selection-navigation"])
        await run(story, 900, async (page) => {
          const controls = page.locator(".rd-calendar-controller button")
          assert.deepEqual(await controls.allTextContents(), [
            "Previous Month",
            "Today",
            "Next Month",
          ])
          const prev = controls.nth(0),
            today = controls.nth(1),
            next = controls.nth(2)
          assert.equal(await month(page).textContent(), "May 2026")
          assert.deepEqual(
            await page.locator("[data-part=table-header]").allTextContents(),
            ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
          )
          if (preset === "element-plus") {
            const a = await prev.boundingBox(),
              b = await today.boundingBox(),
              c = await next.boundingBox()
            assert.ok(a && b && c)
            assert.equal(a.height, 24)
            assert.ok(
              Math.abs(a.x + a.width - b.x) <= 1 &&
                Math.abs(b.x + b.width - c.x) <= 1,
              "Theme Chalk visually joined controls",
            )
          }
          await next.click()
          await selected(page, "2026-06-01").waitFor()
          assert.equal(await month(page).textContent(), "June 2026")
          await prev.click()
          await selected(page, "2026-05-01").waitFor()
          const outside = day(page, "2026-04-26")
          assert.notEqual(await outside.getAttribute("aria-disabled"), "true")
          await outside.click()
          await selected(page, "2026-04-26").waitFor()
          assert.equal(await month(page).textContent(), "April 2026")
          await today.click()
          await selected(page, todayISO).waitFor()
        })
      await run("default", 320, async (page) => {
        const controls = page.locator(".rd-calendar-controller button")
        assert.equal(await controls.count(), 3)
        for (const control of await controls.all()) {
          const box = await control.boundingBox()
          assert.ok(
            box && box.x >= 0 && box.x + box.width <= 320,
            "Narrow viewport keeps controller accessible",
          )
        }
        await page
          .getByRole("button", { name: "Next Month", exact: true })
          .click()
        await selected(page, "2026-06-01").waitFor()
      })
      await run("constrained-navigation", 900, async (page) => {
        const prev = page.getByRole("button", {
          name: "Previous Month",
          exact: true,
        })
        const next = page.getByRole("button", {
          name: "Next Month",
          exact: true,
        })
        assert.equal(await prev.isDisabled(), true)
        const today = page.getByRole("button", { name: "Today", exact: true })
        assert.equal(
          await today.isDisabled(),
          todayISO < "2026-05-10" ||
            todayISO > "2026-06-15" ||
            todayISO === "2026-06-01",
        )
        await next.click()
        await selected(page, "2026-06-02").waitFor()
        assert.equal(await next.isDisabled(), true)
        assert.equal(
          await day(page, "2026-06-01").getAttribute("aria-disabled"),
          "true",
        )
        await day(page, "2026-06-01").click({ force: true })
        assert.equal(await selected(page, "2026-06-02").count(), 1)
        await prev.click()
        await selected(page, "2026-05-10").waitFor()
        assert.equal(await prev.isDisabled(), true)
      })
      await run("controlled-veto", 900, async (page) => {
        for (const name of ["Next Month", "Previous Month", "Today"]) {
          await page.getByRole("button", { name, exact: true }).click()
          assert.equal(await month(page).textContent(), "May 2026")
          assert.equal(await selected(page, "2026-05-15").count(), 1)
        }
        await day(page, "2026-04-26").click()
        assert.equal(await month(page).textContent(), "May 2026")
        assert.equal(await selected(page, "2026-05-15").count(), 1)
      })
      await run("localized-navigation", 900, async (page) => {
        const controls = page.locator(".rd-calendar-controller button")
        assert.deepEqual(await controls.allTextContents(), [
          "上个月",
          "今天",
          "下个月",
        ])
        await page.getByRole("button", { name: "下个月", exact: true }).click()
        await selected(page, "2026-06-01").waitFor()
        assert.equal(await month(page).textContent(), "2026年6月")
      })
      await run("browse-only", 900, async (page) => {
        assert.equal(await page.locator(".rd-calendar-controller").count(), 0)
        for (const part of ["prev-trigger", "next-trigger"]) {
          const bounds = await page.locator(`[data-part=${part}]`).boundingBox()
          const minimum = preset === "element-plus" ? 24 : 28
          assert.ok(
            bounds && bounds.width >= minimum && bounds.height >= minimum,
          )
        }
        await page.locator("[data-part=next-trigger]").click()
        assert.equal(await month(page).textContent(), "June 2026")
        assert.equal(
          await page
            .locator("[data-part=table-cell-trigger][data-selected]")
            .count(),
          0,
        )
        await page.locator("[data-part=prev-trigger]").click()
        await selected(page, "2026-05-15").waitFor()
      })
    }
  }
  await writeFile(
    resolve(output, "results.json"),
    JSON.stringify(results, null, 2),
  )
  console.log(
    "Calendar selection navigation, " +
      results.length +
      " actual Storybook scenarios verified.",
  )
} finally {
  await browser.close()
}
