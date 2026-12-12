/** Render the entire real native catalog with ONLY the generated preset CSS. */
import assert from "node:assert/strict"
import { mkdir, readFile, writeFile, realpath } from "node:fs/promises"
import { createServer } from "node:http"
import { resolve, join, extname, sep } from "node:path"
import { build } from "vite"
import { chromium, type Locator } from "playwright"
import react from "@vitejs/plugin-react"
import solid from "vite-plugin-solid"
import vue from "@vitejs/plugin-vue"
import { svelte } from "@sveltejs/vite-plugin-svelte"
import Destyler from "../packages/system/dist/vite.js"
import { presetShadcn } from "../packages/presets/shadcn/dist/index.js"
import { presetElementPlus } from "../packages/presets/element-plus/dist/index.js"
import { readyRecipeContracts } from "../packages/system/dist/index.js"
const elementPlus = process.argv.includes("--preset=element-plus")
const motionOnly = process.argv.includes("--motion-only")
assert.ok(
  !motionOnly || elementPlus,
  "Motion tests currently target Element Plus",
)
const root = resolve(
  elementPlus
    ? "artifacts/system-catalog-element-plus"
    : "artifacts/system-catalog-nova",
)
await mkdir(root, { recursive: true })
await writeFile(
  join(root, "index.html"),
  '<!doctype html><html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body><div id="app"></div><script type="module" src="./entry.ts"></script></body></html>',
)
await writeFile(
  join(root, "entry.ts"),
  `
import { catalog } from "../../playground/catalog"
import "virtual:destyler.css"
const loaders = {
  react: () => import("../../playground/frameworks/react"),
  solid: () => import("../../playground/frameworks/solid"),
  vue: () => import("../../playground/frameworks/vue"),
  svelte: () => import("../../playground/frameworks/svelte")
}
const app = document.getElementById("app")!
let dispose: (() => void | Promise<void>) | undefined
window.catalogNames = Object.keys(catalog)
window.mountSample = async (framework, name, overrides = {}) => {
  await dispose?.()
  app.replaceChildren()
  const { mountDemo } = await loaders[framework]()
  dispose = mountDemo(app, name, { ...catalog[name], args: { ...catalog[name].args, ...overrides } })
}
`,
)
await build({
  root,
  configFile: false,
  base: "./",
  plugins: [
    Destyler({
      presets: [elementPlus ? presetElementPlus() : presetShadcn()],
    }),
    solid({
      include:
        /(?:\/packages\/solid\/src\/|\/playground\/frameworks\/solid\.|\/node_modules\/@destyler-kit\/solid\/)/,
    }),
    react({
      include: /(?:\/packages\/react\/src\/|\/playground\/frameworks\/react\.)/,
    }),
    vue(),
    svelte({
      configFile: resolve("playground/frameworks/svelte.config.js"),
    }),
  ],
  resolve: { dedupe: ["solid-js", "react", "react-dom", "vue", "svelte"] },
  build: { outDir: "dist", emptyOutDir: true },
  logLevel: "warn",
})
const dist = await realpath(join(root, "dist"))
const server = createServer(async (req, res) => {
  try {
    const file = await realpath(
      resolve(dist, "." + (req.url === "/" ? "/index.html" : req.url)),
    )
    if (!file.startsWith(dist + sep)) return res.writeHead(404).end()
    res.setHeader(
      "Content-Type",
      {
        ".html": "text/html; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".css": "text/css; charset=utf-8",
      }[extname(file)] ?? "application/octet-stream",
    )
    res.end(await readFile(file))
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
try {
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
    })
    const errors: string[] = []
    // Static style comparisons measure settled states; real motion is tested separately below.
    if (elementPlus) await page.emulateMedia({ reducedMotion: "reduce" })
    page.on("pageerror", (error) => errors.push(error.message))
    await page.goto("http://127.0.0.1:" + server.address().port + "/")
    await page.waitForFunction(() => Boolean(window.catalogNames))
    const names = await page.evaluate(() => window.catalogNames)
    assert.equal(names.length, 47)
    for (const name of motionOnly ? [] : names) {
      const recipe = name
        .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
        .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
        .toLowerCase()
      const contract = readyRecipeContracts[recipe]
      assert.ok(contract, recipe + " missing contract")
      // Overlay policies own timers/focus/scroll locks; a fresh document isolates each trial.
      if (
        [
          "FloatingPanel",
          "HoverCard",
          "Popover",
          "Toast",
          "Tooltip",
          "Tour",
          "Dialog",
          "Menu",
        ].includes(name)
      ) {
        await page.reload()
        await page.waitForFunction(() => Boolean(window.catalogNames))
      }
      await page.mouse.move(0, 0)
      await page.evaluate(
        async ({ framework, name }) => window.mountSample(framework, name),
        { framework, name },
      )
      const component = page
        .locator('#app [data-rd-recipe="' + recipe + '"]')
        .first()
      await component.waitFor({ state: "attached" })
      const style = (slot, property) =>
        component
          .locator(slot)
          .first()
          .evaluate(
            (node, property) => getComputedStyle(node)[property],
            property,
          )
      // Open actual overlay content before checking computed styles.
      const opener = {
        FloatingPanel: "Open notes",
        Popover: "Notification settings",
        Tour: "Start workspace tour",
        Dialog: "Review settings",
        Menu: "Document actions",
      }[name]
      if (opener)
        await page.getByRole("button", { name: opener, exact: true }).click()
      if (name === "HoverCard")
        await page
          .getByRole("link", { name: "Studio workspace", exact: true })
          .hover()
      if (name === "Tooltip")
        await page.getByRole("button", { name: "Archive", exact: true }).hover()
      if (
        [
          "FloatingPanel",
          "Popover",
          "Tour",
          "Dialog",
          "Menu",
          "HoverCard",
          "Tooltip",
        ].includes(name)
      ) {
        const popup = component
          .locator('[data-scope="' + recipe + '"][data-part="content"]')
          .first()
        await popup.waitFor()
        assert.ok(
          (await popup.boundingBox()).width > 0,
          framework + "/" + name + " open content geometry",
        )
        assert.notEqual(
          await popup.evaluate(
            (node) => getComputedStyle(node).backgroundColor,
          ),
          "rgba(0, 0, 0, 0)",
          framework + "/" + name + " visible surface",
        )
        if (name === "FloatingPanel")
          assert.equal(
            await style('[data-part="content"]', "position"),
            "relative",
          )
        if (name === "Tour")
          assert.equal(
            await style('[data-part="content"]', "position"),
            "fixed",
          )
      }
      if (name === "Toast") {
        await page.getByRole("button", { name: "Show notification" }).click()
        await page.getByText("Settings saved", { exact: true }).waitFor()
      }
      if (name === "QRCode")
        assert.equal(
          await style('[data-part="frame"]', "backgroundColor"),
          "rgb(255, 255, 255)",
        )
      if (name === "Signature")
        assert.equal(
          await style('[data-part="control"]', "borderTopWidth"),
          "1px",
        )
      // Compare computed styling WITH and WITHOUT the only stylesheet. This proves real
      // generated recipe CSS affects the component, rather than merely checking a marker.
      const result = await component.evaluate(
        (element, { recipe, contract }) => {
          const sheets = Array.from(document.styleSheets)
          const original = sheets.map((sheet) => sheet.disabled)
          const slots = contract.slots.flatMap((slot) => {
            const selector =
              contract.targets[slot] ??
              '[data-scope="' +
                recipe +
                '"][data-part="' +
                slot.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase()) +
                '"]'
            if (selector === ":scope") return [element]
            const found = Array.from(element.querySelectorAll(selector))
            if (element.matches(selector)) found.unshift(element)
            return found.filter(
              (node) => node.closest("[data-rd-recipe]") === element,
            )
          })
          const visible = slots.filter(
            (node) =>
              node.getBoundingClientRect().width > 0 &&
              node.getBoundingClientRect().height > 0,
          )
          const props = visible[0]
            ? Array.from(getComputedStyle(visible[0])).filter(
                (prop) => !prop.startsWith("--"),
              )
            : []
          const snapshot = () =>
            visible.map((node) => {
              const css = getComputedStyle(node)
              return props.map((prop) => css.getPropertyValue(prop))
            })
          const styled = snapshot()
          sheets.forEach((sheet) => {
            sheet.disabled = true
          })
          const unstyled = snapshot()
          sheets.forEach((sheet, i) => {
            sheet.disabled = original[i]
          })
          return {
            visible: visible.length,
            influenced: styled.some((values, i) =>
              values.some((value, j) => value !== unstyled[i][j]),
            ),
          }
        },
        { recipe, contract },
      )
      assert.ok(
        result.visible > 0,
        framework + "/" + name + " has no visible recipe slot",
      )
      assert.ok(
        result.influenced,
        framework + "/" + name + " has no computed style from generated preset",
      )
    }
    if (elementPlus) {
      // Use fresh real native components and check live Web Animations, not just CSS strings.
      await page.emulateMedia({ reducedMotion: "no-preference" })
      await page.reload()
      await page.waitForFunction(() => Boolean(window.catalogNames))
      const mount = async (name: string) => {
        await page.evaluate(
          async ({ framework, name }) => window.mountSample(framework, name),
          { framework, name },
        )
      }
      await page.evaluate(() => {
        const events: Array<{
          scope: string
          name: string
          visible: boolean
          state: string | null
        }> = []
        document.addEventListener("animationstart", (event) => {
          if (!(event.target instanceof HTMLElement)) return
          const node = event.target
          const rect = node.getBoundingClientRect()
          events.push({
            scope: node.dataset.scope ?? "",
            name: event.animationName,
            visible: !node.hidden && rect.width > 0 && rect.height > 0,
            state: node.getAttribute("data-state"),
          })
        })
        Object.assign(window, { motionEvents: events })
      })
      await mount("Switch")
      const thumb = page.locator('[data-scope="switch"][data-part="thumb"]')
      await page.locator('[data-scope="switch"][data-part="control"]').click()
      await thumb.evaluate((node) => getComputedStyle(node).transform)
      assert.equal(
        await thumb.evaluate(
          (node) => getComputedStyle(node).transitionDuration.split(",")[0],
        ),
        "0.3s",
      )
      assert.ok(
        await thumb.evaluate((node) =>
          node.getAnimations().some((a) => a.playState === "running"),
        ),
        framework + " switch thumb must animate",
      )
      await page.waitForFunction(
        () =>
          !document
            .querySelector('[data-scope="switch"][data-part="thumb"]')
            ?.getAnimations()
            .some((a) => a.playState === "running"),
      )
      await mount("Dialog")
      await page.getByRole("button", { name: "Review settings" }).click()
      const dialog = page.locator('[data-scope="dialog"][data-part="content"]')
      await dialog.waitFor({ state: "visible" })
      assert.equal(
        await dialog.evaluate((node) => getComputedStyle(node).animationName),
        "rd-element-dialog-in",
      )
      assert.ok(
        await dialog.evaluate((node) =>
          node.getAnimations().some((a) => a.playState === "running"),
        ),
        framework + " dialog must animate",
      )
      await page.waitForFunction(
        () =>
          !document
            .querySelector('[data-scope="dialog"][data-part="content"]')
            ?.getAnimations()
            .some((a) => a.playState === "running"),
      )
      await dialog.locator('[data-part="close-trigger"]').click()
      await dialog.waitFor({ state: "hidden" })
      await page.emulateMedia({ reducedMotion: "reduce" })
      await page.getByRole("button", { name: "Review settings" }).click()
      await dialog.waitFor({ state: "visible" })
      assert.equal(
        await dialog.evaluate((node) => getComputedStyle(node).animationName),
        "none",
      )
      await dialog.locator('[data-part="close-trigger"]').click()
      await dialog.waitFor({ state: "hidden" })
      await page.emulateMedia({ reducedMotion: "no-preference" })
      await mount("Select")
      await page.locator('[data-scope="select"][data-part="trigger"]').click()
      const menu = page.locator('[data-scope="select"][data-part="content"]')
      await menu.waitFor({ state: "visible" })
      assert.equal(
        await menu.evaluate((node) => getComputedStyle(node).animationName),
        "rd-element-zoom-in",
      )
      await page.locator('[data-scope="select"][data-part="trigger"]').click()
      await menu.waitFor({ state: "hidden" })
      await mount("Collapsible")
      await page.getByRole("button", { name: "Advanced settings" }).click()
      const disclosure = page.locator(
        '[data-scope="collapsible"][data-part="content"]',
      )
      await disclosure.waitFor({ state: "visible" })
      await page.waitForFunction(() => {
        const node = document.querySelector(
          '[data-scope="collapsible"][data-part="content"]',
        )
        return (
          node &&
          Number.parseFloat(
            getComputedStyle(node).getPropertyValue("--destyler-height"),
          ) > 0
        )
      })
      assert.equal(
        await disclosure.evaluate(
          (node) => getComputedStyle(node).animationName,
        ),
        "rd-element-collapse-in",
      )
      await page.getByRole("button", { name: "Advanced settings" }).click()
      await disclosure.waitFor({ state: "hidden" })
      const motion = await page.evaluate(() =>
        Reflect.get(window, "motionEvents"),
      )
      for (const [scope, name] of [
        ["dialog", "rd-element-dialog-out"],
        ["select", "rd-element-zoom-out"],
        ["collapsible", "rd-element-collapse-out"],
      ]) {
        assert.ok(
          motion.some(
            (event) =>
              event.scope === scope &&
              event.name === name &&
              event.visible &&
              event.state === "closed",
          ),
          framework + "/" + scope + " must actually render its exit motion",
        )
      }
      // Additional component families exercise the same authored styles on actual
      // interactive native samples. Reload between overlays to isolate focus policies.
      const freshMount = async (name: string) => {
        await page.reload()
        await page.waitForFunction(() => Boolean(window.catalogNames))
        await mount(name)
      }
      const assertVisibleExit = async (
        content: Locator,
        scope: string,
        animation: string,
        close: () => Promise<void>,
      ) => {
        // Wait for entrance to settle and record only actual visible exit frames.
        await content.evaluate(async (node) => {
          await Promise.allSettled(node.getAnimations().map((a) => a.finished))
        })
        await content.evaluate((node) => {
          node.setAttribute("data-test-exit-visible", "false")
          node.addEventListener("animationstart", (event) => {
            if (event.target !== node) return
            const rect = node.getBoundingClientRect()
            if (
              !node.hidden &&
              getComputedStyle(node).visibility !== "hidden" &&
              rect.width > 0 &&
              rect.height > 0
            )
              node.setAttribute("data-test-exit-visible", event.animationName)
          })
        })
        await close()
        await page.waitForFunction(
          ({ scope, animation }) =>
            Array.from(
              document.querySelectorAll('[data-scope="' + scope + '"]'),
            ).some(
              (node) =>
                node.getAttribute("data-test-exit-visible") === animation,
            ),
          { scope, animation },
        )
        await content.waitFor({ state: "hidden" })
      }
      for (const [name, scope, button, animation] of [
        ["Menu", "menu", "Document actions", "rd-element-zoom-in"],
        ["Popover", "popover", "Notification settings", "rd-element-fade-in"],
        ["FloatingPanel", "floating-panel", "Open notes", "rd-element-fade-in"],
        [
          "NavigationMenu",
          "navigation-menu",
          "Resources",
          "rd-element-zoom-in",
        ],
        ["Tour", "tour", "Start workspace tour", "rd-element-fade-in"],
      ]) {
        await freshMount(name)
        await page.getByRole("button", { name: button, exact: true }).click()
        const content = page
          .locator('[data-scope="' + scope + '"][data-part="content"]')
          .first()
        await content.waitFor({ state: "visible" })
        assert.equal(
          await content.evaluate(
            (node) => getComputedStyle(node).animationName,
          ),
          animation,
          framework + "/" + name,
        )
        await page.emulateMedia({ reducedMotion: "reduce" })
        assert.equal(
          await content.evaluate(
            (node) => getComputedStyle(node).animationName,
          ),
          "none",
          framework + "/" + name + " reduced motion",
        )
        await page.emulateMedia({ reducedMotion: "no-preference" })
        await assertVisibleExit(
          content,
          scope,
          ["Menu", "NavigationMenu"].includes(name)
            ? "rd-element-zoom-out"
            : "rd-element-fade-out",
          async () => {
            if (name === "NavigationMenu")
              await page
                .getByRole("button", { name: button, exact: true })
                .click()
            else if (name === "FloatingPanel" || name === "Tour")
              await content
                .locator('[data-part="close-trigger"]')
                .first()
                .click()
            else await page.keyboard.press("Escape")
          },
        )
      }
      for (const [name, scope, role, label] of [
        ["HoverCard", "hover-card", "link", "Studio workspace"],
        ["Tooltip", "tooltip", "button", "Archive"],
      ] as const) {
        await freshMount(name)
        await page.getByRole(role, { name: label, exact: true }).hover()
        const content = page
          .locator('[data-scope="' + scope + '"][data-part="content"]')
          .first()
        await content.waitFor({ state: "visible" })
        assert.equal(
          await content.evaluate(
            (node) => getComputedStyle(node).animationName,
          ),
          "rd-element-fade-in",
          framework + "/" + name,
        )
        await assertVisibleExit(
          content,
          scope,
          "rd-element-fade-out",
          async () => {
            await page.mouse.move(0, 0)
          },
        )
      }
      await freshMount("Toast")
      await page.getByRole("button", { name: "Show notification" }).click()
      const toast = page
        .locator('[data-scope="toast"][data-part="root"][data-state=open]')
        .first()
      await toast.waitFor({ state: "visible" })
      await page.waitForFunction(() => {
        const node = document.querySelector(
          '[data-scope="toast"][data-part="root"][data-state=open]',
        )
        return (
          node &&
          getComputedStyle(node).animationName === "rd-element-notification-in"
        )
      })
      await page.emulateMedia({ reducedMotion: "reduce" })
      assert.equal(
        await toast.evaluate((node) => getComputedStyle(node).animationName),
        "none",
      )
      await page.emulateMedia({ reducedMotion: "no-preference" })
      const closingToast = page
        .locator('[data-scope="toast"][data-part="root"]')
        .first()
      await assertVisibleExit(
        closingToast,
        "toast",
        "rd-element-fade-out",
        async () => {
          await closingToast.locator('[data-part="close-trigger"]').click()
        },
      )
      await freshMount("Toggle")
      const toggle = page.getByRole("button", { name: "Pin item" })
      await toggle.click()
      assert.equal(await toggle.getAttribute("aria-pressed"), "true")
      assert.ok(
        await toggle.evaluate((node) =>
          node.getAnimations().some((a) => a.playState === "running"),
        ),
        framework + " toggle feedback",
      )
      await page.emulateMedia({ reducedMotion: "reduce" })
      assert.equal(
        await toggle.evaluate(
          (node) => getComputedStyle(node).transitionDuration,
        ),
        "0s",
      )
      console.log(
        framework +
          ": switch/dialog/select/disclosure entrance/exit, seven overlay families, toast, toggle and reduced motion verified",
      )
    }
    assert.deepEqual(errors, [], framework + " unexpected browser errors")
    if (!motionOnly)
      console.log(
        framework +
          ": all 47 native components rendered and affected by generated preset CSS",
      )
    await page.close()
  }
} finally {
  await browser.close()
  server.close()
}
