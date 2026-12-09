import assert from "node:assert/strict"
import { createServer } from "node:http"
import { readFile, realpath } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright"
import { catalog } from "../playground/catalog.ts"
import { scenariosFor, storyId } from "../playground/scenarios.ts"

const built = await realpath(
  fileURLToPath(new URL("../artifacts/storybook", import.meta.url)),
)
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
}
const server = createServer(async (request, response) => {
  try {
    if (request.method !== "GET" && request.method !== "HEAD")
      return response.writeHead(405).end()
    const path = decodeURIComponent(
      new URL(request.url, "http://127.0.0.1").pathname,
    )
    const file = await realpath(
      resolve(built, path === "/" ? "index.html" : "." + path),
    )
    if (!file.startsWith(built + sep)) return response.writeHead(404).end()
    const bytes = await readFile(file)
    response.writeHead(200, {
      "Content-Type": mime[extname(file)] ?? "application/octet-stream",
    })
    response.end(request.method === "HEAD" ? undefined : bytes)
  } catch {
    response.writeHead(404).end()
  }
})

const frameworks = ["react", "vue", "solid", "svelte"]
const storyURL = (origin, id) => `${origin}/iframe.html?id=${id}&viewMode=story`
const hostFor = (canvas, name, framework) =>
  canvas.locator(
    `[data-ready-story="${name}"][data-framework="${framework}"][data-status="ready"]`,
  )
const active = (locator) =>
  locator.evaluate((node) => node === node.ownerDocument.activeElement)
const notice = (canvas) => canvas.getByText("Settings saved", { exact: true })

// Compare painted panel geometry after the floating engine has positioned it.
async function assertPopupGap(anchor, panel, expected) {
  await panel.waitFor()
  const deadline = Date.now() + 2000
  let gap = NaN
  while (Date.now() < deadline) {
    const [a, b] = await Promise.all([
      anchor.boundingBox(),
      panel.boundingBox(),
    ])
    if (a && b) {
      gap = b.y >= a.y ? b.y - a.y - a.height : a.y - b.y - b.height
      if (Math.abs(gap - expected) <= 1) return
    }
    await panel.evaluate(
      () => new Promise<void>((r) => requestAnimationFrame(() => r())),
    )
  }
  assert.ok(
    Math.abs(gap - expected) <= 1,
    `Expected popup gap ${expected}px; actual ${gap}px`,
  )
}

async function assertRendered(canvas, name, framework) {
  const host = hostFor(canvas, name, framework)
  // A connected host only guarantees the native mount call ran. React, for
  // example, can commit asynchronously after that point. Require a visible
  // descendant of the framework's mount target, not just its container.
  await host.locator(":scope > div > *:visible").first().waitFor()
  assert.equal(await host.count(), 1)
  assert.equal(
    await canvas.locator("html").getAttribute("data-rd-theme"),
    "default",
  )
  return host
}

