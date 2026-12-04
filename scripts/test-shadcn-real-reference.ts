/** Optional actual upstream React/Radix comparison, separate from offline CI.
 * Run with a checkout of the official pinned New York v4 registry UI directory.
 * The dedicated fixture has an independent npm lock and does not change root dependencies.
 */
import { compile } from "@tailwindcss/node"
import { build } from "vite"
import react from "@vitejs/plugin-react"
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  createReadStream,
  existsSync,
  copyFileSync,
  realpathSync,
} from "node:fs"
import { createHash } from "node:crypto"
import { resolve, extname, join } from "node:path"
import { createServer } from "node:http"
import { execFileSync } from "node:child_process"
import type { AddressInfo } from "node:net"
import type { Locator } from "playwright"
import assert from "node:assert/strict"
import { chromium } from "playwright"
import { createSystem } from "../packages/system/dist/index.js"
import { presetShadcn } from "../packages/presets/shadcn/dist/index.js"
const nova = process.argv.includes("--nova")
const extended = nova && process.argv.includes("--extended")
const snapshot = JSON.parse(
  readFileSync(
    nova
      ? "packages/presets/shadcn/UPSTREAM-NOVA.json"
      : "packages/presets/shadcn/UPSTREAM.json",
    "utf8",
  ),
)
const files = [
  "select",
  "checkbox",
  "switch",
  "dialog",
  "button",
  ...(nova ? ["label"] : []),
  ...(extended
    ? [
        "input",
        "radio-group",
        "progress",
        "slider",
        "tabs",
        "accordion",
        "avatar",
      ]
    : []),
]
const upstreamRoot = resolve(
  nova
    ? "artifacts/shadcn-nova-upstream-preview"
    : "artifacts/shadcn-upstream-preview",
)
const readyRoot = resolve(
  nova
    ? "artifacts/shadcn-nova-ready-preview"
    : "artifacts/shadcn-ready-preview",
)
const original = process.argv[2]
if (!original) throw new Error("Pass the pinned upstream registry ui directory")
const fixture = resolve(
  nova
    ? "test/fixtures/shadcn-nova-reference"
    : "test/fixtures/shadcn-reference",
)
mkdirSync(join(upstreamRoot, "source"), { recursive: true })
mkdirSync(readyRoot, { recursive: true })
for (const file of files) {
  const target = join(upstreamRoot, "source", file + ".tsx")
  if (nova) {
    const json = JSON.parse(
      readFileSync(join(original, file + ".json"), "utf8"),
    )
    const source = json.files.find((entry: { path: string }) =>
      entry.path.endsWith("/" + file + ".tsx"),
    )?.content
    if (typeof source !== "string") throw new Error("Missing source " + file)
    writeFileSync(target, source)
  } else copyFileSync(join(original, file + ".tsx"), target)
}
if (nova)
  copyFileSync(
    join(fixture, "icon-placeholder.tsx.txt"),
    join(upstreamRoot, "source", "icon-placeholder.tsx"),
  )
for (const [root, template] of [
  [upstreamRoot, extended ? "upstream-extended.tsx.txt" : "upstream.tsx.txt"],
  [readyRoot, extended ? "ready-extended.tsx.txt" : "ready.tsx.txt"],
]) {
  copyFileSync(join(fixture, template), join(root, "main.tsx"))
  for (const file of ["index.html", "fixture.css"])
    copyFileSync(join(fixture, file), join(root, file))
}
const lock = join(fixture, "package-lock.json")
const installedLock = join(upstreamRoot, "package-lock.json")
const needsInstall =
  !existsSync(installedLock) ||
  !readFileSync(lock).equals(readFileSync(installedLock)) ||
  !existsSync(
    join(
      upstreamRoot,
      nova
        ? "node_modules/@base-ui/react/package.json"
        : "node_modules/radix-ui/package.json",
    ),
  )
