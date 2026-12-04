import assert from "node:assert/strict"
import { createServer } from "node:http"
import { readFile, realpath, mkdir } from "node:fs/promises"
import { extname, resolve, sep, join } from "node:path"
import { chromium } from "playwright"

const root = await realpath(resolve("artifacts/storybook"))
const mime: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
}
const server = createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url ?? "/", "http://localhost").pathname
    const path = await realpath(
      resolve(root, "." + (pathname === "/" ? "/index.html" : pathname)),
    )
    assert.ok(path.startsWith(root + sep))
    res.setHeader(
      "Content-Type",
      mime[extname(path)] ?? "application/octet-stream",
    )
    res.end(await readFile(path))
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve))
const address = server.address()
assert.ok(address && typeof address === "object")
const origin = "http://127.0.0.1:" + address.port
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
try {
  const index = await (await fetch(origin + "/index.json")).json()
  await mkdir("artifacts/atomic-storybook-screenshots", { recursive: true })
  for (const [engine, title, color, radius] of [
    ["unocss", "UnoCSS", "rgb(67, 56, 202)", "12px"],
    ["tailwind", "Tailwind CSS", "rgb(4, 120, 87)", "9999px"],
  ]) {
    const id =
      "css-engines-atomic-components--" +
      (engine === "unocss" ? "uno-css" : engine)
    assert.equal(index.entries[id].type, "story")
    const page = await browser.newPage({
      viewport: { width: 700, height: 550 },
    })
    await page.goto(origin + "/iframe.html?id=" + id + "&viewMode=story")
    const frame = page.frameLocator(
      'iframe[title="' + title + ' atomic component demo"]',
    )
    const trigger = frame.getByRole("combobox", {
      name: "Workspace",
      exact: true,
    })
    const compact = frame.getByRole("combobox", {
      name: "Compact workspace",
      exact: true,
    })
    await trigger.waitFor()
    assert.equal(
      await trigger.evaluate((e) => getComputedStyle(e).backgroundColor),
      color,
    )
    const actualRadius = await trigger.evaluate(
      (e) => getComputedStyle(e).borderRadius,
    )
    if (engine === "tailwind") assert.ok(parseFloat(actualRadius) > 1000)
    else assert.equal(actualRadius, radius)
    assert.equal(
      await trigger.evaluate((e) => getComputedStyle(e).height),
      "48px",
    )
    assert.equal(
      await compact.evaluate((e) => getComputedStyle(e).height),
      "36px",
    )
    assert.equal(
      await trigger.evaluate((e) => getComputedStyle(e).letterSpacing),
      "0.4px",
    )
    assert.equal(
      await frame.locator("html").getAttribute("data-rd-theme"),
      null,
    )
    assert.equal(
      await trigger.evaluate((e) =>
        getComputedStyle(e)
          .getPropertyValue("--rd-system-colors--primary")
          .trim(),
      ),
      "",
    )
    await trigger.click()
    await frame.getByRole("option", { name: "Design team" }).waitFor()
    const content = frame.locator(
      '[data-scope="select"][data-part="content"]:visible',
    )
    const triggerWidth = await trigger.evaluate(
      (e) => e.getBoundingClientRect().width,
    )
    assert.equal(
      await content.evaluate(
        (e, width) =>
          new Promise<number>((resolve) => {
            // The floating positioner measures its reference asynchronously after opening.
            const deadline = performance.now() + 2000
            const measure = () => {
              const actual = e.getBoundingClientRect().width
              if (actual === width || performance.now() >= deadline)
                resolve(actual)
              else requestAnimationFrame(measure)
            }
            measure()
          }),
        triggerWidth,
      ),
      triggerWidth,
    )
    assert.equal(
      await content.evaluate((e) => getComputedStyle(e).borderTopStyle),
      "solid",
    )

    await page.screenshot({
      path: join("artifacts/atomic-storybook-screenshots", engine + ".png"),
    })
    await frame.getByRole("option", { name: "Design team" }).click()
    await frame.getByText("Selected: design", { exact: true }).waitFor()
    await frame
      .getByRole("option", { name: "Design team" })
      .waitFor({ state: "hidden" })
    await page.close()
    console.log(
      title +
        ": independent Storybook iframe, no Shadcn variables, native styles and interaction passed",
    )
  }
} finally {
  await browser.close()
  server.close()
}
