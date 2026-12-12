/** Actual native tooltip composition: document Escape ownership across layers. */
import assert from "node:assert/strict"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, firefox, webkit, type Locator, type Page } from "playwright"

const root = resolve(process.env.STORYBOOK_DIST ?? "artifacts/storybook")
const browserName =
  process.argv.find((arg) => arg.startsWith("--browser="))?.slice(10) ??
  "chromium"
const engines = { chromium, firefox, webkit }
assert.ok(Object.hasOwn(engines, browserName))
const browser = await engines[browserName as keyof typeof engines].launch({
  executablePath: process.env[browserName.toUpperCase() + "_PATH"] || undefined,
})
const output = resolve(
  process.env.TOOLTIP_OUTPUT ?? "artifacts/storybook-tooltip-composition",
  browserName,
)
await mkdir(output, { recursive: true })
const origin = "http://storybook-tooltip-composition.test"
const mime: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".json": "application/json",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
}
const names = [
  "hover-then-focus",
  "focus-then-hover",
  "avatar-then-focus",
  "focus-then-avatar",
  "dialog-inner",
  "popover-inner",
  "dialog-external",
  "popover-external",
  "popover-external-late",
  "ime-guard",
  "unmount",
] as const
type Case = (typeof names)[number]
const results: object[] = []
const failures: string[] = []

async function newStory(framework: string, preset: string, test: Case) {
  const page = await browser.newPage({ viewport: { width: 900, height: 840 } })
  page.setDefaultTimeout(4000)
  if (test.startsWith("dialog") || test.startsWith("popover")) {
    await page.addInitScript(() => {
      const trace: unknown[] = []
      Object.assign(window, { __readyOverlayTrace: trace })
      const label = (node: EventTarget | null) =>
        node === document.body
          ? "BODY"
          : node instanceof HTMLElement
            ? node.id ||
              node.getAttribute("aria-label") ||
              node.textContent?.trim().slice(0, 64)
            : null
      const record = (event: Event) => {
        if (trace.length >= 100) trace.shift()
        trace.push({
          at: Math.round(performance.now()),
          type: event.type,
          key: event instanceof KeyboardEvent ? event.key : undefined,
          target: label(event.target),
          outsideTarget:
            event instanceof CustomEvent
              ? label(event.detail?.originalEvent?.target ?? null)
              : undefined,
          active: label(document.activeElement),
          open: Array.from(
            document.querySelectorAll<HTMLElement>(
              '[data-part="content"][data-state="open"]',
            ),
            (element) => [
              element.dataset.scope,
              element.style.getPropertyValue("--layer-index"),
            ],
          ),
        })
      }
      for (const type of [
        "keydown",
        "focusin",
        "focusout",
        "focus.outside",
        "pointerdown.outside",
      ]) {
        document.addEventListener(type, record, true)
      }
    })
  }
  await page.route(origin + "/**", async (route) => {
    const path = resolve(root, "." + new URL(route.request().url()).pathname)
    if (!path.startsWith(root + sep)) return route.abort()
    try {
      await route.fulfill({
        body: await readFile(path),
        contentType: mime[extname(path)] ?? "application/octet-stream",
      })
    } catch {
      await route.abort()
    }
  })
  await page.goto(
    origin +
      "/iframe.html?id=" +
      framework +
      "-tooltip--composition&viewMode=story&globals=readyPreset:" +
      preset +
      ";readyTheme:default",
  )
  await page.locator("[data-composition]").waitFor()
  assert.equal(
    await page.locator("html").getAttribute("data-rd-preset"),
    preset,
  )
  return page
}