for (const file of ["package.json", "package-lock.json"])
  copyFileSync(join(fixture, file), join(upstreamRoot, file))
if (needsInstall)
  execFileSync("npm", ["ci", "--ignore-scripts", "--no-audit", "--no-fund"], {
    cwd: upstreamRoot,
    stdio: "inherit",
  })
for (const file of files)
  assert.equal(
    createHash("sha256")
      .update(readFileSync(join(upstreamRoot, "source", file + ".tsx")))
      .digest("hex"),
    snapshot.sources[file].sha256,
  )
const variables = (o: Record<string, string>) =>
  Object.entries(o)
    .map(([k, v]) => "--" + k + ":" + v + ";")
    .join("")
const keys = [
  "background",
  "foreground",
  "input",
  "border",
  "popover",
  "popover-foreground",
  "muted",
  "muted-foreground",
  "primary",
  "primary-foreground",
  "accent",
  "accent-foreground",
  "ring",
  "destructive",
  "secondary",
  "secondary-foreground",
]
const css = await compile(
  '@import "tailwindcss"; @import "tw-animate-css"; @custom-variant dark (&:is(.dark *)); @theme inline { ' +
    Object.entries(snapshot.globals.radii)
      .map(([k, v]) => k + ":" + v + ";")
      .join("") +
    keys.map((k) => "--color-" + k + ":var(--" + k + ");").join("") +
    " } " +
    (nova ? readFileSync(join(fixture, "upstream-tailwind.css"), "utf8") : "") +
    " @layer base { * { @apply border-border outline-ring/50; } } :root{" +
    variables(nova ? snapshot.siteTheme.light : snapshot.zinc.modes.light) +
    "} .dark{" +
    variables(nova ? snapshot.siteTheme.dark : snapshot.zinc.modes.dark) +
    "}",
  { base: upstreamRoot, onDependency: () => {} },
)
writeFileSync(
  join(upstreamRoot, "theme.css"),
  css.build(
    files.flatMap((f) =>
      snapshot.sources[f].classes.flatMap((s: string) => s.split(/\s+/)),
    ),
  ),
)
writeFileSync(
  join(readyRoot, "theme.css"),
  createSystem({
    presets: [presetShadcn(nova ? { style: "nova" } : {})],
  }).generateCSS(),
)
await build({
  root: upstreamRoot,
  configFile: false,
  base: "./",
  plugins: [react()],
  resolve: {
    alias: {
      [nova
        ? "@/registry/base-nova/ui/button"
        : "@/registry/new-york-v4/ui/button"]: join(
        upstreamRoot,
        "source/button.tsx",
      ),
      ...(nova
        ? {
            "@/app/(create)/components/icon-placeholder": join(
              upstreamRoot,
              "source/icon-placeholder.tsx",
            ),
          }
        : {}),
    },
  },
  build: { outDir: join(upstreamRoot, "dist"), emptyOutDir: true },
  logLevel: "warn",
})
await build({
  root: readyRoot,
  configFile: false,
  base: "./",
  plugins: [react()],
  build: { outDir: join(readyRoot, "dist"), emptyOutDir: true },
  logLevel: "warn",
})
const server = createServer((req, res) => {
  const [mode, ...parts] = new URL(req.url ?? "/", "http://localhost").pathname
    .split("/")
    .filter(Boolean)
  const root = mode === "upstream" ? upstreamRoot : readyRoot
  const base = realpathSync(join(root, "dist"))
  const file = resolve(base, parts.join("/") || "index.html")
  if (!file.startsWith(base + "/") || !existsSync(file)) {
    res.writeHead(404).end()
    return
  }
  res.setHeader(
    "Content-Type",
    (
      {
        ".html": "text/html",
        ".js": "text/javascript",
        ".css": "text/css",
      } as Record<string, string>
    )[extname(file)] || "application/octet-stream",
  )
  createReadStream(file).pipe(res)
})
await new Promise<void>((r) => server.listen(0, "127.0.0.1", r))
const origin = "http://127.0.0.1:" + (server.address() as AddressInfo).port
const browser = await chromium.launch({
  headless: true,
  executablePath: process.env.CHROMIUM_PATH,
})
const metrics = async (locator: Locator, props: string[]) =>
  locator.evaluate((node, props) => {
    const css = getComputedStyle(node)
    const ctx = document.createElement("canvas").getContext("2d")!
    return Object.fromEntries(
      props.map((p) => {
        if (p === "boxWidth" || p === "boxHeight") {
          let b = node.getBoundingClientRect()
          return [
            p,
            Math.round((p === "boxWidth" ? b.width : b.height) * 100) / 100,
          ]
        }
        let v = String(css[p as keyof CSSStyleDeclaration])
        if (
          p === "borderRadius" &&
          /^(?:\d+(?:\.\d+)?(?:e\+\d+)?)(?:px|%)$/i.test(v)
        ) {
          const box = node.getBoundingClientRect()
          const side = Math.min(box.width, box.height)
          v = String(
            Math.min(
              side / 2,
              v.endsWith("%") ? (parseFloat(v) * side) / 100 : parseFloat(v),
            ),
          )
        }
        if (p.endsWith("Color") || p === "color") {
          ctx.clearRect(0, 0, 1, 1)
          ctx.fillStyle = v
          ctx.fillRect(0, 0, 1, 1)
          v = Array.from(ctx.getImageData(0, 0, 1, 1).data).join(",")
        }
        return [p, v]
      }),
    )
  }, props)
