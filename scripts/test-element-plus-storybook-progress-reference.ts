/** Render the actual native Progress stories beside the pinned ElProgress. */
import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { mkdir, readFile, realpath, writeFile } from "node:fs/promises"
import { existsSync } from "node:fs"
import { extname, resolve, sep } from "node:path"
import { chromium, type Locator, type Page } from "playwright"

const built = await realpath(process.env.STORYBOOK_DIR ?? "artifacts/storybook")
const output = resolve("artifacts/element-plus-storybook-progress")
await mkdir(output, { recursive: true })
const source = JSON.parse(
  await readFile("packages/presets/element-plus/UPSTREAM.json", "utf8"),
)
const upstream = resolve("artifacts/element-plus-progress-reference")
await mkdir(upstream, { recursive: true })
const existingArchive = resolve(
  "artifacts/element-plus-reference",
  "element-plus-" + source.version + ".tgz",
)
const archive = existsSync(existingArchive)
  ? existingArchive
  : resolve(upstream, "element-plus-" + source.version + ".tgz")
if (!existsSync(archive))
  execFileSync(
    "npm",
    [
      "pack",
      "element-plus@" + source.version,
      "--ignore-scripts",
      "--pack-destination",
      upstream,
    ],
    { stdio: "inherit" },
  )