const verifiers = {
  async Carousel(page, host) {
    const group = host.locator(
      '[data-scope="carousel"][data-part="item-group"]',
    )
    const prev = host.getByRole("button", { name: /previous slide/i })
    const next = host.getByRole("button", { name: /next slide/i })
    const [g, a, b] = await Promise.all([
      group.boundingBox(),
      prev.boundingBox(),
      next.boundingBox(),
    ])
    assert.ok(g && a && b)
    assert.ok(
      a.x + a.width <= g.x && b.x >= g.x + g.width,
      "arrows flank the slide, not a footer row",
    )
    assert.ok(
      Math.abs(a.y + a.height / 2 - g.y - g.height / 2) < 1 &&
        Math.abs(b.y + b.height / 2 - g.y - g.height / 2) < 1,
    )
    assert.equal(
      await host.locator('[data-part="indicator-group"]').isVisible(),
      false,
    )
    await next.click()
    await host
      .getByRole("status")
      .getByText("Slide 2 of 3", { exact: true })
      .waitFor({ state: "attached" })
    await prev.click()
    await host
      .getByRole("status")
      .getByText("Slide 1 of 3", { exact: true })
      .waitFor({ state: "attached" })
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    )
  },
  async Checkbox(page, host) {
    const label = { name: "Email me product updates", exact: true }
    const checkbox = host.getByRole("checkbox", label)
    const control = host.locator('[data-scope="checkbox"][data-part="control"]')
    assert.equal(
      await control.evaluate((node) => getComputedStyle(node).width),
      "16px",
    )
    await host
      .getByRole("checkbox", { ...label, checked: false })
      .waitFor({ state: "attached" })
    await control.click()
    await host
      .getByRole("checkbox", { ...label, checked: true })
      .waitFor({ state: "attached" })
    await control.click()
    await host
      .getByRole("checkbox", { ...label, checked: false })
      .waitFor({ state: "attached" })
    await checkbox.focus()
    assert.ok(await active(checkbox), "Checkbox has keyboard focus")
    await page.keyboard.press("Space")
    await host
      .getByRole("checkbox", { ...label, checked: true })
      .waitFor({ state: "attached" })
    await page.keyboard.press("Space")
    await host
      .getByRole("checkbox", { ...label, checked: false })
      .waitFor({ state: "attached" })
  },
  async Tabs(_page, host) {
    const overview = host.getByRole("tab", { name: "Overview", exact: true })
    const members = host.getByRole("tab", { name: "Members", exact: true })
    assert.equal(await overview.getAttribute("aria-selected"), "true")
    const visual = await host
      .locator('[data-scope="tabs"][data-part="list"]')
      .evaluate((node) => ({
        background: getComputedStyle(node).backgroundColor,
        padding: getComputedStyle(node).paddingTop,
      }))
    assert.equal(visual.padding, "3px")
    assert.notEqual(visual.background, "rgba(0, 0, 0, 0)")
    assert.notEqual(
      await overview.evaluate((node) => getComputedStyle(node).boxShadow),
      "none",
    )
    assert.equal(
      await members.evaluate((node) => getComputedStyle(node).backgroundColor),
      "rgba(0, 0, 0, 0)",
    )
    for (const tab of await host.getByRole("tab").all()) {
      assert.equal(
        await tab.evaluate((node) => getComputedStyle(node).whiteSpace),
        "nowrap",
        "Tab labels must not split words",
      )
      assert.ok(
        await tab.evaluate((node) => node.scrollWidth <= node.clientWidth),
        "Tab label fits its button",
      )
    }
    await host.getByText("See recent activity.", { exact: true }).waitFor()
    await members.click()
    await host.getByText("Manage workspace members.", { exact: true }).waitFor()
    assert.equal(await members.getAttribute("aria-selected"), "true")
    assert.equal(await overview.getAttribute("aria-selected"), "false")
  },
  async Calendar(page, host) {
    for (const part of ["prev-trigger", "next-trigger"]) {
      const bounds = await host
        .locator(`[data-scope="calendar"][data-part="${part}"]`)
        .boundingBox()
      assert.ok(
        bounds && bounds.width >= 28 && bounds.height >= 28,
        "Calendar navigation must be a usable square control",
      )
    }
    const selected = host
      .locator('[data-part="table-cell-trigger"][data-selected]')
      .first()
    const day = (number) =>
      host
        .locator('[data-part="table-cell-trigger"]')
        .filter({ hasText: new RegExp(`^${number}$`) })
        .first()
    assert.equal(await selected.innerText(), "15")
    assert.equal(
      await day(14).evaluate((node) => getComputedStyle(node).boxShadow),
      "none",
      "Calendar dates use the upstream ghost button, not elevated controls",
    )
    const colors = (node) =>
      node.evaluate((element) => {
        const style = getComputedStyle(element)
        return [style.backgroundColor, style.color]
      })
    await page.mouse.move(0, 0)
    const selectedColors = await colors(selected)
    assert.notEqual(selectedColors[0], selectedColors[1])
    await selected.hover()
    assert.deepEqual(
      await colors(selected),
      selectedColors,
      "Selected date retains its colors on hover",
    )
    const disabled = day(16)
    await page.mouse.move(0, 0)
    const disabledColors = await colors(disabled)
    await disabled.hover({ force: true })
    assert.deepEqual(
      await colors(disabled),
      disabledColors,
      "Disabled date retains its colors on hover",
    )
    await page.mouse.move(0, 0)
    await selected.focus()
    await page.keyboard.press("ArrowLeft")
    await day(14).and(host.locator(":focus")).waitFor()
    await page.keyboard.press("Enter")
    await day(14).and(host.locator("[data-selected]")).waitFor()
    await day(13).click()
    await day(13).and(host.locator("[data-selected]")).waitFor()
  },
  async Dialog(page, host) {
    const trigger = host.getByRole("button", {
      name: "Review settings",
      exact: true,
    })
    await trigger.click()
    const dialog = page.getByRole("dialog", {
      name: "Workspace settings",
      exact: true,
    })
    await dialog.waitFor()
    assert.equal(
      await dialog.evaluate((node) => getComputedStyle(node).paddingTop),
      "16px",
    )
    const geometry = await dialog.evaluate((node) => ({
      display: getComputedStyle(node).display,
      gap: getComputedStyle(node).gap,
      shadow: getComputedStyle(node).boxShadow,
    }))
    assert.equal(geometry.display, "grid")
    assert.equal(geometry.gap, "16px")
    assert.notEqual(geometry.shadow, "none")
    const closer = dialog.locator('[data-part="close-trigger"]')
    const icon = await closer.evaluate((node) => ({
      position: getComputedStyle(node).position,
      top: getComputedStyle(node).top,
      right: getComputedStyle(node).right,
      background: getComputedStyle(node).backgroundColor,
      hitArea: getComputedStyle(node).width,
      cross: getComputedStyle(node, "::after").width,
      mask: getComputedStyle(node, "::after").maskImage,
    }))
    assert.match(icon.mask, /data:image\/svg\+xml/)
    assert.deepEqual(
      { ...icon, mask: undefined },
      {
        mask: undefined,
        position: "absolute",
        top: "8px",
        right: "8px",
        background: "rgba(0, 0, 0, 0)",
        hitArea: "28px",
        cross: "16px",
      },
    )
    assert.equal(
      await closer.getAttribute("aria-hidden"),
      null,
      "Close retains accessible name",
    )
    await dialog
      .getByText("Only workspace owners can change these settings.", {
        exact: true,
      })
      .waitFor()
    // The modal is visible before its deferred dismissal/focus activity starts.
    // Require native initial focus before sending a key, not an arbitrary delay.
    await dialog.locator('[data-part="close-trigger"]:focus').waitFor()
    await page.keyboard.press("Escape")
    await dialog.waitFor({ state: "hidden" })
    await page.waitForFunction(
      () => document.activeElement?.textContent?.trim() === "Review settings",
    )
    assert.ok(
      await active(trigger),
      "Dialog Escape restores focus to its trigger",
    )
  },
  async Toast(page, host) {
    const button = host.getByRole("button", {
      name: "Show notification",
      exact: true,
    })
    assert.equal(
      await button.evaluate((node) => getComputedStyle(node).height),
      "32px",
      "Toast demo must not render a browser-default button",
    )
    await button.click()
    await notice(page).waitFor()
    await page
      .getByRole("button", { name: "Dismiss Settings saved", exact: true })
      .click()
    await notice(page).waitFor({ state: "hidden" })
  },
  async Select(page, host) {
    const trigger = host.locator('[data-scope="select"][data-part="trigger"]')
    const normalBorder = await trigger.evaluate(
      (node) => getComputedStyle(node).borderTopColor,
    )
    assert.match(normalBorder, /oklch\(0\.922 0 0\)/)
    assert.equal(
      await trigger.evaluate((node) => getComputedStyle(node).boxShadow),
      "none",
      "Nova Select does not add the legacy shadow",
    )
    await page.emulateMedia({ contrast: "more" })
    assert.notEqual(
      await trigger.evaluate((node) => getComputedStyle(node).borderTopColor),
      normalBorder,
    )
    await page.emulateMedia({ contrast: "no-preference" })
    const chevron = trigger.locator('[data-part="indicator"]')
    const icon = await chevron.evaluate((node) => {
      const box = node.getBoundingClientRect()
      const iconStyle = getComputedStyle(node, "::after")
      return {
        height: box.height,
        top: parseFloat(iconStyle.top),
        position: iconStyle.position,
      }
    })
    assert.deepEqual(
      icon,
      { height: 16, top: 8, position: "absolute" },
      "Select chevron stays centered, not below its text",
    )
    await trigger.click()
    const studio = host.getByRole("option", { name: "Studio", exact: true })
    await studio.waitFor()
    await assertPopupGap(
      trigger,
      host.locator('[data-scope="select"][data-part="content"]:visible'),
      4,
    )
    await studio.click()
    await trigger.getByText("Studio", { exact: true }).waitFor()
    await host
      .locator('[data-scope="select"][data-part="content"]:visible')
      .waitFor({ state: "hidden" })
    await trigger.click()
    await studio.waitFor()
    const selected = studio.locator('[data-part="item-indicator"]')
    await selected.waitFor()
    const offset = await selected.evaluate((node) => {
      const box = node.getBoundingClientRect()
      const row = node.closest('[data-part="item"]')!.getBoundingClientRect()
      return Math.abs(box.y + box.height / 2 - row.y - row.height / 2)
    })
    assert.ok(offset <= 1, "Selected check indicator is vertically centered")
    const reopened = host.locator(
      '[data-scope="select"][data-part="content"]:visible',
    )
    await studio.click()
    await reopened.waitFor({ state: "hidden" })
  },
  async Combobox(page, host) {
    const trigger = host.locator('[data-scope="combobox"][data-part="trigger"]')
    const group = host.locator('[data-scope="combobox"][data-part="control"]')
    const silhouette = await group.evaluate((node) => {
      const style = getComputedStyle(node)
      const children = Array.from(
        node.querySelectorAll('[data-part="input"],[data-part="trigger"]'),
      )
      return {
        border: style.borderTopWidth,
        radius: style.borderTopLeftRadius,
        gap: style.gap,
        inner: children.map((child) => getComputedStyle(child).borderTopWidth),
      }
    })
    assert.deepEqual(
      silhouette,
      { border: "1px", radius: "10px", gap: "0px", inner: ["0px", "0px"] },
      "Combobox is one bordered input group, not two unrelated boxes",
    )
    await page.keyboard.press("Tab")
    const input = host.getByRole("combobox")
    await input.focus()
    assert.equal(
      await input.evaluate((e) => getComputedStyle(e).outlineStyle),
      "none",
    )
    assert.notEqual(
      await group.evaluate((e) => getComputedStyle(e).boxShadow),
      "none",
      "focus ring surrounds entire input group",
    )
    await trigger.click()
    const option = host.getByRole("option", {
      name: "Grace Hopper",
      exact: true,
    })
    await option.waitFor()
    await assertPopupGap(
      group,
      host.locator('[data-scope="combobox"][data-part="content"]:visible'),
      6,
    )
    await option.click()
    await host.getByRole("combobox").filter({ visible: true }).waitFor()
    assert.equal(await host.getByRole("combobox").inputValue(), "Grace Hopper")
  },
  async Popover(page, host) {
    const trigger = host.getByRole("button", {
      name: "Notification settings",
      exact: true,
    })
    await trigger.click()
    await assertPopupGap(
      trigger,
      host.locator('[data-scope="popover"][data-part="content"]:visible'),
      4,
    )
    const title = host.getByText("Notifications", { exact: true })
    await title.waitFor()
    const css = await title.evaluate((e) => {
      const s = getComputedStyle(e)
      return {
        fontSize: s.fontSize,
        lineHeight: s.lineHeight,
        margin: s.margin,
      }
    })
    assert.deepEqual(css, {
      fontSize: "14px",
      lineHeight: "20px",
      margin: "0px",
    })
    await page.keyboard.press("Escape")
  },
  async Progress(_page, host) {
    const root = host.locator('[data-scope="progress"][data-part="root"]')
    const track = root.locator('[data-part="track"]')
    const range = track.locator('[data-part="range"]')
    assert.ok(
      Math.abs(
        (await track.boundingBox())!.width - (await host.boundingBox())!.width,
      ) < 1,
    )
    assert.equal((await track.boundingBox())!.height, 4)
    assert.ok(
      Math.abs(
        (await range.boundingBox())!.width /
          (await track.boundingBox())!.width -
          0.64,
      ) < 0.01,
    )
  },
  async NavigationMenu(page, host) {
    const trigger = host.locator(
      '[data-scope="navigation-menu"][data-part="trigger"]',
    )
    const link = host.getByRole("link", { name: "Overview", exact: true })
    const before = await link.boundingBox()
    const triggerBefore = await trigger.boundingBox()
    await trigger.click()
    await host.getByRole("link", { name: "Design", exact: true }).waitFor()
    const after = await link.boundingBox(),
      triggerAfter = await trigger.boundingBox()
    assert.ok(before && after && triggerBefore && triggerAfter)
    assert.ok(
      Math.abs(before.y - after.y) < 1 &&
        Math.abs(triggerBefore.y - triggerAfter.y) < 1,
      "opening does not shift sibling navigation controls",
    )
    await page.keyboard.press("Escape")
  },
  async ScrollArea(page, host) {
    const viewport = host.locator(
      '[data-scope="scroll-area"][data-part="viewport"]',
    )
    await page.keyboard.press("Tab")
    await viewport.focus()
    const root = host.locator('[data-scope="scroll-area"][data-part="root"]')
    assert.equal(
      await viewport.evaluate((e) => e.matches(":focus-visible")),
      true,
    )
    assert.equal(
      await root.evaluate((e) => getComputedStyle(e).outlineWidth),
      "1px",
    )
    assert.notEqual(
      await root.evaluate((e) => getComputedStyle(e).boxShadow),
      "none",
    )
  },
  async NumberInput(page, host) {
    const control = host.locator(
      '[data-scope="number-input"][data-part="control"]',
    )
    const children = control.locator('button, input:not([type="hidden"])')
    assert.equal(
      await control.evaluate((node) => getComputedStyle(node).gap),
      "0px",
    )
    assert.ok(
      (await children.count()) >= 3,
      "NumberInput preserves both step buttons and input",
    )
    const boxes = await children.evaluateAll((nodes) =>
      nodes
        .filter((node) => node.getBoundingClientRect().width > 0)
        .map((node) => node.getBoundingClientRect().toJSON())
        .sort((a, b) => a.x - b.x),
    )
    assert.ok(
      boxes.length >= 3 &&
        boxes.every((box, i) => !i || Math.abs(box.x - boxes[i - 1].right) < 1),
      "NumberInput segments visually touch",
    )
    const description = host.getByText("Choose between one and ten tickets.", {
      exact: true,
    })
    const groupBox = await control.boundingBox(),
      descBox = await description.boundingBox()
    assert.ok(
      groupBox && descBox && descBox.y >= groupBox.y + groupBox.height + 3,
      "description does not collide with control",
    )
    await page.keyboard.press("Tab")
    const input = control.locator("input:visible")
    await input.focus()
    assert.equal(
      await input.evaluate((e) => getComputedStyle(e).outlineStyle),
      "none",
    )
    assert.notEqual(
      await control.evaluate((e) => getComputedStyle(e).boxShadow),
      "none",
    )
  },
  async OTPInput(_page, host) {
    const inputs = host.locator('[data-scope="otp-input"][data-part="input"]')
    assert.equal(await inputs.count(), 6)
    const geometry = await inputs.evaluateAll((nodes) =>
      nodes.map((node) => {
        const rect = node.getBoundingClientRect()
        const style = getComputedStyle(node)
        return {
          x: rect.x,
          right: rect.right,
          height: rect.height,
          radius: style.borderTopLeftRadius,
          borderRight: style.borderRightWidth,
        }
      }),
    )
    assert.ok(
      geometry.every(
        (box, i) =>
          box.height === 32 &&
          (!i || Math.abs(box.x - geometry[i - 1].right) < 1),
      ),
      "OTPInput slots are a contiguous 32px medium control",
    )
    assert.equal(geometry[0].radius, "10px")
    assert.equal(geometry[5].borderRight, "1px")
  },
  async HoverCard(page, host) {
    const trigger = host.getByRole("link", { name: "Studio workspace" })
    const content = host.locator(
      '[data-scope="hover-card"][data-part="content"]',
    )
    await page.mouse.move(0, 0)
    await trigger.hover()
    await content.waitFor({ state: "visible" })
    await assertPopupGap(trigger, content, 4)
    await trigger.focus()
    await page.keyboard.press("Escape")
    await content.waitFor({ state: "hidden" })
  },
  async Menu(page, host) {
    const trigger = host.locator('[data-scope="menu"][data-part="trigger"]')
    await trigger.click()
    await host.getByRole("menuitem", { name: "Rename" }).waitFor()
    await assertPopupGap(
      trigger,
      host.locator('[data-scope="menu"][data-part="content"]:visible'),
      4,
    )
    await host
      .locator('[data-scope="menu"][data-part="content"]:focus')
      .waitFor()
    await page.keyboard.press("Escape")
    await host
      .locator('[data-scope="menu"][data-part="content"]:visible')
      .waitFor({ state: "hidden" })
  },
  async Tree(_page, host) {
    const heading = host.locator('[data-scope="tree-view"][data-part="label"]')
    assert.equal(
      await heading.evaluate((e) => getComputedStyle(e).fontSize),
      "14px",
    )
    assert.equal(
      await heading.evaluate((e) => getComputedStyle(e).lineHeight),
      "21px",
    )
    const branch = host
      .locator('[data-scope="tree-view"][data-part="branch-control"]')
      .first()
    const trigger = branch.locator('[data-part="branch-trigger"]')
    const label = branch.locator('[data-part="branch-text"]')
    const item = host
      .locator('[data-scope="tree-view"][data-part="item"]')
      .first()
    assert.equal(
      await branch.evaluate((node) => getComputedStyle(node).display),
      "flex",
    )
    assert.equal(
      await item.evaluate((node) => getComputedStyle(node).display),
      "flex",
    )
    const a = await trigger.boundingBox(),
      b = await label.boundingBox(),
      c = await item.boundingBox(),
      d = await branch.boundingBox()
    assert.ok(
      a && b && c && d && Math.abs(a.y + a.height / 2 - b.y - b.height / 2) < 2,
      "Folder chevron and title are aligned",
    )
    assert.ok(c.x > d.x, "Children are indented relative to their parent")
  },
  async Splitter(page, host) {
    await host.getByText("Files and folders", { exact: true }).waitFor()
    await host.getByText("Selected file details", { exact: true }).waitFor()
    const handle = host.locator(
      '[data-scope="splitter"][data-part="resize-trigger"]',
    )
    await handle.waitFor()
    const panels = host.locator('[data-scope="splitter"][data-part="panel"]')
    const left = await panels.nth(0).boundingBox(),
      right = await panels.nth(1).boundingBox(),
      target = await handle.boundingBox()
    assert.ok(left && right && target)
    assert.ok(
      Math.abs(right.x - (left.x + left.width) - 1) < 1,
      "only the 1px divider consumes pane layout",
    )
    assert.equal(target.width, 24, "maintain the accessible pointer target")
    const grip = await handle.evaluate((node) => {
      const css = getComputedStyle(node, "::after")
      return {
        width: css.width,
        height: css.height,
        image: css.backgroundImage,
      }
    })
    assert.deepEqual(grip, { width: "4px", height: "24px", image: "none" })
    await page.keyboard.press("Tab")
    await handle.focus()
    assert.equal(
      await handle.evaluate((node) => node.matches(":focus-visible")),
      true,
    )
    assert.equal(
      await handle.evaluate((node) => getComputedStyle(node).outlineColor),
      "rgba(0, 0, 0, 0)",
    )
    assert.notEqual(
      await handle.evaluate(
        (node) => getComputedStyle(node, "::before").boxShadow,
      ),
      "none",
    )
    assert.equal(
      await handle.evaluate((node) => getComputedStyle(node, "::before").width),
      "1px",
    )
    const initial = Number(await handle.getAttribute("aria-valuenow"))
    const panel = host
      .locator('[data-scope="splitter"][data-part="panel"]')
      .first()
    const initialWidth = (await panel.boundingBox())!.width
    await handle.press("ArrowRight")
    assert.equal(
      Number(await handle.getAttribute("aria-valuenow")),
      initial + 5,
    )
    assert.ok((await panel.boundingBox())!.width > initialWidth)
    await handle.blur()
    const box = await handle.boundingBox()
    assert.ok(box)
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    const noPointerRing = async () => {
      await handle.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      )
      assert.equal(
        await handle.evaluate(
          (node) => getComputedStyle(node, "::before").boxShadow,
        ),
        "none",
        "pointer-invoked focus must not paint a keyboard ring",
      )
    }
    await noPointerRing()
    await page.mouse.move(box.x + box.width / 2 + 25, box.y + box.height / 2, {
      steps: 5,
    })
    await noPointerRing()
    assert.ok(Number(await handle.getAttribute("aria-valuenow")) > initial + 5)
    await page.mouse.up()
    await noPointerRing()
    await page.keyboard.press("Tab")
    await handle.focus()
    assert.notEqual(
      await handle.evaluate(
        (node) => getComputedStyle(node, "::before").boxShadow,
      ),
      "none",
      "keyboard ring returns after pointer dragging",
    )
    await handle.blur()
    assert.equal(
      await host
        .locator('[data-scope="splitter"][data-part="panel"]')
        .first()
        .evaluate((node) => getComputedStyle(node).paddingTop),
      "16px",
    )
  },
}

