/** Exercise actual framework-native Tour stories, including external target
 * click-through, moving highlight, mixed centered steps, and missing targets. */
import assert from "node:assert/strict"
import { mkdir, readFile, realpath } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, type Locator, type Page } from "playwright"

const storybook = await realpath(
  process.argv.find((arg) => arg.startsWith("--storybook-dir="))?.slice(16) ??
    "artifacts/storybook",
)
const origin = "http://127.0.0.1:8765"
const evidence = resolve("artifacts/tour-anchored-storybook")
await mkdir(evidence, { recursive: true })
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
}
function filter<T extends string | number>(name: string, values: T[]) {
  const requested = process.argv.filter((arg) =>
    arg.startsWith("--" + name + "="),
  )
  return requested.length
    ? values.filter((value) => requested.includes("--" + name + "=" + value))
    : values
}
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
function part(page: Page, name: string) {
  return page.locator('[data-scope="tour"][data-part="' + name + '"]')
}
async function box(locator: Locator) {
  const rect = await locator.boundingBox()
  assert.ok(rect)
  return rect
}
function approx(
  actual: number,
  expected: number,
  label: string,
  tolerance = 1,
) {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    label + ": " + actual + " != " + expected,
  )
}
async function settled(page: Page) {
  await page.waitForTimeout(400)
}
async function checkAnchor(page: Page, selector: string, label: string) {
  const target = page.locator(selector)
  await page.locator(selector + "[data-tour-highlighted]").waitFor()
  const panel = part(page, "content")
  await panel.waitFor({ state: "visible" })
  const spotlight = part(page, "spotlight")
  const arrow = part(page, "arrow")
  await spotlight.waitFor({ state: "visible" })
  await arrow.waitFor({ state: "visible" })
  await settled(page)
  const a = await box(target),
    s = await box(spotlight),
    p = await box(panel)
  approx(s.x, a.x - 6, label + " spotlight x")
  approx(s.y, a.y - 6, label + " spotlight y")
  approx(s.width, a.width + 12, label + " spotlight width")
  approx(s.height, a.height + 12, label + " spotlight height")
  assert.equal(
    await spotlight.evaluate((node) => getComputedStyle(node).borderRadius),
    "2px",
  )
  assert.equal(await panel.getAttribute("aria-modal"), "false")
  assert.match(
    await part(page, "backdrop").evaluate(
      (node) => getComputedStyle(node).clipPath,
    ),
    /^path\(/,
  )
  const placement = (await panel.getAttribute("data-placement"))?.split("-")[0]
  const actualGap =
    placement === "top"
      ? a.y - p.y - p.height
      : placement === "bottom"
        ? p.y - a.y - a.height
        : placement === "left"
          ? a.x - p.x - p.width
          : p.x - a.x - a.width
  approx(actualGap, 16, label + " anchor gap", 2)
  const tip = part(page, "arrow-tip")
  assert.equal(
    await tip.evaluate((node) => getComputedStyle(node).width),
    "10px",
  )
  const viewport = page.viewportSize()!
  assert.ok(
    p.x >= -1 && p.x + p.width <= viewport.width + 1,
    label + " horizontal bounds",
  )
  // Unlike a modal <dialog>, this is a genuine pointer-transparent spotlight.
  let clicks = 0
  await target.evaluate((node) => {
    node.setAttribute("data-audit-clicks", "0")
    node.addEventListener(
      "click",
      () => {
        node.setAttribute(
          "data-audit-clicks",
          String(Number(node.getAttribute("data-audit-clicks")) + 1),
        )
      },
      { once: true },
    )
  })
  await target.click()
  clicks = Number(await target.getAttribute("data-audit-clicks"))
  assert.equal(clicks, 1, label + " highlighted target remains clickable")
  assert.equal(
    await panel.isVisible(),
    true,
    label + " highlighted click must not dismiss",
  )
}
let groups = 0
try {
  for (const framework of process.argv.includes("--shadcn-only")
    ? []
    : filter("framework", ["react", "vue", "solid", "svelte"])) {
    for (const theme of filter("theme", ["default", "dark"])) {
      for (const width of filter("width", [360, 900])) {
        const label = [framework, theme, width].join("/")
        const page = await browser.newPage({
          viewport: { width, height: 640 },
          reducedMotion: "no-preference",
        })
        page.setDefaultTimeout(8000)
        const errors: string[] = []
        page.on("pageerror", (error) => errors.push(error.message))
        await page.route(origin + "/**", async (route) => {
          try {
            const url = new URL(route.request().url())
            const file = await realpath(resolve(storybook, "." + url.pathname))
            if (!file.startsWith(storybook + sep)) return await route.abort()
            await route.fulfill({
              body: await readFile(file),
              contentType: mime[extname(file)] ?? "application/octet-stream",
            })
          } catch {
            await route.abort()
          }
        })
        try {
          const url = (story: string) =>
            origin +
            "/iframe.html?id=" +
            framework +
            "-tour--" +
            story +
            "&viewMode=story&globals=readyPreset:element-plus;readyTheme:" +
            theme
          await page.goto(url("anchored"))
          const launcher = page.getByRole("button", {
            name: "Start workspace tour",
          })
          const panel = part(page, "content")
          await launcher.click()
          await checkAnchor(page, "#tour-projects", label + " first step")
          const indicators = panel.locator('[data-rd-slot="tour-indicator"]')
          assert.equal(await indicators.count(), 3)
          assert.equal(await indicators.nth(0).getAttribute("data-current"), "")
          if (width === 900) {
            // Layout movement while the active step remains open must track.
            const activeTarget = page.locator("#tour-projects")
            await activeTarget.evaluate((node) => {
              ;(node as HTMLElement).style.transform = "translateX(24px)"
            })
            await page.waitForFunction(() => {
              const anchor = document
                .querySelector("#tour-projects")!
                .getBoundingClientRect()
              const spotlight = document
                .querySelector("[data-scope=tour][data-part=spotlight]")!
                .getBoundingClientRect()
              return Math.abs(spotlight.x - anchor.x + 6) <= 1
            })
            await activeTarget.evaluate((node) => {
              ;(node as HTMLElement).style.removeProperty("transform")
            })
            await page.waitForFunction(() => {
              const anchor = document
                .querySelector("#tour-projects")!
                .getBoundingClientRect()
              const spotlight = document
                .querySelector("[data-scope=tour][data-part=spotlight]")!
                .getBoundingClientRect()
              return Math.abs(spotlight.x - anchor.x + 6) <= 1
            })
          }
          for (const indicator of await indicators.all()) {
            const r = await box(indicator)
            approx(r.width, 6, label + " dot width")
            approx(r.height, 6, label + " dot height")
          }
          await page.screenshot({
            path: resolve(
              evidence,
              "element-plus-" +
                framework +
                "-" +
                theme +
                "-" +
                width +
                "-first.png",
            ),
          })
          await portalMotion(
            page,
            panel.getByRole("button", { name: "Next", exact: true }),
          )
          await checkAnchor(page, "#tour-invite", label + " second step")
          assert.equal(
            await page
              .locator("#tour-projects")
              .getAttribute("data-tour-highlighted"),
            null,
          )
          assert.equal(await indicators.nth(1).getAttribute("data-current"), "")
          await page.screenshot({
            path: resolve(
              evidence,
              "element-plus-" +
                framework +
                "-" +
                theme +
                "-" +
                width +
                "-second.png",
            ),
          })
          await panel.getByRole("button", { name: "Back", exact: true }).click()
          await checkAnchor(page, "#tour-projects", label + " previous step")
          await panel.getByRole("button", { name: "Next", exact: true }).click()
          await page.locator("#tour-invite[data-tour-highlighted]").waitFor()
          await panel.getByRole("button", { name: "Next", exact: true }).click()
          await panel.getByText("Ready to work").waitFor()
          await part(page, "arrow").waitFor({ state: "hidden" })
          await part(page, "spotlight").waitFor({ state: "hidden" })
          await settled(page)
          assert.equal(await panel.getAttribute("aria-modal"), "true")
          const r = await box(panel)
          approx(r.x + r.width / 2, width / 2, label + " centered mixed step")
          // The mixed centered step is genuinely modal: no spotlight hole,
          // pointer interaction underneath is blocked, and Tab stays inside.
          assert.equal(
            await part(page, "backdrop").evaluate(
              (node) => getComputedStyle(node).clipPath,
            ),
            "none",
          )
          assert.equal(
            await page.locator("#tour-invite").evaluate((node) => {
              const b = node.getBoundingClientRect()
              const hit = document.elementFromPoint(
                b.x + b.width / 2,
                b.y + b.height / 2,
              )
              return Boolean(hit && node.contains(hit))
            }),
            false,
          )
          for (let i = 0; i < 6; i++) {
            await page.keyboard.press("Tab")
            assert.ok(
              await panel.evaluate((node) =>
                node.contains(document.activeElement),
              ),
              label + " mixed centered focus trap",
            )
          }
          assert.equal(
            await page
              .locator("#tour-invite")
              .getAttribute("data-tour-highlighted"),
            null,
          )
          await page.screenshot({
            path: resolve(
              evidence,
              "element-plus-" +
                framework +
                "-" +
                theme +
                "-" +
                width +
                "-centered.png",
            ),
          })
          await checkExit(
            page,
            panel.getByRole("button", { name: "Finish", exact: true }),
            "Ready to work",
          )
          await panel.waitFor({ state: "hidden" })
          assert.ok(
            await launcher.evaluate((node) => node === document.activeElement),
          )
          assert.equal(await page.locator("[data-tour-highlighted]").count(), 0)
          // A missing selector at launch falls back to the centered step.
          await page.locator("#tour-projects").evaluate((node) => node.remove())
          await launcher.click()
          await panel.waitFor({ state: "visible" })
          await part(page, "arrow").waitFor({ state: "hidden" })
          assert.equal(await panel.getAttribute("aria-modal"), "true")
          await panel.getByRole("button", { name: "Next", exact: true }).click()
          await checkAnchor(page, "#tour-invite", label + " remaining anchor")
          await page.keyboard.press("Escape")
          await panel.waitFor({ state: "hidden" })
          assert.ok(
            await launcher.evaluate((node) => node === document.activeElement),
          )
          assert.equal(await page.locator("[data-tour-highlighted]").count(), 0)
          // Existing default API still uses a native modal dialog.
          await page.goto(url("default"))
          await launcher.click()
          const dialog = page.locator("dialog")
          await dialog.waitFor({ state: "visible" })
          assert.equal(
            await dialog.evaluate((node) => node.matches(":modal")),
            true,
          )
          await dialog
            .getByRole("button", { name: "Next", exact: true })
            .click()
          await dialog.getByText("Invite teammates").waitFor()
          await dialog
            .getByRole("button", { name: "Back", exact: true })
            .click()
          await dialog.getByText("Find your projects").waitFor()
          await dialog
            .getByRole("button", { name: "Next", exact: true })
            .click()
          await dialog.getByText("Invite teammates").waitFor()
          await page.keyboard.press("Escape")
          await page.evaluate(
            () =>
              new Promise<void>((resolve) =>
                requestAnimationFrame(() =>
                  requestAnimationFrame(() => resolve()),
                ),
              ),
          )
          assert.equal(
            await dialog.locator("[data-part=title]").textContent(),
            "Invite teammates",
            label + " preserve closing step during exit",
          )
          await dialog.waitFor({ state: "hidden" })
          assert.ok(
            await launcher.evaluate((node) => node === document.activeElement),
          )
          if (width === 900 && theme === "default")
            await functionTargetAndUnmount(page, framework)
          assert.deepEqual(errors, [])
          groups++
          console.log(label, "OK")
        } catch (error) {
          throw new Error(label + " failed", { cause: error })
        } finally {
          await page.close()
        }
      }
    }
  }
  if (!process.argv.includes("--element-plus-only")) await shadcnSmoke()
  console.log(
    "Ready Tour: " +
      groups +
      " native anchored and centered Storybook groups passed.",
  )
} finally {
  await browser.close()
}

async function portalMotion(page: Page, trigger: Locator) {
  await page.evaluate(() => {
    const node = document.querySelector<HTMLElement>(
      '[data-scope="tour"][data-part="spotlight"]',
    )!
    const backdrop = document.querySelector<HTMLElement>(
      '[data-scope="tour"][data-part="backdrop"]',
    )!
    const samples: number[] = []
    const paths: string[] = []
    const state = { running: true, samples, paths }
    Reflect.set(window, "tourMotion", state)
    const frame = () => {
      samples.push(node.getBoundingClientRect().x)
      paths.push(getComputedStyle(backdrop).clipPath)
      if (state.running) requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  })
  await trigger.click()
  await page.locator("#tour-invite[data-tour-highlighted]").waitFor()
  await settled(page)
  const samples = await page.evaluate(() => {
    const state = Reflect.get(window, "tourMotion") as {
      running: boolean
      samples: number[]
      paths: string[]
    }
    state.running = false
    return { samples: state.samples, paths: state.paths }
  })
  assert.ok(
    new Set(samples.samples.map((n) => Math.round(n))).size >= 3,
    "Spotlight moves through intermediate frames",
  )
  assert.ok(
    new Set(samples.paths).size >= 3,
    "Backdrop hole moves through intermediate frames",
  )
}

/** Mount via the real Storybook native custom element, with an external
 * caller-owned target. Removing the host invokes the actual native disposal. */
async function functionTargetAndUnmount(page: Page, framework: string) {
  await page.evaluate((framework) => {
    document.querySelector("destyler-ready-story")?.remove()
    const target = document.createElement("button")
    target.id = "tour-function-target"
    target.type = "button"
    target.textContent = "Function target"
    target.style.cssText = "position:fixed;left:32px;top:32px"
    target.setAttribute("data-outcomes", "")
    document.body.append(target)
    const host = document.createElement(
      "destyler-ready-story",
    ) as HTMLElement & {
      definition: unknown
      setArgs: (args: Record<string, unknown>) => void
    }
    const args = {
      label: "Function tour",
      steps: [
        {
          id: "one",
          title: "Function step",
          description: "A caller-owned target.",
          target: () => document.getElementById("tour-function-target"),
        },
      ],
      onEnd: (outcome: string) =>
        target.setAttribute(
          "data-outcomes",
          (target.getAttribute("data-outcomes") ?? "") + outcome + ",",
        ),
    }
    host.definition = {
      name: "Tour",
      framework: framework[0].toUpperCase() + framework.slice(1),
      demo: { args },
      initialOnly: [],
    }
    host.setArgs(args)
    document.body.append(host)
  }, framework)
  const launcher = page.getByRole("button", { name: "Function tour" })
  const panel = part(page, "content")
  await launcher.click()
  await checkAnchor(
    page,
    "#tour-function-target",
    framework + " function resolver",
  )
  await panel.getByRole("button", { name: "Finish", exact: true }).click()
  await panel.waitFor({ state: "hidden" })
  assert.equal(
    await page.locator("#tour-function-target").getAttribute("data-outcomes"),
    "finished,",
  )
  await launcher.click()
  await page.locator("#tour-function-target[data-tour-highlighted]").waitFor()
  await page.keyboard.press("Escape")
  await panel.waitFor({ state: "hidden" })
  assert.equal(
    await page.locator("#tour-function-target").getAttribute("data-outcomes"),
    "finished,dismissed,",
  )
  await page.emulateMedia({ reducedMotion: "reduce" })
  await launcher.click()
  await page.locator("#tour-function-target[data-tour-highlighted]").waitFor()
  await panel.waitFor({ state: "visible" })
  assert.equal(
    await panel.evaluate((node) => getComputedStyle(node).animationName),
    "none",
  )
  assert.equal(
    await part(page, "backdrop").evaluate(
      (node) => getComputedStyle(node).transitionDuration,
    ),
    "0s",
  )
  await page.locator("destyler-ready-story").evaluate((node) => node.remove())
  await page.waitForFunction(
    () =>
      !document
        .getElementById("tour-function-target")!
        .hasAttribute("data-tour-highlighted"),
  )
  const target = page.locator("#tour-function-target")
  assert.equal(
    await target.getAttribute("data-outcomes"),
    "finished,dismissed,",
  )
  assert.equal(
    await target.evaluate((node) => (node as HTMLElement).inert),
    false,
  )
  await target.click()
}

async function checkExit(page: Page, trigger: Locator, expectedTitle: string) {
  await page.evaluate(() => {
    const states: { opacity: number; title: string }[] = []
    const audit = { running: true, states }
    Reflect.set(window, "tourExit", audit)
    function frame() {
      const panel = document.querySelector<HTMLElement>(
        "[data-scope=tour][data-part=content]",
      )
      if (panel && !panel.hidden) {
        states.push({
          opacity: Number(getComputedStyle(panel).opacity),
          title: panel.querySelector("[data-part=title]")?.textContent ?? "",
        })
      }
      if (audit.running) requestAnimationFrame(frame)
    }
    frame()
  })
  await trigger.click()
  await part(page, "content").waitFor({ state: "hidden" })
  const frames = await page.evaluate(() => {
    const audit = Reflect.get(window, "tourExit") as {
      running: boolean
      states: { opacity: number; title: string }[]
    }
    audit.running = false
    return audit.states
  })
  assert.ok(
    new Set(
      frames
        .filter((frame) => frame.opacity > 0.01 && frame.opacity < 0.99)
        .map((frame) => frame.opacity),
    ).size >= 3,
    "Tour exit has intermediate opacity frames",
  )
  assert.ok(
    frames.every((frame) => frame.title === expectedTitle),
    "Tour exit preserves step content",
  )
}

async function shadcnSmoke() {
  let count = 0
  for (const framework of filter("framework", [
    "react",
    "vue",
    "solid",
    "svelte",
  ]))
    for (const width of filter("width", [360, 900])) {
      const page = await browser.newPage({ viewport: { width, height: 640 } })
      page.setDefaultTimeout(8000)
      const errors: string[] = []
      page.on("pageerror", (error) => errors.push(error.message))
      await page.route(origin + "/**", async (route) => {
        try {
          const url = new URL(route.request().url()),
            file = await realpath(resolve(storybook, "." + url.pathname))
          if (!file.startsWith(storybook + sep)) return await route.abort()
          await route.fulfill({
            body: await readFile(file),
            contentType: mime[extname(file)] ?? "application/octet-stream",
          })
        } catch {
          await route.abort()
        }
      })
      try {
        const url = (story: string) =>
          origin +
          "/iframe.html?id=" +
          framework +
          "-tour--" +
          story +
          "&viewMode=story&globals=readyPreset:shadcn"
        await page.goto(url("anchored"))
        const launcher = page.getByRole("button", {
          name: "Start workspace tour",
        })
        const panel = part(page, "content")
        await launcher.click()
        await checkAnchor(
          page,
          "#tour-projects",
          "Shadcn/" + framework + "/" + width,
        )
        assert.notEqual(
          await panel.evaluate(
            (node) => getComputedStyle(node).backgroundColor,
          ),
          "rgba(0, 0, 0, 0)",
        )
        await panel.getByRole("button", { name: "Next", exact: true }).click()
        await checkAnchor(
          page,
          "#tour-invite",
          "Shadcn second/" + framework + "/" + width,
        )
        await page.keyboard.press("Escape")
        await panel.waitFor({ state: "hidden" })
        assert.ok(
          await launcher.evaluate((node) => node === document.activeElement),
        )
        assert.equal(await page.locator("[data-tour-highlighted]").count(), 0)
        await page.goto(url("default"))
        await launcher.click()
        const dialog = page.locator("dialog")
        await dialog.waitFor({ state: "visible" })
        assert.ok(
          await dialog.locator("[data-rd-slot=tour-progress-text]").isVisible(),
        )
        assert.equal(
          await dialog
            .locator("[data-rd-slot=tour-indicator]")
            .first()
            .isVisible(),
          false,
        )
        assert.equal(
          await dialog.evaluate((node) => node.matches(":modal")),
          true,
        )
        await page.keyboard.press("Escape")
        await dialog.waitFor({ state: "hidden" })
        assert.deepEqual(errors, [])
        count++
        console.log("Shadcn/" + framework + "/" + width, "OK")
      } finally {
        await page.close()
      }
    }
  console.log(
    "Ready Tour: " + count + " Shadcn anchored/centered smoke groups passed.",
  )
}
