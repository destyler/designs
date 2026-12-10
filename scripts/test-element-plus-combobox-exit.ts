/** Filtered and empty Combobox popups must not replace their exit frames. */
import assert from "node:assert/strict"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, type Locator, type Page } from "playwright"

const root = resolve(process.env.STORYBOOK_DIST ?? "artifacts/storybook")
const output = resolve("artifacts/element-plus-combobox-exit")
await mkdir(output, { recursive: true })
const origin = "http://storybook.test"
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

const part = (host: Locator, name: string) =>
  host.locator(`[data-scope=combobox][data-part=${name}]`)
const results: object[] = []

async function openStory(
  page: Page,
  framework: string,
  mode: string,
  preset: string,
  story = "default",
  args = "",
) {
  await page.goto(
    origin +
      `/iframe.html?id=${framework}-combobox--${story}&viewMode=story&globals=readyPreset:${preset};readyTheme:${mode}${args ? "&args=" + args : ""}`,
  )
  const host = page.locator('[data-ready-story][data-status="ready"]')
  await part(host, "input").waitFor()
  assert.equal(
    await page.locator("html").getAttribute("data-rd-preset"),
    preset,
  )
  assert.equal(await page.locator("html").getAttribute("data-rd-theme"), mode)
  return host
}
type Frame = {
  state: string | null
  items: string[]
  message: string | null
  height: number
  opacity: number
  isHidden: boolean
}
async function inspect(host: Locator) {
  return host.evaluate((node): Frame => {
    const list = node.querySelector<HTMLElement>("[data-part=content]")!
    const status = node.querySelector<HTMLElement>(".rd-combobox-empty")
    const surface = status ?? list
    return {
      state: list.getAttribute("data-state"),
      items: [...list.querySelectorAll("[data-part=item-text]")].map(
        (el) => el.textContent ?? "",
      ),
      message: status?.textContent?.trim() ?? null,
      height: surface.getBoundingClientRect().height,
      opacity: Number(getComputedStyle(surface).opacity),
      isHidden: list.hidden,
    }
  })
}
async function sampleExit(host: Locator, action: () => Promise<void>) {
  const before = await inspect(host)
  await host.evaluate((node) => {
    const samples: Array<{
      state: string | null
      items: string[]
      message: string | null
      height: number
      opacity: number
      isHidden: boolean
    }> = []
    const initial = performance.now()
    const collect = () => {
      const list = node.querySelector<HTMLElement>("[data-part=content]")!
      const status = node.querySelector<HTMLElement>(".rd-combobox-empty")
      const surface = status ?? list
      samples.push({
        state: list.getAttribute("data-state"),
        items: [...list.querySelectorAll("[data-part=item-text]")].map(
          (el) => el.textContent ?? "",
        ),
        message: status?.textContent?.trim() ?? null,
        height: surface.getBoundingClientRect().height,
        opacity: Number(getComputedStyle(surface).opacity),
        isHidden: list.hidden,
      })
    }
    const sample = new Promise<typeof samples>((done) => {
      let start: number | undefined
      const tick = () => {
        collect()
        if (samples.at(-1)?.state === "closed" && start === undefined)
          start = performance.now()
        if (
          (start !== undefined && performance.now() - start > 360) ||
          performance.now() - initial > 3000
        )
          done(samples)
        else requestAnimationFrame(tick)
      }
      tick()
    })
    Reflect.set(window, "comboboxExitFrames", sample)
  })
  await action()
  const frames = (await host
    .page()
    .evaluate(
      async () => await Reflect.get(window, "comboboxExitFrames"),
    )) as Frame[]
  const visibleExit = frames.filter((f) => f.state === "closed" && !f.isHidden)
  assert.ok(
    visibleExit.some((f) => f.opacity > 0.02 && f.opacity < 0.98),
    "Must paint intermediate exit frames",
  )
  for (const frame of visibleExit) {
    assert.deepEqual(
      frame.items,
      before.items,
      "Do not swap filtered items during exit",
    )
    assert.equal(
      frame.message,
      before.message,
      "Do not replace the empty status during exit",
    )
    assert.ok(
      frame.height <= before.height + 1,
      "Exit cannot grow beyond the settled open panel",
    )
  }
  assert.equal(
    frames.at(-1)?.isHidden,
    true,
    "Kit exit presence must eventually hide",
  )
  return { before, frames }
}
try {
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    for (const mode of ["default", "dark"]) {
      const page = await context.newPage()
      const errors: string[] = []
      page.on("pageerror", (error) => errors.push(error.message))
      for (const [query, expected, method] of [
        ["Grace", ["Grace Hopper"], "escape"],
        ["Grace", ["Grace Hopper"], "select"],
        ["No-matching-value", [], "escape"],
      ] as const) {
        const host = await openStory(page, framework, mode, "element-plus")
        const input = part(host, "input")
        await input.fill(query)
        await part(host, "content").waitFor({ state: "attached" })
        await page.waitForFunction(() => {
          const content = document.querySelector<HTMLElement>(
            "[data-scope=combobox][data-part=content]",
          )
          return content?.dataset.state === "open"
        })
        await page.waitForTimeout(350)
        assert.deepEqual((await inspect(host)).items, expected)
        const motion = await sampleExit(host, async () => {
          if (method === "escape") await page.keyboard.press("Escape")
          else await host.getByRole("option", { name: "Grace Hopper" }).click()
        })
        assert.equal(
          await input.inputValue(),
          method === "select" ? "Grace Hopper" : "",
        )
        assert.equal(await host.locator(".rd-combobox-empty").count(), 0)
        // Reopen to the unfiltered collection; exiting snapshot is visual-only.
        await part(host, "trigger").click()
        await part(host, "content").waitFor({ state: "visible" })
        assert.equal((await inspect(host)).items.length, 4)
        await page.keyboard.press("Escape")
        await part(host, "content").waitFor({ state: "hidden" })
        results.push({ framework, mode, query, method, ...motion })
      }
      // Reopen during the real exit, not after a guessed timeout.
      const rapid = await openStory(page, framework, mode, "element-plus")
      await part(rapid, "input").fill("Grace")
      await part(rapid, "content").waitFor({ state: "visible" })
      await page.waitForTimeout(350)
      await page.keyboard.press("Escape")
      await page.waitForFunction(() => {
        const content = document.querySelector<HTMLElement>(
          "[data-scope=combobox][data-part=content]",
        )
        return content?.dataset.state === "closed" && !content.hidden
      })
      await part(rapid, "trigger").press("Enter")
      await page.waitForFunction(() => {
        const content = document.querySelector<HTMLElement>(
          "[data-scope=combobox][data-part=content]",
        )
        return content?.dataset.state === "open" && !content.hidden
      })
      assert.equal((await inspect(rapid)).items.length, 4)
      await page.keyboard.press("Escape")
      await part(rapid, "content").waitFor({ state: "hidden" })
      const disabled = await openStory(
        page,
        framework,
        mode,
        "element-plus",
        "disabled",
        "defaultValue:ada",
      )
      const input = part(disabled, "input")
      assert.equal(await input.inputValue(), "Ada Lovelace")
      const inputStyle = await input.evaluate((node) => {
        const css = getComputedStyle(node)
        return [css.color, css.webkitTextFillColor, css.opacity]
      })
      const officialColor =
        mode === "dark" ? "rgb(141, 144, 149)" : "rgb(168, 171, 178)"
      assert.deepEqual(inputStyle, [officialColor, officialColor, "1"])
      // Reduced-motion uses the same snapshot but exits immediately rather than
      // waiting for a hardcoded timer.
      await page.emulateMedia({ reducedMotion: "reduce" })
      const reduced = await openStory(page, framework, mode, "element-plus")
      await part(reduced, "input").fill("No-matching-value")
      await reduced.locator(".rd-combobox-empty").waitFor({ state: "visible" })
      // Kit installs dismissable-layer listeners on the next rendered frame.
      // Wait for the event subscription, not an arbitrary animation duration.
      await page.evaluate(
        () =>
          new Promise<void>((done) =>
            requestAnimationFrame(() => requestAnimationFrame(() => done())),
          ),
      )
      await page.keyboard.press("Escape")
      await reduced.locator(".rd-combobox-empty").waitFor({ state: "hidden" })
      assert.equal(await part(reduced, "input").inputValue(), "")
      await page.emulateMedia({ reducedMotion: "no-preference" })
      assert.deepEqual(errors, [])
      await page.close()
      console.log(
        framework +
          "/" +
          mode +
          ": filtered, selected, empty, rapid reopen, disabled and reduced motion passed",
      )
    }
    // Shadcn keeps its existing immediate close behavior and unfiltered
    // reopen; no Element Plus popup animation is applied.
    const page = await context.newPage()
    const shadcn = await openStory(page, framework, "default", "shadcn")
    await part(shadcn, "input").fill("No-matching-value")
    await shadcn.locator(".rd-combobox-empty").waitFor({ state: "visible" })
    await page.evaluate(
      () =>
        new Promise<void>((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done())),
        ),
    )
    await page.keyboard.press("Escape")
    await shadcn.locator(".rd-combobox-empty").waitFor({ state: "hidden" })
    await part(shadcn, "trigger").click()
    await part(shadcn, "content").waitFor({ state: "visible" })
    assert.equal((await inspect(shadcn)).items.length, 4)
    await page.close()
  }
} finally {
  await writeFile(
    resolve(output, "results.json"),
    JSON.stringify(results, null, 2),
  )
  await browser.close()
}
console.log(
  "Combobox exit motion: " + results.length + " visual frame groups passed",
)