assert.equal(
  "sha512-" +
    createHash("sha512")
      .update(await readFile(archive))
      .digest("base64"),
  source.tarballIntegrity,
)
execFileSync("tar", [
  "-xzf",
  archive,
  "-C",
  upstream,
  "package/dist/index.full.min.js",
  "package/dist/index.css",
  "package/theme-chalk/dark/css-vars.css",
])
const paths: Record<string, string> = {
  "/reference/vue.js": resolve("node_modules/vue/dist/vue.global.prod.js"),
  "/reference/element-plus.js": resolve(
    upstream,
    "package/dist/index.full.min.js",
  ),
  "/reference/element-plus.css": resolve(upstream, "package/dist/index.css"),
  "/reference/dark.css": resolve(
    upstream,
    "package/theme-chalk/dark/css-vars.css",
  ),
}
const referenceHtml = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<link rel="stylesheet" href="/reference/element-plus.css">
<link rel="stylesheet" href="/reference/dark.css"></head><body><div id="app"></div>
<script src="/reference/vue.js"></script><script src="/reference/element-plus.js"></script>
<script>
const params = new URL(location.href).searchParams;
document.documentElement.classList.toggle("dark",params.get("theme")==="dark");
document.body.style.backgroundColor="var(--el-bg-color)";
document.body.style.fontFamily="var(--el-font-family)";
document.body.style.margin="0";
document.getElementById("app").style.width=params.get("width")+"px";
const { h, createApp }=Vue;
createApp({render:()=>h(ElementPlus.ElProgress,{percentage:Number(params.get("percentage")),strokeWidth:Number(params.get("stroke"))})}).use(ElementPlus).mount("#app");
</script></body></html>`
const origin = "http://progress-storybook.test"
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
}
async function installRoutes(page: Page) {
  await page.route(origin + "/**", async (route) => {
    const path = new URL(route.request().url()).pathname
    if (path === "/reference") {
      return route.fulfill({ body: referenceHtml, contentType: mime[".html"] })
    }
    try {
      const file = paths[path] ?? (await realpath(resolve(built, "." + path)))
      if (!paths[path] && !file.startsWith(built + sep))
        throw Error("outside built Storybook")
      await route.fulfill({
        body: await readFile(file),
        contentType: mime[extname(file)] ?? "application/octet-stream",
      })
    } catch {
      await route.abort()
    }
  })
}
const filter = (axis: string, value: string | number) =>
  !process.argv.some((arg) => arg.startsWith("--" + axis + "=")) ||
  process.argv.includes("--" + axis + "=" + value)
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const results: unknown[] = []
const near = (actual: number, expected: number, key: string) =>
  assert.ok(
    Math.abs(actual - expected) <= 0.5,
    key + ": " + actual + " != " + expected,
  )
async function measure(
  root: Locator,
  track: Locator,
  range: Locator,
  value: Locator,
) {
  const rootBox = (await root.boundingBox())!
  const trackBox = (await track.boundingBox())!
  const rangeBox = (await range.boundingBox())!
  const valueBox = (await value.boundingBox())!
  assert.ok(rootBox && trackBox && rangeBox && valueBox)
  const text = await value.evaluate((node) => {
    const style = getComputedStyle(node)
    return {
      text: node.textContent,
      fontSize: style.fontSize,
      color: style.color,
      lineHeight: style.lineHeight,
      minWidth: style.minWidth,
    }
  })
  const bar = await track.evaluate((node) => {
    const style = getComputedStyle(node)
    return {
      backgroundColor: style.backgroundColor,
      borderRadius: style.borderRadius,
    }
  })
  return {
    text,
    bar,
    height: rootBox.height,
    trackWidth: trackBox.width,
    trackHeight: trackBox.height,
    valueWidth: valueBox.width,
    valueHeight: valueBox.height,
    gap: valueBox.x - (trackBox.x + trackBox.width),
    centerDelta:
      valueBox.y + valueBox.height / 2 - trackBox.y - trackBox.height / 2,
    fill: rangeBox.width / trackBox.width,
    width: rootBox.width,
  }
}
try {
  for (const framework of ["react", "vue", "svelte", "solid"]) {
    for (const theme of ["default", "dark"]) {
      for (const width of [360, 900]) {
        if (
          !filter("framework", framework) ||
          !filter("theme", theme) ||
          !filter("width", width)
        )
          continue
        const key = [framework, theme, width].join("-")
        const page = await browser.newPage({
          viewport: { width, height: 640 },
          reducedMotion: "reduce",
        })
        const official = await browser.newPage({
          viewport: { width, height: 640 },
          reducedMotion: "reduce",
        })
        const errors: string[] = []
        for (const p of [page, official]) {
          p.on("pageerror", (error) => errors.push(error.message))
          p.setDefaultTimeout(10000)
          await installRoutes(p)
        }
        const root = page.locator('[data-scope="progress"][data-part="root"]')
        const track = root.locator('[data-part="track"]')
        const range = root.locator('[data-part="range"]')
        const name = root.locator(".rd-progress-label")
        const value = root.locator(".rd-progress-value")
        const open = async (scenario: string, preset = "element-plus") => {
          await page.goto(
            `${origin}/iframe.html?id=${framework}-progress--${scenario}&viewMode=story&globals=readyPreset:${preset};readyTheme:${theme}`,
          )
          await track.waitFor()
          assert.equal(
            await page.locator("html").getAttribute("data-rd-preset"),
            preset,
          )
          assert.equal(
            await page.locator("html").getAttribute("data-rd-theme"),
            theme,
          )
          assert.equal(
            await page
              .getByRole("progressbar", {
                name: "Preparing export",
                exact: true,
              })
              .count(),
            1,
          )
          assert.equal(
            await track.getAttribute("aria-labelledby"),
            await name.getAttribute("id"),
          )
          assert.ok(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          )
        }
        try {
          for (const [scenario, stroke, expected] of [
            ["default", 6, 64],
            ["small", 4, 64],
            ["large", 8, 64],
            ["complete", 6, 100],
          ] as const) {
            await open(scenario)
            assert.equal(
              await track.getAttribute("aria-valuenow"),
              String(expected),
            )
            assert.equal(await value.getAttribute("aria-hidden"), "true")
            assert.equal(await value.textContent(), expected + "%")
            assert.equal(
              await name.evaluate((node) => getComputedStyle(node).clipPath),
              "inset(50%)",
            )
            const actual = await measure(root, track, range, value)
            await official.goto(
              `${origin}/reference?theme=${theme}&width=${actual.width}&stroke=${stroke}&percentage=${expected}`,
            )
            await official.locator(".el-progress").waitFor()
            const reference = await measure(
              official.locator(".el-progress"),
              official.locator(".el-progress-bar__outer"),
              official.locator(".el-progress-bar__inner"),
              official.locator(".el-progress__text"),
            )
            assert.deepEqual(
              actual.text,
              reference.text,
              key + " " + scenario + " value text",
            )
            assert.deepEqual(
              actual.bar,
              reference.bar,
              key + " " + scenario + " track CSS",
            )
            for (const property of [
              "height",
              "trackWidth",
              "trackHeight",
              "valueWidth",
              "valueHeight",
              "gap",
              "centerDelta",
              "width",
            ] as const)
              near(
                actual[property],
                reference[property],
                key + " " + scenario + " " + property,
              )
            near(
              actual.fill * 100,
              expected,
              key + " " + scenario + " fill percentage",
            )
            results.push({ key, scenario, actual, reference })
            if (scenario === "default") {
              await page.screenshot({
                path: resolve(output, key + "-ready.png"),
              })
              await official
                .locator(".el-progress")
                .screenshot({ path: resolve(output, key + "-official.png") })
            }
          }
          await open("custom-range")
          assert.equal(await track.getAttribute("aria-valuemin"), "20")
          assert.equal(await track.getAttribute("aria-valuemax"), "80")
          assert.equal(await track.getAttribute("aria-valuenow"), "35")
          assert.equal(await value.textContent(), "25%")
          const custom = await measure(root, track, range, value)
          near(custom.fill * 100, 25, key + " custom-range")
          await open("indeterminate")
          assert.equal(
            await value.count(),
            0,
            "unknown progress does not invent a numeric value",
          )
          assert.equal(await track.getAttribute("aria-valuenow"), null)
          near(
            (await track.boundingBox())!.width,
            (await root.boundingBox())!.width,
            key + " indeterminate full track",
          )
          await open("default", "shadcn")
          assert.equal(
            await value.evaluate((node) => getComputedStyle(node).display),
            "none",
          )
          assert.equal(
            await name.evaluate((node) => getComputedStyle(node).display),
            "block",
          )
          near(
            (await track.boundingBox())!.width,
            (await root.boundingBox())!.width,
            key + " Shadcn full track unchanged",
          )
          assert.equal((await track.boundingBox())!.height, 4)
          assert.ok(
            (await name.boundingBox())!.y < (await track.boundingBox())!.y,
          )
          assert.deepEqual(errors, [])
        } finally {
          await page.close()
          await official.close()
        }
      }
    }
  }
  assert.ok(results.length > 0, "No Progress cases selected")
  await writeFile(
    resolve(output, "results.json"),
    JSON.stringify(results, null, 2),
  )
  console.log(
    "Actual Storybook Progress vs pinned ElProgress:",
    results.length,
    "paired line geometry/text cases, plus custom range, indeterminate and Shadcn regressions",
  )
} finally {
  await browser.close()
}
