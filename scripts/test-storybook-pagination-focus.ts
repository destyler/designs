/** Trusted keyboard focus in built Storybook, with controlled acceptance driven by a promise. */
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium, firefox, webkit } from "playwright"

const root = resolve(process.env.STORYBOOK_DIST ?? "artifacts/storybook")
const engines = { chromium, firefox, webkit }
const requested =
  process.argv.find((arg) => arg.startsWith("--browser="))?.slice(10) ??
  "chromium"
assert.ok(Object.hasOwn(engines, requested), `Unknown browser ${requested}`)
const browserName = requested as keyof typeof engines
const runner = engines[browserName]
const browser = await runner.launch({
  executablePath: process.env[browserName.toUpperCase() + "_PATH"] || undefined,
})
const origin = "http://ready-pagination-focus.test"
const mime = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
}
const presets = process.env.PAGER_PRESETS?.split(",") ?? [
  "element-plus",
  "shadcn",
]
const frameworks = process.env.PAGER_FRAMEWORKS?.split(",") ?? [
  "react",
  "vue",
  "svelte",
  "solid",
]
const modes = [
  "immediate",
  "delayed",
  "veto",
  "outside",
  "body-blur",
  "superseded",
  "retained",
  "uncontrolled",
  "unmount",
] as const
type Mode = (typeof modes)[number]
type FixtureArgs = {
  label: string
  count: number
  pageSize: number
  pagerCount: number
  page?: number
  defaultPage?: number
  onPageChange: (page: number) => void
}
type FixtureHost = HTMLElement & { setArgs(args: FixtureArgs): void }
declare global {
  interface Window {
    pagerAudit: {
      requests: number[]
      update(page: number): void
      accept?: () => void
      trusted?: boolean
      host: FixtureHost
    }
  }
}

async function check(framework: string, preset: string, mode: Mode) {
  const page = await browser.newPage({ viewport: { width: 900, height: 600 } })
  page.setDefaultTimeout(6000)
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.route(origin + "/**", async (route) => {
    const path = resolve(root, "." + new URL(route.request().url()).pathname)
    if (!path.startsWith(root + sep)) return route.abort()
    try {
      return await route.fulfill({
        contentType:
          mime[extname(path) as keyof typeof mime] ??
          "application/octet-stream",
        body: await readFile(path),
      })
    } catch {
      return route.abort()
    }
  })
  try {
    await page.goto(
      `${origin}/iframe.html?id=${framework}-pagination--fast-jump-controlled-veto&viewMode=story&globals=readyPreset:${preset};readyTheme:default`,
    )
    const host = page.locator("[data-ready-story][data-status=ready]")
    const pager = host.locator("[data-scope=pagination][data-part=root]")
    const current = pager.locator("[aria-current=page]")
    const jump = pager.locator("[data-rd-jump=next]")
    const outside = page.locator("#outside")
    await pager.waitFor()
    await host.evaluate((node, mode) => {
      const host = node as FixtureHost
      const before = document.createElement("button")
      before.id = "outside"
      before.textContent = "Outside pager"
      document.body.prepend(before)
      const starts = mode === "retained" ? 8 : 14
      const args: FixtureArgs = {
        label: "Pages",
        count: 200,
        pageSize: 10,
        pagerCount: 7,
        ...(mode === "uncontrolled"
          ? { defaultPage: starts }
          : { page: starts }),
        onPageChange: (next) => {
          window.pagerAudit.requests.push(next)
          if (mode === "immediate") update(next)
          else if (!["veto", "uncontrolled"].includes(mode)) {
            new Promise<void>((accept) => {
              window.pagerAudit.accept = accept
            }).then(() => update(next))
          }
        },
      }
      const update = (current: number) =>
        host.setArgs({ ...args, page: current })
      window.pagerAudit = { requests: [], update, host }
      document.addEventListener("click", (event) => {
        if ((event.target as Element | null)?.closest("[data-rd-jump]"))
          window.pagerAudit.trusted = event.isTrusted
      })
      host.setArgs(args)
      if (mode === "uncontrolled") {
        const parent = host.parentNode
        host.remove()
        parent!.append(host)
      }
    }, mode)
    const frames = () =>
      page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() => requestAnimationFrame(resolve)),
            ),
          ),
      )
    const waitPage = (target: number) =>
      page.waitForFunction(
        (n) =>
          document
            .querySelector("[data-ready-story] [aria-current=page]")
            ?.textContent?.trim() === String(n),
        target,
      )
    const getFocus = () =>
      page.evaluate(() => {
        const el = document.activeElement
        return el === document.body
          ? "body"
          : el?.id === "outside"
            ? "outside"
            : (el?.getAttribute("data-rd-jump") ??
              el?.getAttribute("data-index") ??
              el?.tagName)
      })
    const start = mode === "retained" ? 8 : 14
    const wanted = start + 5
    await waitPage(start)
    await jump.focus()
    assert.equal(await getFocus(), "next")
    await page.keyboard.press("Enter")
    await page.waitForFunction(() => window.pagerAudit.requests.length === 1)
    await frames()
    assert.deepEqual(await page.evaluate(() => window.pagerAudit.requests), [
      wanted,
    ])
    assert.equal(await page.evaluate(() => window.pagerAudit.trusted), true)
    if (!["immediate", "uncontrolled"].includes(mode)) {
      assert.equal((await current.textContent())?.trim(), String(start))
      assert.equal(await getFocus(), "next")
    }
    if (mode === "outside") await outside.focus()
    if (mode === "body-blur")
      await jump.evaluate((el) => (el as HTMLElement).blur())
    if (mode === "superseded") {
      await page.evaluate(() => window.pagerAudit.update(15))
      await waitPage(15)
      assert.equal(await getFocus(), "next")
    }
    if (mode === "unmount")
      await page.evaluate(() => window.pagerAudit.host.remove())
    if (!["immediate", "uncontrolled", "veto"].includes(mode))
      await page.evaluate(() => {
        window.pagerAudit.accept?.()
      })
    if (!["veto", "unmount"].includes(mode)) await waitPage(wanted)
    await frames()
    const focus = await getFocus()
    let expected =
      mode === "outside"
        ? "outside"
        : ["veto", "retained"].includes(mode)
          ? "next"
          : ["body-blur", "superseded", "unmount"].includes(mode)
            ? "body"
            : String(wanted)
    if (process.env.PAGER_BASELINE === "1" && mode === "delayed")
      expected = "body"
    assert.equal(
      await page.locator("html").getAttribute("data-rd-preset"),
      preset,
    )
    assert.equal(focus, expected, [framework, preset, mode].join("/"))
    assert.equal(
      await jump.count(),
      ["veto", "retained"].includes(mode) ? 1 : 0,
    )
    assert.deepEqual(errors, [])
    return {
      framework,
      preset,
      mode,
      focus,
      wanted,
      browser: browser.version(),
    }
  } finally {
    await page.close()
  }
}
try {
  for (const framework of frameworks)
    for (const preset of presets)
      for (const mode of modes)
        console.log(JSON.stringify(await check(framework, preset, mode)))
} finally {
  await browser.close()
}
