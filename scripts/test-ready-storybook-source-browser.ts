import assert from "node:assert/strict"
import { createServer } from "node:http"
import { readFile, realpath } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright"

const built = await realpath(
  process.env.STORYBOOK_DIR ??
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

const name = "Email me product updates"
let browser
try {
  await new Promise((resolve, reject) =>
    server.once("error", reject).listen(0, "127.0.0.1", resolve),
  )
  const origin = `http://127.0.0.1:${server.address().port}`
  browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROMIUM_PATH
      ? { executablePath: process.env.CHROMIUM_PATH }
      : {}),
  })
  const context = await browser.newContext({
    viewport: { width: 1280, height: 860 },
  })
  context.setDefaultTimeout(8000)
  await context.grantPermissions(["clipboard-read", "clipboard-write"], {
    origin,
  })
  const errors = []

  // Exercise the actual manager rather than directly mounting the host.
  const manager = await context.newPage()
  manager.on("pageerror", (error) => errors.push(error.message))
  await manager.goto(`${origin}/?path=/story/react-checkbox--default`)
  const canvas = manager.frameLocator("#storybook-preview-iframe")
  const codeTab = manager.getByRole("tab", { name: "Code", exact: true })
  const code = manager.locator(".docblock-source").filter({ visible: true })
  // Storybook 10's native syntax highlighter uses a div inside pre, not a code tag.
  const snippet = code.locator("pre > div")
  const checked = canvas.getByRole("checkbox", { name, checked: true })
  await canvas.getByRole("checkbox", { name }).focus()
  await manager.keyboard.press("Space")
  await checked.waitFor({ state: "attached" })
  await codeTab.click()
  await snippet.waitFor()
  assert.match(await snippet.textContent(), /from ['"]@destyler-ui\/react['"]/)
  assert.match(await snippet.textContent(), /label="Email me product updates"/)
  assert.match(await snippet.textContent(), /name="product-updates"/)
  assert.match(
    await snippet.textContent(),
    /import ['"]virtual:destyler\.css['"]/,
  )
  assert.doesNotMatch(await snippet.textContent(), /v-bind=|\{\s*\.\.\./)
  assert.equal(
    await canvas.locator("[data-ready-source]").count(),
    0,
    "No custom source card in the canvas",
  )

  // The actual iframe must load generated component styles, not a downloadable theme.
  assert.equal(
    (await context.request.get(`${origin}/styles/shadcn-ready.css`)).status(),
    404,
  )
  const control = canvas.locator('[data-scope="checkbox"][data-part="control"]')
  assert.equal(
    await control.evaluate((node) => getComputedStyle(node).width),
    "16px",
  )

  await code.getByRole("button", { name: "Copy", exact: true }).click()
  await code.getByRole("button", { name: "Copied!", exact: true }).waitFor()
  assert.equal(
    (await manager.evaluate(() => navigator.clipboard.readText())).trim(),
    (await snippet.textContent()).trim(),
  )

  const theme = canvas.locator("html")
  assert.equal(await theme.getAttribute("data-rd-theme"), "default")
  const surface = () =>
    theme.evaluate((node) =>
      getComputedStyle(node)
        .getPropertyValue("--rd-system-colors--surface")
        .trim(),
    )
  assert.ok(await surface())
  await manager.getByRole("button", { name: /Color mode Light/ }).click()
  await manager.getByText("Dark", { exact: true }).click()
  await canvas.locator('html[data-rd-theme="dark"]').waitFor()
  assert.equal(await checked.count(), 1)
  await snippet.waitFor()

  await manager.getByRole("button", { name: /Design preset Shadcn/ }).click()
  await manager.getByText("Element Plus", { exact: true }).click()
  await canvas.locator('html[data-rd-preset="element-plus"]').waitFor()
  assert.equal(
    await control.evaluate((node) => getComputedStyle(node).width),
    "14px",
  )
  assert.equal(await checked.count(), 1)
  assert.equal(await canvas.locator("#destyler-storybook-preset").count(), 1)
  await manager
    .getByRole("button", { name: /Design preset Element Plus/ })
    .click()
  await manager.getByText("Shadcn", { exact: true }).click()
  await canvas.locator('html[data-rd-preset="shadcn"]').waitFor()
  assert.equal(
    await control.evaluate((node) => getComputedStyle(node).width),
    "16px",
  )

  // Native controls must change actual props on the existing native component,
  // not reset its unrelated checked state or replace the DOM node.
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    await manager.goto(`${origin}/?path=/story/${framework}-checkbox--default`)
    const checkbox = canvas.getByRole("checkbox", { name })
    await checkbox.focus()
    await manager.keyboard.press("Space")
    await checked.waitFor({ state: "attached" })
    const control = canvas.locator(
      '[data-scope="checkbox"][data-part="control"]',
    )
    const initialWidth = await control.evaluate((node) => {
      node.dataset.storybookControlProbe = "preserved"
      return getComputedStyle(node).width
    })
    await manager.getByRole("tab", { name: /^Controls/ }).click()
    const size = manager.getByRole("combobox", { name: "size", exact: true })
    await size.selectOption("lg")
    await canvas
      .locator('[data-rd-recipe="checkbox"][data-rd-size="lg"]')
      .waitFor({ state: "attached" })
    assert.notEqual(
      await control.evaluate((node) => getComputedStyle(node).width),
      initialWidth,
    )
    assert.equal(
      await control.getAttribute("data-storybook-control-probe"),
      "preserved",
    )
    assert.equal(await checked.count(), 1)
    const disabled = manager.locator('label[aria-label="disabled"]')
    await disabled.click()
    await canvas
      .getByRole("checkbox", { name })
      .locator("xpath=self::*[@disabled]")
      .waitFor({ state: "attached" })
    await disabled.click()
    await canvas
      .getByRole("checkbox", { name })
      .locator("xpath=self::*[not(@disabled)]")
      .waitFor({ state: "attached" })
    await manager.getByRole("button", { name: "Reset controls" }).click()
    await canvas
      .locator('[data-rd-recipe="checkbox"][data-rd-size="md"]')
      .waitFor({ state: "attached" })
    assert.equal(await checked.count(), 1)
    assert.equal(
      await control.getAttribute("data-storybook-control-probe"),
      "preserved",
    )
  }

  for (const framework of ["react", "vue", "solid", "svelte"]) {
    await manager.goto(`${origin}/?path=/story/${framework}-select--controlled`)
    const output = canvas.locator('output[aria-label="Current value"]')
    await output.filter({ hasText: "studio" }).waitFor()
    await canvas.locator('[data-scope="select"][data-part="trigger"]').click()
    await canvas.getByRole("option", { name: "Personal", exact: true }).click()
    await output.filter({ hasText: "personal" }).waitFor()
    await manager.getByRole("tab", { name: /^Controls/ }).click()
    await manager
      .getByRole("combobox", { name: "size", exact: true })
      .selectOption("lg")
    await canvas
      .locator('[data-rd-recipe="select"][data-rd-size="lg"]')
      .waitFor({ state: "attached" })
    assert.equal(await output.textContent(), "personal")
  }

  // The native Code panel must follow the selected story and its syntax.
  await manager.goto(`${origin}/?path=/story/solid-splitter--default`)
  await canvas
    .locator(
      '[data-ready-story="Splitter"][data-framework="solid"][data-status="ready"]',
    )
    .waitFor()
  await codeTab.click()
  for (const [framework, syntax] of [
    ["solid", /first=\{/],
    ["vue", /<template #first>/],
    ["svelte", /\{#snippet first\(\)\}/],
  ]) {
    if (framework !== "solid") {
      const item = manager.locator(
        `[data-item-id="${framework}-splitter--default"]`,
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
          `[data-item-id="${framework}-splitter"] [aria-expanded]`,
        )
        if (
          (await component.isVisible()) &&
          (await component.getAttribute("aria-expanded")) === "false"
        )
          await component.click()
      }
      await item.click()
      await canvas
        .locator(
          `[data-ready-story="Splitter"][data-framework="${framework}"][data-status="ready"]`,
        )
        .waitFor()
    }
    await snippet.waitFor()
    await manager.waitForFunction(
      (framework) =>
        document
          .querySelector(".docblock-source pre > div")
          ?.textContent?.includes(`@destyler-ui/${framework}`),
      framework,
    )
    const rendered = await snippet.textContent()
    assert.match(rendered, syntax)
    assert.match(rendered, /label="Files"/)
    assert.match(
      rendered,
      framework === "vue" ? /:default-size="35"/ : /defaultSize=\{35\}/,
    )
    assert.doesNotMatch(rendered, /v-bind=|\{\s*\.\.\./)
    await canvas.getByText("Files and folders", { exact: true }).waitFor()
    assert.equal(await canvas.locator("[data-ready-source]").count(), 0)
  }

  // Installation/implementation/theme links live on Storybook's native Docs
  // page rather than a custom card inserted in the component preview.
  await manager.goto(`${origin}/?path=/docs/react-checkbox--docs`)
  const docs = manager.frameLocator("#storybook-preview-iframe")
  await docs
    .getByRole("link", { name: "View implementation on GitHub" })
    .first()
    .waitFor()
  assert.match(
    await docs
      .getByRole("link", { name: "View implementation on GitHub" })
      .first()
      .getAttribute("href"),
    /packages\/react\/src\/components\/checkbox\/checkbox\.tsx$/,
  )
  assert.match(
    await docs
      .getByRole("link", { name: "Install Ready" })
      .first()
      .getAttribute("href"),
    /packages\/shared\/UI-QUICKSTART\.md$/,
  )
  const implementationUrl = await docs
    .getByRole("link", { name: "View implementation on GitHub" })
    .first()
    .getAttribute("href")
  const revision = implementationUrl.match(/\/blob\/([a-f0-9]{40})\//)?.[1]
  assert.ok(revision)
  for (const [framework, ext] of [
    ["react", "tsx"],
    ["solid", "tsx"],
    ["vue", "vue"],
    ["svelte", "svelte"],
  ]) {
    await manager.goto(`${origin}/?path=/docs/${framework}-calendar--docs`)
    await docs
      .getByRole("link", { name: "View implementation on GitHub" })
      .first()
      .waitFor()
    const implementations = await docs
      .getByRole("link", { name: "View implementation on GitHub" })
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")))
    assert.ok(
      implementations.includes(
        `https://github.com/destyler/designs/blob/${revision}/packages/${framework}/src/components/calendar/calendar.${ext}`,
      ),
      `${framework}: Calendar implementation link matches the shared implementation revision`,
    )
  }
  await manager.goto(`${origin}/?path=/docs/react-checkbox--docs`)
  await docs
    .getByRole("link", { name: "Configure the design preset" })
    .first()
    .waitFor()
  assert.match(
    await docs
      .getByRole("link", { name: "Configure the design preset" })
      .first()
      .getAttribute("href"),
    /packages\/system#configuration-and-integration$/,
  )

  // Each native Docs example runs in a separate iframe. The default 100px
  // height visibly clipped Calendar and Tree while all canvas tests passed.
  for (const preset of ["element-plus", "shadcn"]) {
    for (const component of [
      "calendar",
      "carousel",
      "tree",
      "select",
      "signature",
    ]) {
      for (const framework of ["react", "vue", "solid", "svelte"]) {
        await manager.goto(
          `${origin}/?path=/docs/${framework}-${component}--docs&globals=readyPreset:${preset};readyTheme:default`,
        )
        const frames = manager.frameLocator("#storybook-preview-iframe")
        await frames
          .getByRole("link", { name: "Install Ready" })
          .first()
          .waitFor()
        const frame = frames
          .frameLocator(`iframe[src*="id=${framework}-${component}--default"]`)
          .last()
        await frame.locator(`html[data-rd-preset="${preset}"]`).waitFor()
        const story = frame.locator('[data-ready-story][data-status="ready"]')
        await story.locator(":scope > div > *:visible").first().waitFor()
        const dimensions = await story.evaluate((node) => ({
          height: innerHeight,
          scrollHeight: document.documentElement.scrollHeight,
          bottom: node.getBoundingClientRect().bottom,
        }))
        assert.ok(
          dimensions.bottom <= dimensions.height &&
            dimensions.scrollHeight <= dimensions.height,
          `${preset}/${component}/${framework} Docs iframe clips content: ${JSON.stringify(dimensions)}`,
        )
      }
    }
  }

  // Check actual control geometry, not only theme tokens or canvas chrome.
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    await manager.goto(`${origin}/?path=/story/${framework}-switch--default`)
    await canvas
      .locator('[data-ready-story="Switch"][data-status="ready"]')
      .waitFor()
    const sw = canvas.locator('[data-scope="switch"][data-part="control"]')
    if ((await theme.getAttribute("data-rd-theme")) !== "default") {
      await manager.getByRole("button", { name: /Color mode/ }).click()
      await manager.getByText("Light", { exact: true }).click()
      await canvas.locator('html[data-rd-theme="default"]').waitFor()
    }
    const geometry = await sw.evaluate((node) => {
      const style = getComputedStyle(node)
      return {
        width: parseFloat(style.width),
        height: parseFloat(style.height),
      }
    })
    assert.equal(geometry.width, 32, `${framework}: actual Shadcn switch width`)
    assert.ok(
      Math.abs(geometry.height - 18.4) < 0.1,
      `${framework}: actual Shadcn switch height`,
    )
    // Compare the *rendered* unchecked track against the official Base Nova site input
    // token, not a generic Ready palette. High-contrast preference restores
    // the darker boundary without changing native state or geometry.
    const trackColor = () =>
      sw.evaluate(async (node) => {
        await Promise.allSettled(
          node.getAnimations().map((animation) => animation.finished),
        )
        return getComputedStyle(node).backgroundColor
      })
    assert.ok(
      await sw.evaluate(async (node) => {
        await document.fonts.ready
        return (
          getComputedStyle(node).fontFamily.includes("Geist Variable") &&
          [...document.fonts].some(
            (face) =>
              face.family.includes("Geist Variable") &&
              face.status === "loaded",
          )
        )
      }),
      "Storybook uses the same actual Geist font as shadcn docs",
    )
    const normalTrack = await trackColor()
    assert.match(normalTrack, /oklch\(0\.922 0 0\)/)
    await manager.emulateMedia({ contrast: "more" })
    assert.match(await trackColor(), /oklch\(0\.55 0\.016 285\.938\)/)
    await manager.emulateMedia({ contrast: "no-preference" })

    await manager.getByRole("button", { name: /Color mode Light/ }).click()
    await manager.getByText("Dark", { exact: true }).click()
    await canvas.locator('html[data-rd-theme="dark"]').waitFor()
    assert.notEqual(
      await trackColor(),
      normalTrack,
      "switch track responds to dark mode",
    )
    assert.equal(
      await sw.evaluate((node) => parseFloat(getComputedStyle(node).width)),
      32,
    )
    await manager.getByRole("button", { name: /Color mode Dark/ }).click()
    await manager.getByText("Light", { exact: true }).click()
    await canvas.locator('html[data-rd-theme="default"]').waitFor()
    assert.equal(await trackColor(), normalTrack)
    await manager.emulateMedia({ forcedColors: "active" })
    const input = canvas.locator(
      '[data-scope="switch"][data-part="root"] input',
    )
    const thumb = canvas.locator('[data-scope="switch"][data-part="thumb"]')
    const systemColor = (keyword) =>
      thumb.evaluate((node, color) => {
        const probe = node.ownerDocument.createElement("span")
        probe.style.forcedColorAdjust = "none"
        probe.style.backgroundColor = color
        node.ownerDocument.body.append(probe)
        const value = getComputedStyle(probe).backgroundColor
        probe.remove()
        return value
      }, keyword)
    assert.equal(await thumb.getAttribute("data-state"), "unchecked")
    assert.equal(
      await thumb.evaluate((node) => getComputedStyle(node).backgroundColor),
      await systemColor("CanvasText"),
    )
    await input.focus()
    await manager.keyboard.press("Space")
    await canvas
      .locator('[data-scope="switch"][data-part="thumb"][data-state="checked"]')
      .waitFor()
    assert.equal(
      await thumb.evaluate((node) => getComputedStyle(node).backgroundColor),
      await systemColor("Highlight"),
    )
    assert.ok(await input.evaluate((node) => node.matches(":focus-visible")))
    const focus = await sw.evaluate(async (node) => {
      const animations = node.getAnimations()
      await Promise.allSettled(
        animations.map((animation) => animation.finished),
      )
      const style = getComputedStyle(node)
      return {
        color: style.outlineColor,
        width: style.outlineWidth,
        style: style.outlineStyle,
        offset: style.outlineOffset,
        transition: style.transitionProperty,
        animations: animations.length,
      }
    })
    assert.equal(focus.transition, "none", JSON.stringify(focus))
    assert.equal(
      focus.color,
      await systemColor("Highlight"),
      JSON.stringify(focus),
    )
    assert.equal(focus.width, "3px", JSON.stringify(focus))
    assert.equal(focus.style, "solid", JSON.stringify(focus))
    assert.equal(focus.offset, "3px", JSON.stringify(focus))
    await manager.keyboard.press("Space")
    await canvas
      .locator(
        '[data-scope="switch"][data-part="thumb"][data-state="unchecked"]',
      )
      .waitFor()
    assert.equal(
      await thumb.evaluate((node) => getComputedStyle(node).backgroundColor),
      await systemColor("CanvasText"),
    )
    await manager.emulateMedia({ forcedColors: "none" })
  }
  assert.deepEqual(
    errors,
    [],
    "Unexpected uncaught errors in the source/preview stories",
  )
  console.log(
    "Storybook source: framework-native examples, GitHub links, exact clipboard, theme switch, and live story state passed.",
  )
} finally {
  await browser?.close()
  if (server.listening) await new Promise((resolve) => server.close(resolve))
}