let browser
try {
  await new Promise((resolve, reject) =>
    server.once("error", reject).listen(0, "127.0.0.1", resolve),
  )
  const origin = `http://127.0.0.1:${server.address().port}`
  const index = await fetch(`${origin}/index.json`)
  assert.ok(index.ok, "Build Storybook before running the browser check.")
  const { entries } = await index.json()
  const names = Object.keys(catalog)
  assert.equal(
    names.length,
    46,
    "46 Ready component families (45 originals + AvatarGroup)",
  )
  const stories = Object.values(entries).filter(
    (entry) =>
      entry.type === "story" && /^(react|vue|solid|svelte)-/.test(entry.id),
  )
  const expectedCount =
    names.reduce((sum, name) => sum + scenariosFor(name).length, 0) *
    frameworks.length
  assert.equal(
    stories.length,
    expectedCount,
    "Every named scenario has four native stories",
  )
  for (const name of names) {
    for (const framework of frameworks) {
      for (const scenario of scenariosFor(name)) {
        const id = storyId(name, framework, scenario.name)
        assert.ok(entries[id]?.type === "story", `Missing story: ${id}`)
      }
    }
  }

  browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : {}),
    timeout: 15000,
  })
  const context = await browser.newContext({
    viewport: { width: 1120, height: 800 },
  })
  context.setDefaultTimeout(8000)
  const errors = []
  async function watchPage() {
    const page = await context.newPage()
    page.on("pageerror", (error) =>
      errors.push(`${page.url()}: ${error.message}`),
    )
    return page
  }

  const results = await Promise.allSettled(
    frameworks.map(async (framework) => {
      const page = await watchPage()
      for (const name of names) {
        const id = storyId(name, framework)
        try {
          const response = await page.goto(storyURL(origin, id), {
            waitUntil: "domcontentloaded",
          })
          assert.ok(response?.ok())
          const host = await assertRendered(page, name, framework)
          await verifiers[name]?.(page, host)
          // Every added scenario must mount its real native component as well.
          for (const scenario of scenariosFor(name).slice(1)) {
            const variantId = storyId(name, framework, scenario.name)
            await page.goto(storyURL(origin, variantId), {
              waitUntil: "domcontentloaded",
            })
            await assertRendered(page, name, framework)
          }
        } catch (error) {
          throw new Error(`Storybook ${id}: ${error.message}`, { cause: error })
        }
      }
      await page.close()
    }),
  )
  const failures = results
    .filter((result) => result.status === "rejected")
    .map((result) => result.reason)
  if (failures.length)
    throw new AggregateError(
      failures,
      failures.map((error) => error.message).join("\n"),
    )

  // Test the actual Storybook canvas, not a separate component fixture.
  // Real pointer events and rendered intermediate heights are required.
  for (const preset of ["shadcn", "element-plus"]) {
    for (const framework of frameworks) {
      const page = await watchPage()
      await page.emulateMedia({ reducedMotion: "no-preference" })
      await page.goto(
        storyURL(origin, storyId("Collapse", framework)) +
          "&globals=readyPreset:" +
          preset,
      )
      const host = await assertRendered(page, "Collapse", framework)
      assert.equal(
        await page.locator("html").getAttribute("data-rd-preset"),
        preset,
      )
      const triggers = host.locator('[data-part="item-trigger"]')
      for (const [index, opening] of [
        [0, false],
        [0, true],
        [1, true],
      ] as const) {
        const panel = host.locator('[data-part="item-content"]').nth(index)
        const start = await panel.evaluate(
          (node) => node.getBoundingClientRect().height,
        )
        const sample = panel.evaluate(async (node) => {
          const heights: number[] = []
          const start = performance.now()
          while (performance.now() - start < 850) {
            await new Promise(requestAnimationFrame)
            heights.push(node.getBoundingClientRect().height)
          }
          return heights
        })
        await triggers.nth(index).click()
        const frames = await sample
        const end = await panel.evaluate(
          (node) => node.getBoundingClientRect().height,
        )
        const maximum = Math.max(start, end)
        assert.ok(
          opening ? start < 2 && end > 20 : start > 20 && end < 2,
          `${preset}/${framework}: Collapse did not reach its target height`,
        )
        assert.ok(
          new Set(frames.filter((height) => height > 2 && height < maximum - 2))
            .size >= 3,
          `${preset}/${framework}: Collapse must paint intermediate heights`,
        )
      }
      await page.close()
    }
  }

  // A component's initial desktop render is insufficient: validate narrow
  // layout in each native runtime without masking document overflow.
  const mobile = await browser.newContext({
    viewport: { width: 360, height: 640 },
  })
  try {
    for (const framework of frameworks) {
      const page = await mobile.newPage()
      for (const name of [
        "Calendar",
        "Carousel",
        "Tabs",
        "Tree",
        "Toast",
        "OTPInput",
        "NumberInput",
        "Combobox",
      ]) {
        await page.goto(storyURL(origin, storyId(name, framework)))
        await assertRendered(page, name, framework)
        const scroll = await page.evaluate(
          () => document.documentElement.scrollWidth,
        )
        assert.ok(
          scroll <= 360,
          `${name}/${framework} overflows at 360px: ${scroll}`,
        )
      }
      await page.close()
    }
  } finally {
    await mobile.close()
  }

  // The real Storybook manager changes stories within its preview frame.
  // Changing the runtime and back must dispose the prior toast host, which
  // enforces at most one host per document and owns any visible notification.
  const manager = await watchPage()
  await manager.goto(`${origin}/?path=/story/${storyId("Toast", "react")}`)
  const canvas = manager.frameLocator("#storybook-preview-iframe")
  const initial = await assertRendered(canvas, "Toast", "react")
  await initial
    .getByRole("button", { name: "Show notification", exact: true })
    .click()
  await notice(canvas).waitFor()
  for (const framework of ["svelte", "react"]) {
    const item = manager.locator(
      `[data-item-id="${storyId("Toast", framework)}"]`,
    )
    if (!(await item.isVisible())) {
      const branch = manager
        .locator(`[data-item-id="${framework}"] [aria-expanded]`)
        .first()
      if (
        (await branch.isVisible()) &&
        (await branch.getAttribute("aria-expanded")) === "false"
      )
        await branch.click()
      const component = manager.locator(
        `[data-item-id="${framework}-toast"] [aria-expanded]`,
      )
      await component.waitFor({ state: "visible" })
      if (
        (await component.isVisible()) &&
        (await component.getAttribute("aria-expanded")) === "false"
      )
        await component.click()
    }
    await item.click()
    const host = await assertRendered(canvas, "Toast", framework)
    await notice(canvas).waitFor({ state: "hidden" })
    await host
      .getByRole("button", { name: "Show notification", exact: true })
      .click()
    await notice(canvas).waitFor()
  }

  // Docs uses nested isolated iframes. Storybook does not pass toolbar
  // globals to their URLs, so enforce the actual design preset there as well.
  // Test the public manager entry and real toolbar actions, not a fixture.
  for (const framework of frameworks) {
    await manager.goto(
      `${origin}/?path=/docs/${framework}-collapse--docs&globals=readyPreset:element-plus;readyTheme:default`,
    )
    const docs = manager.frameLocator("#storybook-preview-iframe")
    const example = docs
      .frameLocator(`iframe[src*="id=${framework}-collapse--default"]`)
      .first()
    await example
      .locator('html[data-rd-preset="element-plus"][data-rd-theme="default"]')
      .waitFor()
    const trigger = example
      .locator('[data-ready-story="Collapse"] [data-part="item-trigger"]')
      .first()
    const panel = example
      .locator('[data-ready-story="Collapse"] [data-part="item-content"]')
      .first()
    await trigger.waitFor()
    const initialHeight = await panel.evaluate(
      (node) => node.getBoundingClientRect().height,
    )
    const heights = panel.evaluate(async (node) => {
      const frames: number[] = []
      const deadline = performance.now() + 850
      while (performance.now() < deadline) {
        await new Promise(requestAnimationFrame)
        frames.push(node.getBoundingClientRect().height)
      }
      return frames
    })
    await trigger.click()
    assert.ok(
      new Set(
        (await heights).filter(
          (height) => height > 2 && height < initialHeight - 2,
        ),
      ).size >= 3,
      `Element Plus Docs/${framework}: real collapse animation missing`,
    )
    await manager
      .getByRole("button", { name: "Color mode Light", exact: true })
      .click()
    await manager.getByText("Dark", { exact: true }).click()
    await example
      .locator('html[data-rd-preset="element-plus"][data-rd-theme="dark"]')
      .waitFor()
    await manager
      .getByRole("button", { name: "Design preset Element Plus", exact: true })
      .click()
    await manager.getByText("Shadcn", { exact: true }).click()
    await example
      .locator('html[data-rd-preset="shadcn"][data-rd-theme="dark"]')
      .waitFor()
    await manager
      .getByRole("button", { name: "Design preset Shadcn", exact: true })
      .click()
    await manager.getByText("Element Plus", { exact: true }).click()
    await example
      .locator('html[data-rd-preset="element-plus"][data-rd-theme="dark"]')
      .waitFor()
  }

  assert.deepEqual(
    errors,
    [],
    "Unexpected errors in the real Storybook and its canvases",
  )
  console.log(
    `Storybook: all ${expectedCount} native scenarios rendered (184 defaults); ${Object.keys(verifiers).length} interaction and geometry samples passed in all four runtimes; manager remount passed.`,
  )
} finally {
  await browser?.close()
  if (server.listening) await new Promise((resolve) => server.close(resolve))
}
