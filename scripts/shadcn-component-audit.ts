import assert from "node:assert/strict"
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import type { Browser, Page, Locator } from "playwright"

type Group = "actual" | "extended" | "overlays" | "layout"
const families: Record<Group, string[]> = {
  actual: ["Select", "Checkbox", "Switch", "Dialog"],
  extended: [
    "Field",
    "RadioGroup",
    "Progress",
    "Slider",
    "Tabs",
    "Collapse",
    "Avatar",
  ],
  overlays: [
    "Popover",
    "HoverCard",
    "Tooltip",
    "Menu",
    "Combobox",
    "Toggle",
    "ToggleGroup",
    "Fieldset",
    "Separator",
    "Breadcrumbs",
    "Pagination",
  ],
  layout: [
    "Calendar",
    "OTPInput",
    "Carousel",
    "ScrollArea",
    "Splitter",
    "NavigationMenu",
    "Label",
    "Collapsible",
    "AspectRatio",
    "Toast",
  ],
}
type Engine = "upstream" | "ready"
const wait = (node: Locator) => node.waitFor({ state: "visible" })
const widthOf = (page: Page) => page.viewportSize()?.width ?? 0
async function changed(predicate: () => Promise<boolean>, message: string) {
  for (let i = 0; i < 40; i++) {
    if (await predicate()) return
    await new Promise((resolve) => setTimeout(resolve, 50))
  }
  throw Error(message)
}
async function auditState(
  page: Page,
  section: Locator,
  family: string,
  engine: Engine,
  capture: (state: string) => Promise<void>,
  touch: boolean,
) {
  const original = engine === "upstream"
  const part = (source: string, scope: string, name: string) =>
    page
      .locator(
        original
          ? '[data-slot="' + source + '"]'
          : '[data-scope="' + scope + '"][data-part="' + name + '"]',
      )
      .first()
  const click = (node: Locator) => (touch ? node.tap() : node.click())
  const button = (name: string) =>
    section.getByRole("button", { name, exact: true })
  const escape = async (node: Locator) => {
    await page.keyboard.press("Escape")
    await node.waitFor({ state: "hidden" })
  }
  const check = async (name: string, scope: string) => {
    const n = section.getByRole(scope as "checkbox" | "switch", { name })
    const control = original ? n : part(scope, scope, "control")
    assert.equal(await n.isChecked(), false)
    await click(control)
    await changed(() => n.isChecked(), name + " pointer activation")
    await capture("checked")
    await n.focus()
    await page.keyboard.press("Space")
    await changed(
      async () => !(await n.isChecked()),
      name + " keyboard activation",
    )
    await capture("keyboard-unchecked")
  }
  switch (family) {
    case "Select": {
      const t = section.getByRole("combobox", { name: "Workspace" })
      await click(t)
      const pop = part("select-content", "select", "content")
      await wait(pop)
      await capture("open")
      await click(page.getByRole("option", { name: "Personal" }))
      await pop.waitFor({ state: "hidden" })
      assert.match(await t.innerText(), /Personal/)
      await capture("selected")
      break
    }
    case "Checkbox":
      await check("Enabled", "checkbox")
      break
    case "Switch":
      await check("Notifications", "switch")
      break
    case "Dialog": {
      await click(button("Preferences"))
      const dialog = page.getByRole("dialog")
      await wait(dialog)
      await capture("open")
      await escape(dialog)
      await capture("closed-after-escape")
      break
    }
    case "Field":
    case "Fieldset": {
      const input = section.getByRole("textbox")
      await input.focus()
      await capture("focus")
      await input.fill("team@example.com")
      assert.equal(await input.inputValue(), "team@example.com")
      await capture("filled")
      break
    }
    case "RadioGroup": {
      const radio = section.getByRole("radio", { name: "Weekly" })
      await click(
        original
          ? radio
          : section
              .locator('[data-scope="radio-group"][data-part="item-control"]')
              .nth(1),
      )
      await changed(() => radio.isChecked(), "radio selection")
      await capture("selected")
      break
    }
    case "Progress": {
      const progress = section.getByRole("progressbar")
      assert.equal(await progress.getAttribute("aria-valuenow"), "42")
      break
    }
    case "Slider": {
      const slider = section.getByRole("slider")
      await slider.focus()
      await capture("focus")
      await slider.press("ArrowRight")
      assert.equal(await slider.getAttribute("aria-valuenow"), "40")
      await capture("changed")
      if (!original) {
        const track = part("slider-track", "slider", "track")
        const thumb = part("slider-thumb", "slider", "thumb")
        const bounds = await section.boundingBox()
        const trackBounds = await track.boundingBox()
        assert.ok(
          bounds &&
            trackBounds &&
            Math.abs(bounds.width - trackBounds.width) < 1,
          "Slider track spans section",
        )
        for (const [key, value] of [
          ["Home", "0"],
          ["End", "100"],
        ]) {
          await slider.press(key)
          await changed(
            async () => (await slider.getAttribute("aria-valuenow")) === value,
            "slider endpoint",
          )
          await changed(async () => {
            const box = await thumb.boundingBox()
            return (
              !!box &&
              Math.abs(
                key === "Home"
                  ? box.x - trackBounds.x
                  : box.x + box.width - trackBounds.x - trackBounds.width,
              ) < 2
            )
          }, "slider thumb stays inside track at " + key)
          await capture("endpoint-" + value)
        }
      }
      break
    }
    case "Tabs":
      await click(section.getByRole("tab", { name: "Details" }))
      await wait(section.getByText("More details", { exact: true }))
      assert.equal(
        await section
          .getByRole("tab", { name: "Details" })
          .getAttribute("aria-selected"),
        "true",
      )
      await capture("selected")
      break
    case "Collapse":
      await click(button("Setup"))
      await wait(section.getByText("Install the package", { exact: true }))
      if (touch && !original) {
        assert.equal(
          await button("Setup").evaluate(
            (e) => getComputedStyle(e).textDecorationLine,
          ),
          "none",
        )
      }
      await capture("expanded")
      break
    case "Avatar":
      await wait(section.getByText("AL", { exact: true }))
      break
    case "Popover": {
      await click(button("Preferences"))
      const pop = part("popover-content", "popover", "content")
      await wait(pop)
      await capture("open")
      const anchor = await button("Preferences").boundingBox()
      const box = await pop.boundingBox()
      assert.ok(
        anchor && box && Math.abs(box.y - anchor.y - anchor.height - 4) < 2,
        "Popover default bottom gap",
      )
      if (!original)
        assert.ok(
          box.x >= 4 && box.x + box.width <= widthOf(page) - 4,
          "Popover stays inside viewport",
        )
      await escape(pop)
      break
    }
    case "HoverCard": {
      const trigger = section.getByRole("link", { name: "Studio workspace" })
      // Hover is a desktop pointer interaction even at narrow viewport size.
      await trigger.hover()
      const pop = part("hover-card-content", "hover-card", "content")
      await wait(pop)
      await capture("hover")
      await page.mouse.move(0, 0)
      await pop.waitFor({ state: "hidden" })
      break
    }
    case "Tooltip": {
      await button("Archive").hover()
      const tip = part("tooltip-content", "tooltip", "content")
      await wait(tip)
      await capture("hover")
      const anchor = await button("Archive").boundingBox()
      const box = await tip.boundingBox()
      assert.ok(
        anchor && box && Math.abs(anchor.y - box.y - box.height - 4) < 2,
        "Tooltip default top gap",
      )
      await page.mouse.move(0, 0)
      await tip.waitFor({ state: "hidden" })
      break
    }
    case "Menu": {
      await click(button("Document actions"))
      const pop = part("dropdown-menu-content", "menu", "content")
      await wait(pop)
      if (!original) {
        const anchor = await button("Document actions").boundingBox()
        assert.ok(anchor)
        await changed(async () => {
          const box = await pop.boundingBox()
          return !!box && Math.abs(box.width - Math.max(128, anchor.width)) < 2
        }, "Menu width follows anchor")
        assert.match(
          await pop.evaluate((e) => getComputedStyle(e).boxShadow),
          /0px 0px 0px 1px/,
        )
      }
      await capture("open")
      await click(page.getByRole("menuitem", { name: "Rename" }))
      await pop.waitFor({ state: "hidden" })
      break
    }
    case "Combobox": {
      const input = section.getByRole("combobox", { name: "Assignee" })
      await input.fill("Grace")
      const option = page.getByRole("option", { name: "Grace Hopper" })
      await wait(option)
      await capture("filtered")
      await click(option)
      assert.match(await input.inputValue(), /Grace/)
      await capture("selected")
      break
    }
    case "Toggle": {
      const b = button("Bold")
      await click(b)
      assert.equal(await b.getAttribute("aria-pressed"), "false")
      await capture("unpressed")
      break
    }
    case "ToggleGroup": {
      const b = button("Italic")
      await click(b)
      assert.equal(await b.getAttribute("aria-pressed"), "true")
      await capture("selected")
      break
    }
    case "Separator": {
      const line = part("separator", "separator", "root")
      const rect = await line.boundingBox()
      assert.ok(rect && rect.width > 0 && rect.height > 0)
      break
    }
    case "Breadcrumbs": {
      const link = section.getByRole("link", { name: "Workspace" })
      await link.focus()
      await capture("focus")
      break
    }
    case "Pagination": {
      const num = section.getByText("3", { exact: true })
      await click(num)
      if (original) assert.equal(new URL(page.url()).hash, "#page-3")
      else
        await changed(
          async () =>
            (await section.locator('[aria-current="page"]').innerText()) ===
            "3",
          "pagination changes active page",
        )
      await capture("page-3")
      break
    }
    case "Calendar": {
      const next = original
        ? page.locator(".rdp-button_next")
        : part("", "calendar", "next-trigger")
      await click(next)
      await wait(section.getByText("June 2026", { exact: true }))
      await capture("next-month")
      break
    }
    case "OTPInput": {
      if (original) {
        const input = page.locator("[data-input-otp]")
        await input.focus()
        await input.press("End")
        await input.pressSequentially("456")
        assert.equal(await input.inputValue(), "123456")
      } else {
        const inputs = section.locator(
          '[data-scope="otp-input"][data-part="input"]',
        )
        for (let i = 3; i < 6; i++) await inputs.nth(i).fill(String(i + 1))
        assert.equal(
          (
            await inputs.evaluateAll((nodes) =>
              nodes.map((n) => (n as HTMLInputElement).value),
            )
          ).join(""),
          "123456",
        )
      }
      await capture("filled")
      break
    }
    case "Carousel": {
      const next = part("carousel-next", "carousel", "next-trigger")
      await click(next)
      const second = section.getByText("Second slide", { exact: true })
      const viewport = original
        ? section.locator('[data-slot="carousel-content"]').first()
        : part("", "carousel", "item-group")
      await changed(async () => {
        // The upstream slide has a negative gutter on its flex container.
        // Measure the actual text, not the wider padded slide element.
        const a = await second.evaluate((e) => {
          const range = document.createRange()
          range.selectNodeContents(e)
          const rect = range.getBoundingClientRect()
          return { x: rect.x, width: rect.width }
        })
        const v = await viewport.boundingBox()
        return (
          !!v &&
          a.width > 0 &&
          a.x >= v.x - 2 &&
          a.x + a.width <= v.x + v.width + 2
        )
      }, "second slide actually visible in viewport")
      await capture("second-slide")
      break
    }
    case "ScrollArea": {
      const viewport = part("scroll-area-viewport", "scroll-area", "viewport")
      await viewport.hover()
      await page.mouse.wheel(0, 100)
      await changed(
        async () => (await viewport.evaluate((e) => e.scrollTop)) > 0,
        "user wheel scroll",
      )
      await capture("scrolled")
      break
    }
    case "Splitter": {
      const handle = part("resizable-handle", "splitter", "resize-trigger")
      const panel = part("resizable-panel", "splitter", "panel")
      const before = (await panel.boundingBox())!.width
      await page.keyboard.press("Tab")
      await handle.focus()
      await capture("keyboard-focus")
      await handle.press("ArrowRight")
      await changed(
        async () => (await panel.boundingBox())!.width > before,
        "keyboard resizing changes panel width",
      )
      await capture("resized")
      break
    }
    case "NavigationMenu":
      await click(button("Workspace"))
      await wait(page.getByRole("link", { name: "Settings" }))
      if (!original)
        await changed(
          async () =>
            (await button("Workspace")
              .locator("span[aria-hidden=true]")
              .evaluate((e) => getComputedStyle(e).transform)) ===
            "matrix(-1, 0, 0, -1, 0, 0)",
          "NavigationMenu arrow rotates",
        )
      await capture("open")
      break
    case "Label": {
      await click(section.getByText("Standalone label", { exact: true }))
      const input = section.getByRole("textbox")
      assert.equal(
        await input.evaluate((e) => e === document.activeElement),
        true,
      )
      await capture("focus")
      break
    }
    case "Collapsible":
      await click(button("Advanced settings"))
      await wait(section.getByText("Advanced content", { exact: true }))
      await capture("expanded")
      break
    case "AspectRatio": {
      const content = section.getByText("16:9", { exact: true })
      const rect = await content.boundingBox()
      assert.ok(rect && Math.abs(rect.width / rect.height - 16 / 9) < 0.02)
      break
    }
    case "Toast": {
      await click(button("Show notification"))
      await wait(page.getByText("Settings saved", { exact: true }))
      await capture("open")
      await click(button("Show success"))
      await wait(page.getByText("Saved successfully", { exact: true }))
      await capture("success")
      await click(button("Show info"))
      await wait(page.getByText("Information", { exact: true }))
      await page.waitForTimeout(450)
      await capture("stacked-info")
      const cards = original
        ? page.locator("[data-sonner-toast]")
        : page.locator('[data-scope="toast"][data-part="root"]')
      const front = cards.filter({ hasText: "Information" })
      if (!original) {
        const collapsed = await cards.evaluateAll((nodes) =>
          nodes.map((node) => {
            const rect = node.getBoundingClientRect()
            return { width: rect.width, y: rect.y, height: rect.height }
          }),
        )
        assert.equal(collapsed.length, 3)
        assert.ok(
          collapsed[1].width < collapsed[0].width &&
            collapsed[2].width < collapsed[1].width,
          "stacked cards narrow progressively",
        )
        assert.ok(
          collapsed[1].y > collapsed[0].y - 30,
          "older card stays behind front",
        )
      }
      if (touch) {
        if (!original) await front.tap()
      } else await front.hover()
      if (!original || !touch) {
        await page.waitForTimeout(450)
        await capture("expanded-stack")
      }
      if (!original) {
        const expanded = await cards.evaluateAll((nodes) =>
          nodes.map((node) => {
            const rect = node.getBoundingClientRect()
            return { width: rect.width, y: rect.y, height: rect.height }
          }),
        )
        assert.ok(
          expanded.every(
            (card) => Math.abs(card.width - expanded[0].width) < 1,
          ),
          "expanded cards use full width",
        )
        assert.ok(
          Math.abs(expanded[0].y - expanded[1].y - expanded[1].height - 14) < 1,
          "expanded card gap",
        )
        if (touch) await page.touchscreen.tap(5, 5)
        else {
          await page.mouse.move(5, 5)
          await page.mouse.click(5, 5)
        }
        await changed(async () => {
          const widths = await cards.evaluateAll((nodes) =>
            nodes.map((node) => node.getBoundingClientRect().width),
          )
          return widths[1] < widths[0] - 8
        }, "outside interaction collapses stack")
        const close = page.getByRole("button", {
          name: "Dismiss Saved successfully",
        })
        await close.focus()
        await page.waitForTimeout(450)
        assert.ok(
          await close.evaluate((e) => e === document.activeElement),
          "older close button stays keyboard accessible",
        )
        assert.ok(
          await cards.evaluateAll((nodes) =>
            nodes.every(
              (node) =>
                Math.abs(
                  node.getBoundingClientRect().width -
                    nodes[0].getBoundingClientRect().width,
                ) < 1,
            ),
          ),
          "keyboard focus expands all cards",
        )
        await capture("focused-older")
        await page.keyboard.press("Escape")
        await page
          .getByText("Saved successfully", { exact: true })
          .waitFor({ state: "hidden" })
        await changed(
          async () => (await cards.count()) === 2,
          "dismissed toast is removed",
        )
      }
      if (!original) {
        for (const tone of ["success", "info"]) {
          const toast = page.locator('[data-rd-toast-tone="' + tone + '"]')
          if (tone === "success") {
            assert.equal(await toast.count(), 0)
            continue
          }
          assert.equal(await toast.count(), 1)
          assert.notEqual(
            await toast.evaluate(
              (e) => getComputedStyle(e, "::before").maskImage,
            ),
            "none",
          )
        }
        assert.equal(await page.locator("[data-rd-toast-tone]").count(), 1)
        await click(button("Show long"))
        await wait(page.getByText("Long notification", { exact: true }))
        const long = cards.filter({ hasText: "Long notification" })
        // Target the new card at its final position: the entrance moves it
        // away from a stationary pointer before the hover assertion.
        const settledStack = () =>
          cards.evaluateAll(async (nodes) => {
            const read = () =>
              nodes.map((node) => {
                const { width, y, height } = node.getBoundingClientRect()
                return { width, y, height }
              })
            const snapshot = () =>
              nodes.map((node) => ({
                title: node.getAttribute("aria-labelledby"),
                state: node.getAttribute("data-state"),
                mounted: node.hasAttribute("data-mounted"),
                animations: node
                  .getAnimations()
                  .map(({ playState, pending }) => ({ playState, pending })),
              }))
            const deadline = performance.now() + 2500
            let previous = read()
            let stableFrames = 0
            do {
              await new Promise<void>((resolve) =>
                requestAnimationFrame(() => resolve()),
              )
              const current = read()
              const states = snapshot()
              const settled =
                nodes.every((node) => node.isConnected) &&
                states.every(
                  ({ state, mounted, animations }) =>
                    state === "open" &&
                    mounted &&
                    !animations.some(
                      ({ playState, pending }) =>
                        playState === "running" || pending,
                    ),
                ) &&
                current.every(
                  ({ width, y, height }, i) =>
                    Math.abs(width - previous[i].width) < 0.1 &&
                    Math.abs(y - previous[i].y) < 0.1 &&
                    Math.abs(height - previous[i].height) < 0.1,
                )
              stableFrames = settled ? stableFrames + 1 : 0
              if (stableFrames >= 3) return current
              previous = current
            } while (performance.now() < deadline)
            throw new Error(
              "Toast stack did not settle: " +
                JSON.stringify({
                  rects: previous,
                  states: snapshot(),
                }),
            )
          })
        await settledStack()
        if (touch) await long.tap()
        else await long.hover()
        const mixed = await settledStack()
        assert.equal(mixed.length, 3)
        assert.ok(
          mixed.every(({ width }) => Math.abs(width - mixed[0].width) < 1),
          "mixed-height toast stack remains expanded: " + JSON.stringify(mixed),
        )
        assert.ok(
          mixed[0].height > mixed[1].height,
          "long message wraps to natural height: " + JSON.stringify(mixed),
        )
        for (let i = 1; i < mixed.length; i++) {
          const gap = mixed[i - 1].y - mixed[i].y - mixed[i].height
          assert.ok(
            Math.abs(gap - 14) < 1,
            "variable height stack gap: " +
              JSON.stringify({ gap, i, rects: mixed }),
          )
        }
        await capture("mixed-height")
      }
      break
    }
    default:
      throw Error("Unknown family " + family)
  }
}