async function state(locator: Locator, expected: "open" | "closed") {
  await locator
    .and(locator.page().locator('[data-state="' + expected + '"]'))
    .waitFor({ state: "attached" })
}
async function focused(locator: Locator) {
  assert.equal(
    await locator.evaluate((e) => e.ownerDocument.activeElement === e),
    true,
    "Focus stays on expected control",
  )
}
async function tabTo(page: Page, locator: Locator) {
  for (let i = 0; i < 14; ++i) {
    if (await locator.evaluate((e) => e.ownerDocument.activeElement === e))
      return
    await page.keyboard.press("Tab")
  }
  throw new Error("Keyboard tab did not reach " + (await locator.textContent()))
}
async function execute(page: Page, test: Case, progress: { stage: string }) {
  const host = page.locator("[data-composition]")
  const button = (name: string) =>
    host.getByRole("button", { name, exact: true })
  const tip = (text: string) =>
    host
      .locator('[data-scope="tooltip"][data-part="content"]')
      .filter({ hasText: text })
  const pointer = button("Hover help")
  const keyboard = button("Focus help")
  const a = tip("Pointer help")
  const b = tip("Keyboard help").filter({ hasNotText: /Modal|Popover/ })
  const avatar = button("2 more people")
  const avatarContent = host.locator(
    ".rd-avatar-group-overflow [data-part=content]",
  )
  if (
    test === "hover-then-focus" ||
    test === "focus-then-hover" ||
    test === "avatar-then-focus" ||
    test === "focus-then-avatar"
  ) {
    const usesAvatar = test.includes("avatar")
    const other = usesAvatar ? avatar : pointer
    const otherTip = usesAvatar ? avatarContent : a
    if (test.startsWith("focus-then")) {
      await tabTo(page, keyboard)
      await state(b, "open")
      await page.waitForTimeout(350)
      await other.hover()
    } else {
      await other.hover()
      await state(otherTip, "open")
      await tabTo(page, keyboard)
    }
    await state(b, "open")
    await state(otherTip, "open")
    await focused(keyboard)
    await page.keyboard.press("Escape")
    await state(b, "closed")
    await state(otherTip, "open")
    await focused(keyboard)
    await page.keyboard.press("Escape")
    await state(otherTip, "closed")
    await focused(keyboard)
    await page.waitForTimeout(280)
    await state(b, "closed")
    await state(otherTip, "closed")
    // A fresh pointer source may open again after suppression; the still
    // keyboard-focused tooltip stays dismissed until focus is reset.
    await page.mouse.move(1, 1)
    await other.hover()
    await state(otherTip, "open")
    await state(b, "closed")
    return
  }
  if (test === "ime-guard") {
    await tabTo(page, keyboard)
    await state(b, "open")
    await keyboard.evaluate((node) => {
      const composing = new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
        isComposing: true,
      })
      node.dispatchEvent(composing)
      const prevented = new KeyboardEvent("keydown", {
        key: "Escape",
        bubbles: true,
        cancelable: true,
      })
      prevented.preventDefault()
      node.dispatchEvent(prevented)
    })
    await state(b, "open")
    await page.keyboard.press("Escape")
    await state(b, "closed")
    await focused(keyboard)
    return
  }
  if (test === "unmount") {
    await pointer.hover()
    await state(a, "open")
    await tabTo(page, button("Toggle hover help"))
    await page.keyboard.press("Enter")
    await a.waitFor({ state: "detached" })
    await tabTo(page, keyboard)
    await state(b, "open")
    await page.keyboard.press("Escape")
    await state(b, "closed")
    await focused(keyboard)
    return
  }
  let externalOpen: boolean | undefined
  const modal = test.startsWith("dialog")
  const inner = test.endsWith("inner")
  const scope = modal ? "dialog" : "popover"
  const panel = host.locator(
    '[data-scope="' + scope + '"][data-part="content"]',
  )
  const trigger = button(modal ? "Open modal" : "Open popover")
  const help = button(modal ? "Modal help" : "Popover help")
  const helpTip = tip(modal ? "Modal keyboard help" : "Popover keyboard help")
  if (!inner && !test.endsWith("late")) {
    // Open using the keyboard while the pointer remains on a separate tooltip.
    await pointer.hover()
    await state(a, "open")
  }
  progress.stage = "tab to overlay launcher"
  await tabTo(page, trigger)
  progress.stage = "open overlay with Enter"
  await page.keyboard.press("Enter")
  await state(panel, "open")
  if (inner) {
    if (modal) {
      progress.stage = "tab to help within Dialog"
      await tabTo(page, help)
    } else {
      // Popover autofocus already targets its first button. Sending a Tab
      // between the focus check and that deferred autofocus can skip Help
      // and leave the nonmodal panel, which correctly dismisses on focus-out.
      progress.stage = "Popover autofocus reaches help"
      await help.and(page.locator(":focus")).waitFor()
    }
    progress.stage = "check help focus before first Escape"
    await state(helpTip, "open")
    await focused(help)
    progress.stage = "first Escape closes only the tooltip"
    await page.keyboard.press("Escape")
    await state(helpTip, "closed")
    await state(panel, "open")
    progress.stage = "check help focus after first Escape"
    await focused(help)
    progress.stage = "second Escape closes the overlay"
    await page.keyboard.press("Escape")
    await state(panel, "closed")
  } else {
    progress.stage = "move to overlay control with unrelated tooltip"
    // If modal pointer blocking closed unrelated content already, that is acceptable.
    // A non-modal popover permits real hover of the outside trigger.
    if (!modal) {
      await pointer.hover()
      await state(a, "open")
    }
    await tabTo(page, panel.getByRole("button", { name: "Close", exact: true }))
    if (!modal) await page.waitForTimeout(350)
    externalOpen = (await a.getAttribute("data-state")) === "open"
    // A nonmodal popover permits unrelated hover to remain genuinely open.
    if (!modal)
      assert.equal(
        externalOpen,
        true,
        "External tooltip remains open before Escape",
      )
    progress.stage = "Escape closes overlay before unrelated tooltip"
    await page.keyboard.press("Escape")
    await state(panel, "closed")
    console.log("EXTERNAL", test, { externalOpen })
  }
  progress.stage = "restore focus to overlay launcher"
  await trigger.waitFor()
  // Kit restores focus asynchronously after native dismissable layer cleanup.
  await page.waitForFunction(
    (label) => document.activeElement?.textContent?.trim() === label,
    modal ? "Open modal" : "Open popover",
  )
  return { externalOpen }
}

