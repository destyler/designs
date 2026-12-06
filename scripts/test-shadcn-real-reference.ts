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
import { runStateAudit } from "./shadcn-state-audit.ts"
import { runComponentAudit } from "./shadcn-component-audit.ts"
import { createSystem } from "../packages/system/dist/index.js"
import { presetShadcn } from "../packages/presets/shadcn/dist/index.js"
const nova = process.argv.includes("--nova")
const audit = nova && process.argv.includes("--audit")
const states = nova && process.argv.includes("--states")
const extended = nova && (process.argv.includes("--extended") || states)
const overlays = nova && process.argv.includes("--overlays")
const layout = nova && process.argv.includes("--layout")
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
  ...(layout
    ? [
        "calendar",
        "carousel",
        "input-otp",
        "scroll-area",
        "resizable",
        "navigation-menu",
        "sonner",
        "collapsible",
        "aspect-ratio",
        "input",
      ]
    : []),
  ...(overlays
    ? [
        "popover",
        "hover-card",
        "tooltip",
        "dropdown-menu",
        "combobox",
        "input-group",
        "input",
        "textarea",
        "toggle",
        "toggle-group",
        "field",
        "separator",
        "breadcrumb",
        "pagination",
      ]
    : []),
  ...(states ? ["field", "separator"] : []),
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
  [
    upstreamRoot,
    states
      ? "upstream-states.tsx.txt"
      : layout
        ? "upstream-layout.tsx.txt"
        : overlays
          ? "upstream-overlays.tsx.txt"
          : extended
            ? "upstream-extended.tsx.txt"
            : "upstream.tsx.txt",
  ],
  [
    readyRoot,
    states
      ? "ready-states.tsx.txt"
      : layout
        ? "ready-layout.tsx.txt"
        : overlays
          ? "ready-overlays.tsx.txt"
          : extended
            ? "ready-extended.tsx.txt"
            : "ready.tsx.txt",
  ],
]) {
  if (audit && root === upstreamRoot) {
    const source = readFileSync(join(fixture, template), "utf8")
      .replace(' alignItemWithTrigger={false} align="start"', "")
      .replaceAll('Content align="start"', "Content")
      .replace('TooltipContent side="bottom"', "TooltipContent")
    writeFileSync(join(root, "main.tsx"), source)
  } else copyFileSync(join(fixture, template), join(root, "main.tsx"))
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
    presets: [presetShadcn({ style: nova ? "nova" : "new-york" })],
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
            ...Object.fromEntries(
              files.map((file) => [
                "@/registry/base-nova/ui/" + file,
                join(upstreamRoot, "source", file + ".tsx"),
              ]),
            ),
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
    ? layout
      ? "artifacts/shadcn-nova-layout-reference"
      : overlays
        ? "artifacts/shadcn-nova-overlay-reference"
        : extended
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
  if (states) await runStateAudit(browser, origin)
  else if (audit)
    await runComponentAudit(
      browser,
      origin,
      layout
        ? "layout"
        : overlays
          ? "overlays"
          : extended
            ? "extended"
            : "actual",
    )
  for (const width of audit || states ? [] : [900, 360])
    for (const mode of ["light", "dark"]) {
      const pages: Record<string, unknown> = {}
      for (const engine of ["upstream", "ready"]) {
        const page = await browser.newPage({
          viewport: { width, height: 700 },
          colorScheme: mode === "dark" ? "dark" : "light",
        })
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
        if (layout) {
          const side = (source: string, family: string, part: string) =>
            engine === "upstream"
              ? page.locator('[data-slot="' + source + '"]').first()
              : page
                  .locator(
                    '[data-scope="' + family + '"][data-part="' + part + '"]',
                  )
                  .first()
          const styles: Record<string, unknown> = {}
          await page.getByText("May 2026", { exact: true }).waitFor()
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
          const day =
            engine === "upstream"
              ? page
                  .locator(".rdp-day_button")
                  .filter({ hasText: /^15$/ })
                  .first()
              : page
                  .locator('[data-part="table-cell-trigger"]')
                  .filter({ hasText: /^15$/ })
                  .first()
          styles.calendar = await metrics(day, [
            "boxWidth",
            "boxHeight",
            "borderRadius",
            "backgroundColor",
            "color",
          ])
          const next =
            engine === "upstream"
              ? page.locator(".rdp-button_next")
              : page.locator(
                  '[data-scope="calendar"][data-part="next-trigger"]',
                )
          styles.calendarNext = await metrics(next, ["boxWidth", "boxHeight"])
          await next.click()
          await page.getByText("June 2026", { exact: true }).waitFor()
          const otp = side("input-otp-slot", "otp-input", "input")
          styles.otp = await metrics(otp, [
            "boxWidth",
            "boxHeight",
            "borderTopColor",
            "fontSize",
          ])
          if (engine === "upstream") {
            const input = page.locator("[data-input-otp]")
            await input.focus()
            await input.press("End")
            await input.pressSequentially("456")
            assert.equal(
              await page.locator("[data-input-otp]").inputValue(),
              "123456",
            )
          } else {
            const inputs = page.locator(
              '[data-scope="otp-input"][data-part="input"]',
            )
            await inputs.nth(3).fill("4")
            await inputs.nth(4).fill("5")
            await inputs.nth(5).fill("6")
          }
          const carouselNext =
            engine === "upstream"
              ? page.locator('[data-slot="carousel-next"]')
              : page.locator(
                  '[data-scope="carousel"][data-part="next-trigger"]',
                )
          styles.carousel = await metrics(carouselNext, [
            "boxWidth",
            "boxHeight",
            "borderRadius",
          ])
          await carouselNext.click()
          if (engine === "ready")
            await page.getByText("Slide 2 of 2", { exact: true }).waitFor()
          else await page.waitForTimeout(350)
          const viewport = side(
            "scroll-area-viewport",
            "scroll-area",
            "viewport",
          )
          styles.scroll = await metrics(viewport, ["boxHeight"])
          if (nova && engine === "ready") {
            const bar = page.locator(
              '[data-scope="scroll-area"][data-part="scrollbar"][data-orientation="vertical"]',
            )
            await bar.waitFor()
            const thumb = bar.locator('[data-part="thumb"]')
            assert.notEqual(
              await thumb.evaluate((e) => getComputedStyle(e).backgroundColor),
              "rgba(0, 0, 0, 0)",
            )
            assert.equal(
              await viewport.evaluate(
                (e) => getComputedStyle(e).scrollbarWidth,
              ),
              "none",
            )
          }
          await viewport.evaluate((e) => (e.scrollTop = 60))
          assert.ok((await viewport.evaluate((e) => e.scrollTop)) > 0)
          const split =
            engine === "upstream"
              ? page.locator('[data-slot="resizable-panel-group"]')
              : page.locator('[data-scope="splitter"][data-part="root"]')
          styles.splitter = await metrics(split, ["display", "flexDirection"])
          if (nova) {
            const handle = split.locator(
              engine === "upstream"
                ? '[data-slot="resizable-handle"]'
                : '[data-part="resize-trigger"]',
            )
            const grip = await handle.evaluate((element, ready) => {
              const css = ready
                ? getComputedStyle(element, "::after")
                : getComputedStyle(element.firstElementChild!)
              return [css.width, css.height, css.backgroundImage]
            }, engine === "ready")
            assert.deepEqual(
              grip,
              ["4px", "24px", "none"],
              engine + " Nova grip",
            )
            // Keyboard focus must not paint an oversized ring around the
            // 24px Ready interaction area. Compare the visible divider instead.
            await page.keyboard.press("Tab")
            await handle.focus()
            const focus = await handle.evaluate((element, ready) => {
              const css = getComputedStyle(element)
              const line = ready ? getComputedStyle(element, "::before") : css
              return {
                focused: element.matches(":focus-visible"),
                outlineColor: css.outlineColor,
                outlineStyle: css.outlineStyle,
                outlineWidth: css.outlineWidth,
                ring: line.boxShadow,
                lineWidth: line.width,
              }
            }, engine === "ready")
            assert.equal(focus.focused, true, engine + " keyboard focus")
            assert.ok(
              focus.outlineStyle === "none" ||
                focus.outlineWidth === "0px" ||
                focus.outlineColor === "rgba(0, 0, 0, 0)",
              engine + " no painted outer outline: " + JSON.stringify(focus),
            )
            assert.notEqual(
              focus.ring,
              "none",
              engine + " visible divider ring",
            )
            assert.equal(focus.lineWidth, "1px", engine + " divider width")
            await handle.blur()
          }
          const nav =
            engine === "upstream"
              ? page.locator('[data-slot="navigation-menu-trigger"]')
              : page.locator(
                  '[data-scope="navigation-menu"][data-part="trigger"]',
                )
          styles.navigation = await metrics(nav, [
            "fontSize",
            "paddingLeft",
            "borderRadius",
          ])
          await nav.click()
          await page.getByRole("link", { name: "Settings" }).waitFor()
          await page.keyboard.press("Escape")
          const label = page.getByText("Standalone label", { exact: true })
          styles.label = await metrics(label, [
            "fontSize",
            "lineHeight",
            "fontWeight",
            "gap",
          ])
          const collapsible = page.getByRole("button", {
            name: "Advanced settings",
          })
          styles.collapsible = await metrics(collapsible, [
            "boxHeight",
            "paddingLeft",
            "borderRadius",
            "backgroundColor",
          ])
          await collapsible.click()
          await page.getByText("Advanced content", { exact: true }).waitFor()
          const aspect =
            engine === "upstream"
              ? page.locator('[data-slot="aspect-ratio"]')
              : page.locator('[data-rd-recipe="aspect-ratio"]')
          const rect = await aspect.boundingBox()
          assert.ok(rect)
          assert.ok(Math.abs(rect.width / rect.height - 16 / 9) < 0.02)
          styles.aspect = { ratio: 16 / 9 }
          await page.getByRole("button", { name: "Show notification" }).click()
          const toast =
            engine === "upstream"
              ? page.locator("[data-sonner-toast]")
              : page.locator('[data-scope="toast"][data-part="root"]')
          await toast.waitFor()
          await page.waitForTimeout(350)
          styles.toast = await metrics(toast, [
            "boxWidth",
            "paddingTop",
            "borderRadius",
            "backgroundColor",
            "borderTopColor",
          ])
          await page.screenshot({
            path: join(
              output,
              engine + "-" + mode + "-" + width + "-toast.png",
            ),
            fullPage: true,
          })
          assert.deepEqual(errors, [])
          pages[engine] = styles
          await page.close()
          continue
        }
        if (overlays) {
          const find = (source: string, family: string, part: string) =>
            engine === "upstream"
              ? page.locator('[data-slot="' + source + '"]').first()
              : page
                  .locator(
                    '[data-rd-recipe="' +
                      family +
                      '"] [data-scope="' +
                      family +
                      '"][data-part="' +
                      part +
                      '"],[data-rd-recipe="' +
                      family +
                      '"][data-scope="' +
                      family +
                      '"][data-part="' +
                      part +
                      '"]',
                  )
                  .first()
          const styles: Record<string, unknown> = {}
          await page
            .getByRole("button", { name: "Preferences", exact: true })
            .waitFor()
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
          const trigger = page.getByRole("button", {
            name: "Preferences",
            exact: true,
          })
          styles.popoverTrigger = await metrics(trigger, [
            "boxHeight",
            "paddingLeft",
            "borderRadius",
            "backgroundColor",
            "borderTopColor",
          ])
          await trigger.click()
          const pop =
            engine === "upstream"
              ? page.locator('[data-slot="popover-content"]')
              : page.locator('[data-scope="popover"][data-part="content"]')
          await pop.waitFor()
          await page.waitForTimeout(300)
          styles.popover = await metrics(pop, [
            "boxWidth",
            "boxHeight",
            "paddingTop",
            "borderRadius",
            "backgroundColor",
            "borderTopWidth",
          ])
          await page.screenshot({
            path: join(
              output,
              engine + "-" + mode + "-" + width + "-popover.png",
            ),
            fullPage: true,
          })
          await page.keyboard.press("Escape")
          await pop.waitFor({ state: "hidden" })
          await page.getByRole("link", { name: "Studio workspace" }).hover()
          const hover =
            engine === "upstream"
              ? page.locator('[data-slot="hover-card-content"]')
              : page.locator('[data-scope="hover-card"][data-part="content"]')
          await hover.waitFor()
          await page.waitForTimeout(300)
          styles.hover = await metrics(hover, [
            "boxWidth",
            "boxHeight",
            "paddingTop",
            "borderRadius",
            "backgroundColor",
            "borderTopWidth",
          ])
          await page.mouse.move(0, 0)
          await hover.waitFor({ state: "hidden" })
          await page
            .getByRole("button", { name: "Archive", exact: true })
            .hover()
          const tip =
            engine === "upstream"
              ? page.locator('[data-slot="tooltip-content"]')
              : page.locator('[data-scope="tooltip"][data-part="content"]')
          await tip.waitFor()
          await page.waitForTimeout(300)
          styles.tooltip = await metrics(tip, [
            "paddingTop",
            "paddingLeft",
            "borderRadius",
            "backgroundColor",
            "color",
            "fontSize",
          ])
          await page.screenshot({
            path: join(
              output,
              engine + "-" + mode + "-" + width + "-tooltip.png",
            ),
            fullPage: true,
          })
          await page.mouse.move(0, 0)
          await tip.waitFor({ state: "hidden" })
          await page.getByRole("button", { name: "Document actions" }).click()
          const menu =
            engine === "upstream"
              ? page.locator('[data-slot="dropdown-menu-content"]')
              : page.locator('[data-scope="menu"][data-part="content"]')
          await menu.waitFor()
          await page.waitForTimeout(300)
          styles.menu = await metrics(menu, [
            "minWidth",
            "paddingTop",
            "borderRadius",
            "backgroundColor",
            "borderTopWidth",
          ])
          const rename = page.getByRole("menuitem", { name: "Rename" })
          styles.menuItem = await metrics(rename, [
            "boxHeight",
            "paddingLeft",
            "borderRadius",
            "fontSize",
          ])
          await page.screenshot({
            path: join(output, engine + "-" + mode + "-" + width + "-menu.png"),
            fullPage: true,
          })
          await rename.click()
          await menu.waitFor({ state: "hidden" })
          const combo = page.getByRole("combobox", { name: "Assignee" })
          await combo.fill("Grace")
          const option = page.getByRole("option", { name: "Grace Hopper" })
          await option.waitFor()
          await page.waitForTimeout(300)
          styles.combobox = {
            ...(await metrics(combo, ["fontSize", "lineHeight"])),
            control: await metrics(
              engine === "upstream"
                ? page.locator('[data-slot="input-group"]').first()
                : page
                    .locator('[data-scope="combobox"][data-part="control"]')
                    .first(),
              ["boxHeight", "borderRadius"],
            ),
          }
          styles.comboboxItem = await metrics(option, [
            "boxHeight",
            "paddingLeft",
            "borderRadius",
            "fontSize",
          ])
          await option.click()
          assert.match(await combo.inputValue(), /Grace/)
          const toggle = page
            .getByRole("button", { name: "Bold", exact: true })
            .first()
          styles.toggle = await metrics(toggle, [
            "boxHeight",
            "paddingLeft",
            "backgroundColor",
            "borderRadius",
            "color",
          ])
          await toggle.click()
          assert.equal(await toggle.getAttribute("aria-pressed"), "false")
          const group = page.getByRole("group", { name: "Text formatting" })
          const italic = group.getByRole("button", { name: "Italic" })
          styles.toggleGroup = await metrics(italic, [
            "boxHeight",
            "paddingLeft",
            "fontSize",
          ])
          await italic.click()
          assert.equal(await italic.getAttribute("aria-pressed"), "true")
          const fs =
            engine === "upstream"
              ? page.locator('[data-slot="field-set"]')
              : page.locator('[data-rd-recipe="fieldset"]')
          styles.fieldset = await metrics(fs, ["gap", "paddingTop"])
          const sep =
            engine === "upstream"
              ? page.locator('[data-slot="separator"]').first()
              : page.locator('[data-rd-recipe="separator"]').first()
          styles.separator = await metrics(sep, ["boxHeight", "boxWidth"])
          const crumbs =
            engine === "upstream"
              ? page.locator('[data-slot="breadcrumb-list"]')
              : page.locator('[data-scope="breadcrumbs"][data-part="list"]')
          styles.breadcrumbs = await metrics(crumbs, ["gap", "fontSize"])
          const active = page.locator('[aria-current="page"]').last()
          styles.pagination = await metrics(active, [
            "boxHeight",
            "boxWidth",
            "borderRadius",
            "backgroundColor",
            "borderTopColor",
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
        const nativeCheckbox = page.getByRole("checkbox", { name: "Enabled" })
        const checkbox =
          engine === "upstream"
            ? page.locator('[data-slot="checkbox"]')
            : page.locator('[data-scope="checkbox"][data-part="control"]')
        if (nova) {
          const checked = (value: boolean) =>
            page
              .getByRole("checkbox", { name: "Enabled", checked: value })
              .waitFor({ state: "attached" })
          await checked(false)
          // Pointer and keyboard transitions must each succeed independently.
          await checkbox.click()
          await checked(true)
          await nativeCheckbox.focus()
          await page.keyboard.press("Space")
          await checked(false)
          await page.keyboard.press("Space")
          await checked(true)
          await nativeCheckbox.blur()
          await page.waitForTimeout(300)
        } else {
          await checkbox.click()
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
  if (!audit && !states) {
    writeFileSync(
      join(output, "results.json"),
      JSON.stringify(results, null, 2),
    )
    for (const result of results)
      assert.deepEqual(
        result.ready,
        result.upstream,
        `Actual source discrepancy: ${result.width}px ${result.mode}`,
      )
    console.log(
      "Original source / Ready React: " +
        (layout ? 44 : overlays ? 56 : extended ? 32 : 28) +
        " slot/theme/viewport metric groups and real interactions matched. Screenshots in " +
        output,
    )
  }
} finally {
  await browser.close()
  await new Promise<void>((r, reject) =>
    server.close((error) => (error ? reject(error) : r())),
  )
}