export async function runComponentAudit(
  browser: Browser,
  origin: string,
  group: Group,
) {
  const filter = process.argv
    .find((arg) => arg.startsWith("--audit-family="))
    ?.split("=")[1]
  const output = join(
    "artifacts/shadcn-component-audit",
    filter ? group + "-recheck" : group,
  )
  mkdirSync(output, { recursive: true })
  const results: unknown[] = []
  let failures = 0
  if (filter)
    assert.ok(
      families[group].includes(filter),
      "Unknown family in " + group + ": " + filter,
    )
  // Capture true source defaults; narrow mode includes touch for non-hover controls.
  for (const width of [900, 360])
    for (const mode of ["light", "dark"]) {
      const context = await browser.newContext({
        viewport: { width, height: 680 },
        colorScheme: mode === "dark" ? "dark" : "light",
        hasTouch: width === 360,
      })
      try {
        for (const [index, family] of families[group].entries()) {
          if (filter && family !== filter) continue
          for (const engine of ["upstream", "ready"] as const) {
            const page = await context.newPage()
            page.setDefaultTimeout(3500)
            const errors: string[] = []
            page.on("pageerror", (e) => errors.push(e.message))
            const captures: Record<string, unknown> = {}
            let problem: string | undefined
            const prefix = [family, mode, width, engine].join("-")
            const section = page.locator("main > section").nth(index)
            const capture = async (state: string) => {
              await page.waitForTimeout(180)
              const screenshot = prefix + "-" + state + ".png"
              await page.screenshot({
                path: join(output, screenshot),
                animations: "disabled",
              })
              const bounds = await section.boundingBox()
              const nodes = await page.evaluate(() => {
                const selector =
                  'main > section:not([style*="display: none"]) :is(button,input,[role]), [data-slot$="-content"], [data-part="content"], [data-sonner-toast], [data-part="track"], [data-part="thumb"], [data-slot="slider-track"], [data-slot="slider-thumb"]'
                return [...document.querySelectorAll(selector)]
                  .filter(
                    (e) =>
                      e.getBoundingClientRect().width > 0 &&
                      e.getBoundingClientRect().height > 0 &&
                      getComputedStyle(e).visibility !== "hidden",
                  )
                  .map((e) => {
                    const r = e.getBoundingClientRect(),
                      s = getComputedStyle(e)
                    return {
                      role: e.getAttribute("role"),
                      kind:
                        e.getAttribute("data-slot") ??
                        e.getAttribute("data-part") ??
                        e.tagName,
                      text: e.textContent?.trim().slice(0, 80),
                      x: r.x,
                      y: r.y,
                      width: r.width,
                      height: r.height,
                      background: s.backgroundColor,
                      color: s.color,
                      ring: s.boxShadow,
                    }
                  })
              })
              captures[state] = { screenshot, bounds, nodes }
            }
            try {
              await page.goto(origin + "/" + engine + "/")
              await section.waitFor()
              await page.evaluate(
                ({ index, mode, engine }) => {
                  if (mode === "dark") {
                    if (engine === "upstream")
                      document.documentElement.classList.add("dark")
                    else document.documentElement.dataset.rdTheme = "dark"
                  }
                  document
                    .querySelectorAll<HTMLElement>("main > section")
                    .forEach((e, i) => {
                      if (i !== index) e.style.display = "none"
                    })
                  const main = document.querySelector("main")!
                  main.style.paddingTop = "100px"
                },
                { index, mode, engine },
              )
              await page.evaluate(() => document.fonts.ready)
              await capture("default")
              await auditState(
                page,
                section,
                family,
                engine,
                capture,
                width === 360,
              )
              assert.deepEqual(errors, [])
            } catch (error) {
              problem = String(error)
              failures++
              try {
                await capture("error")
              } catch {}
            } finally {
              results.push({
                family,
                width,
                mode,
                engine,
                captures,
                problem,
                errors,
              })
              writeFileSync(
                join(output, "results.json"),
                JSON.stringify(results, null, 2),
              )
              console.log(family, width, mode, engine, problem ?? "verified")
              await page.close()
            }
          }
        }
      } finally {
        await context.close()
      }
    }
  assert.equal(
    failures,
    0,
    group + " interaction failures; inspect " + output + "/results.json",
  )
}