try {
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    if (
      process.argv.some((arg) => arg.startsWith("--framework=")) &&
      !process.argv.includes("--framework=" + framework)
    )
      continue
    for (const preset of ["shadcn", "element-plus"]) {
      if (
        process.argv.some((arg) => arg.startsWith("--preset=")) &&
        !process.argv.includes("--preset=" + preset)
      )
        continue
      for (const test of names) {
        if (
          process.argv.some((arg) => arg.startsWith("--case=")) &&
          !process.argv.includes("--case=" + test)
        )
          continue
        const name = [framework, preset, test].join("/")
        const progress = { stage: "load Storybook composition" }
        let page: Page | undefined
        const errors: string[] = []
        try {
          page = await newStory(framework, preset, test)
          page.on("pageerror", (error) => errors.push(error.message))
          const evidence = await execute(page, test, progress)
          assert.deepEqual(errors, [])
          console.log("PASS", name)
          results.push({ name, success: true, ...evidence })
        } catch (error) {
          console.error("FAIL", name, progress.stage, String(error))
          failures.push(name)
          let evidence: unknown
          if (page) {
            evidence = await page
              .evaluate(() => ({
                focused:
                  document.activeElement === document.body
                    ? "BODY"
                    : document.activeElement?.textContent,
                events: (window as Window & { __readyOverlayTrace?: unknown[] })
                  .__readyOverlayTrace,
                help: Array.from(
                  document.querySelectorAll<HTMLButtonElement>(
                    "[data-composition] button",
                  ),
                )
                  .filter((element) =>
                    /^(Modal|Popover) help$/.test(
                      element.textContent?.trim() ?? "",
                    ),
                  )
                  .map((element) => ({
                    text: element.textContent,
                    visible: element.checkVisibility(),
                    hiddenAncestor: !!element.closest(
                      '[hidden],[inert],[aria-hidden="true"]',
                    ),
                  })),
                layers: Array.from(
                  document.querySelectorAll('[data-part="content"]'),
                ).map((node) => ({
                  scope: node.getAttribute("data-scope"),
                  state: node.getAttribute("data-state"),
                  text: node.textContent,
                  layer: (node as HTMLElement).style.getPropertyValue(
                    "--layer-index",
                  ),
                })),
              }))
              .catch(() => undefined)
            await page
              .screenshot({
                path: resolve(output, name.replaceAll("/", "-") + ".png"),
              })
              .catch(() => undefined)
          }
          results.push({
            name,
            success: false,
            stage: progress.stage,
            error: String(error),
            evidence,
            errors,
          })
        } finally {
          await page?.close()
        }
      }
    }
  }
} finally {
  await browser.close()
  await writeFile(
    resolve(output, "results.json"),
    JSON.stringify(
      { browserName, browserVersion: browser.version(), results, failures },
      null,
      2,
    ),
  )
}
assert.deepEqual(failures, [])
