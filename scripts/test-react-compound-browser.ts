/** Verify private React composition and the public closed Select from the actual archive. */
import assert from "node:assert/strict"
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises"
import { execFileSync } from "node:child_process"
import { join, extname } from "node:path"
import { fileURLToPath } from "node:url"
import { createServer } from "node:http"
import { build } from "vite"
import react from "@vitejs/plugin-react"
import Destyler from "../packages/system/dist/vite.js"
import { presetShadcn } from "../packages/presets/shadcn/dist/index.js"
import { chromium } from "playwright"

const root = fileURLToPath(new URL("../", import.meta.url))
const temp = await mkdtemp(join(root, "node_modules/.compound-react-"))
const target = join(temp, "node_modules/@destyler-ui/react")
const evidence =
  process.env.REACT_ARCHIVE_RESULTS ||
  join(root, "artifacts/ui-packages/results.json")
const pack = JSON.parse(await readFile(evidence, "utf8"))
const archive = (
  Array.isArray(pack) ? pack.find((item) => item.framework === "react") : pack
).archive
assert.ok(archive)
let browser
let server
try {
  await mkdir(target, { recursive: true })
  execFileSync("tar", ["-xzf", archive, "--strip-components=1", "-C", target])
  await cp(join(root, "examples/compound/react"), temp, { recursive: true })
  for (const file of ["App.tsx", "type-cases.tsx"]) {
    const path = join(temp, file)
    await writeFile(
      path,
      (await readFile(path, "utf8")).replaceAll(
        "../../../packages/",
        "../../packages/",
      ),
    )
  }
  // Typecheck the actual archived declarations, with a standalone consumer config.
  execFileSync(
    process.execPath,
    [
      join(root, "node_modules/typescript/bin/tsc"),
      "--noEmit",
      "--strict",
      "--skipLibCheck",
      "--target",
      "ES2022",
      "--module",
      "ESNext",
      "--moduleResolution",
      "Bundler",
      "--jsx",
      "react-jsx",
      join(temp, "App.tsx"),
      join(temp, "type-cases.tsx"),
    ],
    { stdio: "inherit" },
  )
  await build({
    root: temp,
    configFile: false,
    plugins: [react(), Destyler({ presets: [presetShadcn()] })],
    build: { outDir: "dist" },
  })
  server = createServer(async (req, res) => {
    const path =
      (req.url === "/" ? "index.html" : req.url?.slice(1)) || "index.html"
    if (!/^(index\.html|assets\/[\w.-]+)$/.test(path))
      return res.writeHead(404).end()
    const mime = {
      ".html": "text/html",
      ".js": "text/javascript",
      ".css": "text/css",
    }[extname(path)]
    try {
      res
        .writeHead(200, { "Content-Type": mime })
        .end(await readFile(join(temp, "dist", path)))
    } catch {
      res.writeHead(404).end()
    }
  })
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
  })
  const page = await browser.newPage({ viewport: { width: 360, height: 800 } })
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  await page.goto(`http://127.0.0.1:${server.address().port}/`)
  const scope = page.locator('[data-owner="compound"]')
  const trigger = scope.locator('[data-part="trigger"]')
  await trigger.waitFor()
  const computed = (locator, key) =>
    locator.evaluate((node, key) => getComputedStyle(node)[key], key)
  assert.equal(await computed(trigger, "minHeight"), "32px")
  assert.equal(await scope.getAttribute("data-rd-variant"), "filled")
  assert.equal(
    await scope.locator('[data-part="root"]').getAttribute("variant"),
    null,
  )
  assert.match(await trigger.getAttribute("class"), /root-override/)
  assert.match(await trigger.getAttribute("class"), /local-override/)
  await page.getByRole("button", { name: "Focus trigger" }).click()
  assert.equal(
    await trigger.evaluate((node) => node === document.activeElement),
    true,
  )
  await page.getByRole("button", { name: "Resize" }).click()
  await page.waitForFunction(
    () =>
      getComputedStyle(
        document.querySelector('[data-owner="compound"] [data-part="trigger"]'),
      ).minHeight === "40px",
  )
  assert.match(await trigger.innerText(), /Studio/)
  await trigger.click()
  await scope.getByRole("option", { name: "Personal" }).click()
  await page.waitForFunction(
    () =>
      new FormData(document.querySelector("#compound-form")).get(
        "workspace",
      ) === "personal",
  )
  const checkbox = page.locator(
    '#compound-form [data-rd-recipe="checkbox"] [data-part="control"]',
  )
  await checkbox.click()
  await page.waitForFunction(
    () =>
      document.querySelector('#compound-form input[type="checkbox"]').checked,
  )
  assert.equal(await computed(checkbox, "width"), "20px")
  const provider = page
    .getByText("External selection", { exact: true })
    .locator("xpath=../..")
  await provider.locator('[data-part="trigger"]').click()
  await provider.getByRole("option", { name: "Personal" }).click()
  await page.getByRole("button", { name: "Preferences" }).click()
  const dialog = page.getByRole("dialog", { name: "Preferences" })
  await dialog.waitFor()
  const nested = dialog.locator(
    '[data-rd-recipe="checkbox"] [data-part="control"]',
  )
  assert.equal(await computed(nested, "width"), "14px")
  await dialog.locator(":focus").waitFor()
  await page.keyboard.press("Escape")
  await dialog.waitFor({ state: "hidden" })
  const extra = page.locator("#extra-compounds")
  const switchControl = extra.locator(
    '[data-scope="switch"][data-part="control"]',
  )
  assert.equal(await computed(switchControl, "width"), "44px")
  await switchControl.click()
  await page.waitForFunction(
    () =>
      document
        .querySelector(
          '#extra-compounds [data-scope="switch"][data-part="control"]',
        )
        .getAttribute("data-state") === "checked",
  )
  const radio = extra.getByRole("radiogroup", { name: "Mode" })
  assert.equal(await radio.getAttribute("data-rd-orientation"), "horizontal")
  assert.equal(
    await computed(radio.locator(".rd-radio-group-items"), "flexDirection"),
    "row",
  )
  await radio.getByText("Personal", { exact: true }).click()
  assert.ok(await radio.getByRole("radio", { name: "Personal" }).isChecked())
  const slider = extra.getByRole("slider", { name: "Volume" })
  assert.equal(await slider.getAttribute("aria-orientation"), "vertical")
  assert.equal(
    await slider
      .locator('xpath=ancestor::*[@data-rd-recipe="slider"]')
      .getAttribute("data-rd-orientation"),
    "vertical",
  )
  await slider.focus()
  await slider.press("ArrowUp")
  await page.waitForFunction(
    () =>
      document
        .querySelector('#extra-compounds [role="slider"]')
        .getAttribute("aria-valuenow") === "40",
  )
  const number = extra.getByRole("spinbutton", { name: "Quantity" })
  assert.equal(await computed(number, "minHeight"), "40px")
  await extra
    .locator('[data-scope="number-input"][data-part="increment-trigger"]')
    .click()
  await page.waitForFunction(
    () =>
      document.querySelector('#extra-compounds [role="spinbutton"]').value ===
      "3",
  )
  await extra
    .locator('[data-scope="number-input"][data-part="input"]:focus')
    .waitFor()
  const combo = extra.locator('[data-rd-recipe="combobox"]')
  const comboInput = combo.locator('[data-part="input"]')
  assert.equal(await computed(comboInput, "minHeight"), "32px")
  await comboInput.click()
  await comboInput.fill("Stud")
  await combo.getByRole("option", { name: "Studio" }).click()
  await page.waitForFunction(
    () =>
      document.querySelector(
        '#extra-compounds [data-scope="combobox"][data-part="input"]',
      ).value === "Studio",
  )
  const readyTrigger = page.locator(".ready-local")
  assert.equal(await computed(readyTrigger, "minHeight"), "40px")
  assert.match(await readyTrigger.getAttribute("class"), /provider-override/)
  const publicTrigger = page.locator(".workspace-trigger")
  assert.equal(await computed(publicTrigger, "minHeight"), "32px")
  assert.match(await publicTrigger.innerText(), /Studio/)
  await publicTrigger.click()
  await page
    .locator("#public-form")
    .getByRole("option", { name: "Personal" })
    .click()
  await page.waitForFunction(
    () =>
      new FormData(document.querySelector("#public-form")).get("workspace") ===
      "personal",
  )
  assert.deepEqual(errors, [])
  console.log(
    "React internal compound + packed public API: finite variants, slots, native refs, controlled form, external RootProvider, nested recipes and dialog keyboard passed",
  )
} finally {
  await browser?.close()
  server?.close()
  await rm(temp, { recursive: true, force: true })
}