const output = resolve(
  nova
    ? extended
      ? "artifacts/shadcn-nova-extended-reference"
      : "artifacts/shadcn-nova-actual-reference"
    : "artifacts/shadcn-actual-reference",
)
mkdirSync(output, { recursive: true })
const results: {
  width: number
  mode: string
  upstream: unknown
  ready: unknown
}[] = []
try {
  for (const width of [900, 360])
    for (const mode of ["light", "dark"]) {
      const pages: Record<string, unknown> = {}
      for (const engine of ["upstream", "ready"]) {
        const page = await browser.newPage({ viewport: { width, height: 700 } })
        const errors: string[] = []
        page.on("pageerror", (e) => errors.push(String(e)))
        await page.goto(origin + "/" + engine + "/")
        await page.evaluate(
          ({ mode, engine }) => {
            if (mode === "dark") {
              if (engine === "upstream")
                document.documentElement.classList.add("dark")
              else document.documentElement.dataset.rdTheme = "dark"
            }
          },
          { mode, engine },
        )
        if (extended) {
          const find = (source: string, family: string, part: string) =>
            engine === "upstream"
              ? page.locator('[data-slot="' + source + '"]').first()
              : page
                  .locator(
                    '[data-scope="' + family + '"][data-part="' + part + '"]',
                  )
                  .first()
          await find("input", "field", "input").waitFor()
          await page.evaluate(async () => {
            await document.fonts.ready
          })
          await page.waitForTimeout(300)
          await page.screenshot({
            path: join(
              output,
              engine + "-" + mode + "-" + width + "-closed.png",
            ),
            fullPage: true,
          })
          const styles: Record<string, unknown> = {}
          const field = find("input", "field", "input")
          styles.field = await metrics(field, [
            "boxHeight",
            "borderRadius",
            "paddingLeft",
            "fontSize",
            "backgroundColor",
            "borderTopColor",
          ])
          await field.fill("team@example.com")
          assert.equal(await field.inputValue(), "team@example.com")
          const radio = find("radio-group-item", "radio-group", "item-control")
          styles.radio = await metrics(radio, [
            "boxWidth",
            "boxHeight",
            "backgroundColor",
            "borderTopColor",
          ])
          const weekly = page.getByRole("radio", { name: "Weekly" })
          if (engine === "upstream") await weekly.click()
          else
            await page
              .locator('[data-scope="radio-group"][data-part="item-control"]')
              .nth(1)
              .click()
          assert.ok(await weekly.isChecked())
          styles.progress = await metrics(
            find("progress-track", "progress", "track"),
            ["boxHeight", "backgroundColor", "overflowX", "overflowY"],
          )
          styles.slider = await metrics(
            find("slider-thumb", "slider", "thumb"),
            ["boxWidth", "boxHeight", "backgroundColor", "borderTopColor"],
          )
          styles.sliderTrack = await metrics(
            find("slider-track", "slider", "track"),
            ["boxHeight", "backgroundColor"],
          )
          await page.getByRole("slider").press("ArrowRight")
          assert.equal(
            await page.getByRole("slider").getAttribute("aria-valuenow"),
            "40",
          )
          const tabs = find("tabs-trigger", "tabs", "trigger")
          styles.tabs = await metrics(tabs, [
            "boxHeight",
            "paddingTop",
            "paddingLeft",
            "borderRadius",
            "backgroundColor",
            "color",
          ])
          await page.getByRole("tab", { name: "Details" }).click()
          await page.getByText("More details", { exact: true }).waitFor()
          styles.accordion = await metrics(
            find("accordion-trigger", "collapse", "item-trigger"),
            [
              "boxHeight",
              "paddingTop",
              "paddingBottom",
              "fontSize",
              "borderRadius",
            ],
          )
          await page.getByRole("button", { name: "Setup" }).click()
          await page.getByText("Install the package", { exact: true }).waitFor()
          const avatar =
            engine === "upstream"
              ? page.locator('[data-slot="avatar"]')
              : page.locator('[data-rd-recipe="avatar"]')
          styles.avatar = await metrics(avatar, [
            "boxWidth",
            "boxHeight",
            "borderRadius",
          ])
          assert.deepEqual(errors, [])
          pages[engine] = styles
          await page.screenshot({
            path: join(
              output,
              engine + "-" + mode + "-" + width + "-interacted.png",
            ),
            fullPage: true,
          })
          await page.close()
          continue
        }
        const trigger = page.getByRole("combobox", { name: "Workspace" })
        await trigger.waitFor()
        if (nova) {
          await page.evaluate(async () => {
            await document.fonts.ready
          })
          await page.waitForTimeout(300)
        }
        await page.screenshot({
          path: join(output, engine + "-" + mode + "-" + width + "-closed.png"),
        })
        const metricsBefore = await metrics(trigger, [
          "boxHeight",
          "borderRadius",
          "fontSize",
          "lineHeight",
          "paddingLeft",
          "backgroundColor",
          "borderTopColor",
        ])
        await trigger.click()
        const menu =
          nova && engine === "upstream"
            ? page.locator('[data-slot="select-content"]')
            : page.getByRole("listbox")
        await menu.waitFor()
        await page.waitForTimeout(250)
        const menuStyle = await metrics(menu, [
          "minWidth",
          "borderRadius",
          "backgroundColor",
          nova ? "borderTopWidth" : "borderTopColor",
          "overflowY",
        ])
        await page.screenshot({
          path: join(
            output,
            engine + "-" + mode + "-" + width + "-select-open.png",
          ),
        })
        await page.getByRole("option", { name: "Personal" }).click()
        await menu.waitFor({ state: "hidden" })
        assert.match(await trigger.innerText(), /Personal/)
        await (
          engine === "upstream"
            ? page.getByRole("checkbox", { name: "Enabled" })
            : page.locator('[data-scope="checkbox"][data-part="control"]')
        ).click()
        const checkbox =
          engine === "upstream"
            ? page.locator('[data-slot="checkbox"]')
            : page.locator('[data-scope="checkbox"][data-part="control"]')
        if (nova) {
          const nativeCheckbox = page.getByRole("checkbox", { name: "Enabled" })
          // Base UI uses a button, Kit a native input; both expose checked state.
          await page.waitForTimeout(150)
          if (
            (await nativeCheckbox.getAttribute("aria-checked")) !== "true" &&
            !(await nativeCheckbox.isChecked())
          )
            await nativeCheckbox.press("Space")
          assert.ok(await nativeCheckbox.isChecked())
          await page.waitForTimeout(300)
        }
        const checkStyle = await metrics(checkbox, [
          "boxWidth",
          "boxHeight",
          "borderRadius",
          "backgroundColor",
          "borderTopColor",
        ])
        const switchBefore = nova
          ? await metrics(
              engine === "upstream"
                ? page.locator('[data-slot="switch"]')
                : page.locator('[data-scope="switch"][data-part="control"]'),
              ["backgroundColor"],
            )
          : undefined
        await (
          engine === "upstream"
            ? page.getByRole("switch", { name: "Notifications" })
            : page.locator('[data-scope="switch"][data-part="control"]')
        ).click()
        await page.waitForTimeout(200)
        const track =
          engine === "upstream"
            ? page.locator('[data-slot="switch"]')
            : page.locator('[data-scope="switch"][data-part="control"]')
        const thumb =
          engine === "upstream"
            ? page.locator('[data-slot="switch-thumb"]')
            : page.locator('[data-scope="switch"][data-part="thumb"]')
        const switchStyle = await metrics(track, [
          "boxWidth",
          "boxHeight",
          "backgroundColor",
        ])
        const trackBox = await track.boundingBox(),
          thumbBox = await thumb.boundingBox()
        assert.ok(trackBox && thumbBox)
        const thumbStyle = {
          width: thumbBox.width,
          height: thumbBox.height,
          ...(nova ? await metrics(thumb, ["backgroundColor"]) : {}),
          endGap:
            Math.round(
              (trackBox.x + trackBox.width - thumbBox.x - thumbBox.width) * 100,
            ) / 100,
        }
        const dialogTrigger = page.getByRole("button", { name: "Preferences" })
        const buttonStyle = await metrics(dialogTrigger, [
          "boxWidth",
          "boxHeight",
          "paddingLeft",
          "paddingRight",
          "fontSize",
          "fontWeight",
          "lineHeight",
          "borderRadius",
          "backgroundColor",
        ])
        await dialogTrigger.click()
        const dialog = page.getByRole("dialog")
        await dialog.waitFor()
        await page.waitForTimeout(250)
        const dialogStyle = await metrics(dialog, [
          "boxWidth",
          "borderRadius",
          "paddingTop",
          "gap",
          "backgroundColor",
          nova ? "borderTopWidth" : "borderTopColor",
        ])
        await page.screenshot({
          path: join(output, engine + "-" + mode + "-" + width + "-dialog.png"),
        })
        await page.keyboard.press("Escape")
        await dialog.waitFor({ state: "hidden" })
        assert.deepEqual(errors, [])
        pages[engine] = {
          trigger: metricsBefore,
          menu: menuStyle,
          checkbox: checkStyle,
          switch: {
            ...switchStyle,
            ...(nova ? { unchecked: switchBefore } : {}),
          },
          thumb: thumbStyle,
          dialog: dialogStyle,
          button: buttonStyle,
        }
        await page.close()
      }
      results.push({
        width,
        mode,
        upstream: pages.upstream,
        ready: pages.ready,
      })
    }
  writeFileSync(join(output, "results.json"), JSON.stringify(results, null, 2))
  for (const result of results)
    assert.deepEqual(
      result.ready,
      result.upstream,
      `Actual source discrepancy: ${result.width}px ${result.mode}`,
    )
  console.log(
    "Original source / Ready React: " +
      (extended ? 32 : 28) +
      " slot/theme/viewport metric groups and real interactions matched. Screenshots in " +
      output,
  )
} finally {
  await browser.close()
  await new Promise<void>((r, reject) =>
    server.close((error) => (error ? reject(error) : r())),
  )
}
