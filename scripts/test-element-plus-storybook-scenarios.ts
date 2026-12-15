/** Every named Storybook example must render the actual Element Plus preset in a narrow canvas. */
import assert from "node:assert/strict"
import { createServer } from "node:http"
import { mkdir, readFile, realpath, writeFile } from "node:fs/promises"
import { extname, resolve, sep } from "node:path"
import { chromium } from "playwright"
import { catalog } from "../playground/catalog.ts"
import { scenariosFor, storyId } from "../playground/scenarios.ts"

const built = await realpath(process.env.STORYBOOK_DIR ?? "artifacts/storybook")
const output = resolve("artifacts/element-plus-storybook-scenarios")
await mkdir(output, { recursive: true })
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
}
const server = createServer(async (request, response) => {
  try {
    const path = await realpath(
      resolve(built, "." + new URL(request.url, "http://localhost").pathname),
    )
    if (!path.startsWith(built + sep)) return response.writeHead(404).end()
    response.setHeader(
      "Content-Type",
      mime[extname(path)] ?? "application/octet-stream",
    )
    response.end(await readFile(path))
  } catch {
    response.writeHead(404).end()
  }
})
await new Promise<void>((done, reject) =>
  server.once("error", reject).listen(0, "127.0.0.1", done),
)
const origin = "http://127.0.0.1:" + (server.address() as { port: number }).port
const { entries } = JSON.parse(
  await readFile(resolve(built, "index.json"), "utf8"),
)
const frameworks = ["react", "vue", "svelte", "solid"]
const requested = process.argv
  .filter((a) => a.startsWith("--framework="))
  .map((a) => a.split("=")[1])
const selected = requested.length
  ? frameworks.filter((f) => requested.includes(f))
  : frameworks
assert.ok(selected.length, "Unknown framework filter")
const expected = selected.flatMap((framework) =>
  Object.keys(catalog).flatMap((family) =>
    scenariosFor(family).map((scenario) => ({
      id: storyId(family, framework, scenario.name),
      family,
      framework,
    })),
  ),
)
for (const { id } of expected) assert.equal(entries[id]?.type, "story", id)
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const results = []
const failures = []
try {
  // Sequential pages limit peak memory on the local Mac/cloud and CI runners.
  for (const framework of selected) {
    const page = await browser.newPage({
      viewport: { width: 360, height: 800 },
      reducedMotion: "reduce",
    })
    let errors: string[] = []
    page.on("pageerror", (error) => errors.push(error.message))
    for (const { id, family } of expected.filter(
      (entry) => entry.framework === framework,
    )) {
      errors = []
      try {
        const response = await page.goto(
          origin +
            "/iframe.html?id=" +
            id +
            "&viewMode=story&globals=readyPreset:element-plus;readyTheme:dark",
          { waitUntil: "domcontentloaded", timeout: 15000 },
        )
        assert.ok(response?.ok(), id)
        const host = page.locator(
          '[data-ready-story="' +
            family +
            '"][data-framework="' +
            framework +
            '"][data-status="ready"]',
        )
        await host
          .locator(":scope > div > *:visible")
          .first()
          .waitFor({ timeout: 8000 })
        const metrics = await page.evaluate(() => ({
          preset: document.documentElement.dataset.rdPreset,
          theme: document.documentElement.dataset.rdTheme,
          scrollWidth: document.documentElement.scrollWidth,
          viewport: innerWidth,
        }))
        const result = { id, ...metrics, errors: [...errors] }
        results.push(result)
        if (
          metrics.preset !== "element-plus" ||
          metrics.theme !== "dark" ||
          metrics.scrollWidth > metrics.viewport + 1 ||
          errors.length
        ) {
          failures.push(result)
          console.error(JSON.stringify(result))
          await page.screenshot({ path: resolve(output, id + ".png") })
        }
      } catch (error) {
        failures.push({ id, error: String(error) })
        console.error(id, String(error))
      }
    }
    await page.close()
    console.log(
      framework +
        ": " +
        results.filter((r) => r.id.startsWith(framework + "-")).length +
        " stories rendered",
    )
  }
} finally {
  await browser.close()
  server.close()
  await writeFile(
    resolve(output, "results.json"),
    JSON.stringify({ expected: expected.length, results, failures }, null, 2),
  )
}
assert.equal(results.length, expected.length)
assert.deepEqual(failures, [])
console.log(
  "Element Plus: " +
    results.length +
    " named native Storybook scenarios rendered in dark mode at 360px without document overflow.",
)
