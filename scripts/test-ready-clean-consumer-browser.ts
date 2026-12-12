import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { createServer } from "node:http"
import { join, extname, resolve } from "node:path"
import { chromium } from "playwright"
import {
  checkSolidPackedInteraction,
  solidPackedCases,
} from "./test-solid-packed-interactions.ts"

const directory = process.argv[2]
if (!directory)
  throw Error(
    "Usage: node scripts/test-ready-clean-consumer-browser.ts <consumer evidence directory> [react|vue|solid|svelte]",
  )
const frameworks = process.argv[3]
  ? [process.argv[3]]
  : ["react", "vue", "solid", "svelte"]
assert.ok(
  frameworks.every((framework) =>
    ["react", "vue", "solid", "svelte"].includes(framework),
  ),
)
const root = resolve(directory)
const results = JSON.parse(await readFile(join(root, "results.json"), "utf8"))
assert.equal(results.length, frameworks.length)
assert.ok(
  results.every((result) => result.build === "pass" && result.types === "pass"),
)
const media = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
}
let current
const server = createServer(async (req, res) => {
  try {
    const path =
      new URL(req.url, "http://localhost").pathname.slice(1) || "index.html"
    if (!/^(index\.html|assets\/[\w.-]+)$/.test(path))
      return res.writeHead(404).end()
    res
      .writeHead(200, { "content-type": media[extname(path)] })
      .end(await readFile(join(root, current, "dist", path)))
  } catch {
    res.writeHead(404).end()
  }
})
let browser
try {
  await new Promise((resolve, reject) =>
    server.listen(0, "127.0.0.1", resolve).once("error", reject),
  )
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--no-sandbox"],
  })
  for (const framework of frameworks) {
    current = framework
    const page = await browser.newPage({
      viewport: { width: 360, height: 740 },
    })
    page.setDefaultTimeout(10000)
    const errors = []
    page.on("pageerror", (error) => errors.push(error.message))
    try {
      await page.goto("http://127.0.0.1:" + server.address().port + "/")
      const trigger = page.locator(".workspace-trigger")
      await trigger.waitFor()
      const selectedPreset = results.find(
        (result) => result.framework === framework,
      )?.preset
      if (selectedPreset === "element-plus") {
        assert.equal(
          await page
            .locator("html")
            .evaluate((node) =>
              getComputedStyle(node)
                .getPropertyValue("--rd-system-colors--primary")
                .trim(),
            ),
          "#409eff",
        )
      }

      assert.match(await trigger.textContent(), /Studio/)
      assert.equal(
        await trigger.evaluate((e) => getComputedStyle(e).borderRadius),
        "4px",
      )
      if (framework === "react")
        await page.screenshot({
          path: join(root, "react-quickstart.png"),
          fullPage: true,
        })
      await trigger.click()
      if (framework === "react") {
        await page.getByRole("option", { name: "Starter" }).waitFor()
        await page.screenshot({
          path: join(root, "react-select-open.png"),
          fullPage: true,
        })
      }
      await page.getByRole("option", { name: "Starter" }).click()
      await page.waitForFunction(() =>
        document
          .querySelector(".workspace-trigger")
          ?.textContent?.includes("Starter"),
      )
      await page.getByRole("button", { name: "About this plan" }).click()
      const dialog = page.getByRole("dialog", { name: "Your workspace" })
      await dialog.waitFor()
      await dialog.locator(":focus").waitFor()
      await page.waitForTimeout(100)
      await page.keyboard.press("Escape")
      await page
        .getByRole("dialog", { name: "Your workspace" })
        .waitFor({ state: "hidden" })
      if (framework === "solid") {
        const packed = page.locator("[data-packed-solid]")
        if (await packed.count()) {
          // Fresh page state between policies; the real packaged Clipboard and
          // FloatingPanel use browser APIs and viewport geometry.
          for (const test of solidPackedCases) {
            await page.setViewportSize({ width: 900, height: 840 })
            await page.reload()
            await checkSolidPackedInteraction(page, test)
            console.log(
              "PASS solid packed " + test + " (" + selectedPreset + ")",
            )
          }
        } else if (
          selectedPreset === "shadcn" ||
          selectedPreset === "element-plus"
        ) {
          throw Error(
            "Solid named UI consumer is missing its packed interaction fixture",
          )
        }
      }
      assert.deepEqual(errors, [])
      console.log(
        "PASS " +
          framework +
          ": standalone consumer display, slot class computed style, option selection and dialog at 360px",
      )
    } finally {
      await page.close()
    }
  }
} finally {
  await browser?.close()
  await new Promise((resolve) => server.close(resolve))
}
