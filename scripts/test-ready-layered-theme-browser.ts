import assert from "node:assert/strict"
import { mkdtemp, readFile, rm } from "node:fs/promises"
import { createServer } from "node:http"
import { join, extname } from "node:path"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright"
import { buildThemeContract } from "./build-ready-theme-contract.ts"

const root = fileURLToPath(new URL("../", import.meta.url))
const dir = await mkdtemp(join(root, "node_modules/.layered-theme-"))
const media = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
}
const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname.slice(1)
    if (!/^(react|vue|solid|svelte)\/(index\.html|assets\/[\w.-]+)$/.test(path))
      return res.writeHead(404).end()
    res
      .writeHead(200, { "content-type": media[extname(path)] })
      .end(await readFile(join(dir, path)))
  } catch {
    res.writeHead(404).end()
  }
})
let browser
try {
  await buildThemeContract(dir, { layered: true })
  await new Promise((resolve, reject) =>
    server.listen(0, "127.0.0.1", resolve).once("error", reject),
  )
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
    args: ["--no-sandbox"],
  })
  for (const fw of ["react", "vue", "solid", "svelte"]) {
    const page = await browser.newPage({
      viewport: { width: 960, height: 720 },
    })
    try {
      await page.goto(
        "http://127.0.0.1:" + server.address().port + "/" + fw + "/index.html",
      )
      const trigger = page
        .locator("#shadcn .consumer-slot-select-trigger")
        .first()
      await trigger.waitFor({ state: "attached" })
      assert.deepEqual(
        await trigger.evaluate((e) => [
          getComputedStyle(e).borderRadius,
          getComputedStyle(e).backgroundColor,
        ]),
        ["2px", "rgb(240, 228, 255)"],
      )
      assert.notEqual(
        await page
          .locator(
            '#nested-midnight [data-scope="select"][data-part="trigger"]',
          )
          .first()
          .evaluate((e) => getComputedStyle(e).backgroundColor),
        "rgb(240, 228, 255)",
      )
      assert.equal(
        await page
          .locator("#host-button")
          .evaluate((e) => getComputedStyle(e).borderRadius),
        "0px",
      )
      console.log(
        "PASS " +
          fw +
          ": consumer utility layer overrides slot style, nested theme and host unaffected",
      )
    } finally {
      await page.close()
    }
  }
} finally {
  await browser?.close()
  await new Promise((resolve) => server.close(resolve))
  await rm(dir, { recursive: true, force: true })
}
