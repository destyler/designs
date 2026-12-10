import assert from "node:assert/strict"
import { mkdtemp, readFile, rm } from "node:fs/promises"
import { createServer } from "node:http"
import { join, extname } from "node:path"
import { fileURLToPath } from "node:url"
import { chromium } from "playwright"
import { buildThemeContract } from "./build-ready-theme-contract.ts"
const root = fileURLToPath(new URL("../", import.meta.url))
const dir = await mkdtemp(join(root, "node_modules/.product-theme-"))
const types = {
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
      .writeHead(200, { "content-type": types[extname(path)] })
      .end(await readFile(join(dir, path)))
  } catch {
    res.writeHead(404).end()
  }
})
let browser
try {
  await buildThemeContract(dir)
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
    page.setDefaultTimeout(10000)
    const errors = []
    page.on("pageerror", (e) => errors.push(e.message))
    try {
      await page.goto(
        "http://127.0.0.1:" + server.address().port + "/" + fw + "/index.html",
      )
      const section = page.locator("#product-scope"),
        product = page.locator("#shadcn"),
        nested = page.locator("#nested-midnight")
      const control = (scope, name) =>
        scope
          .locator('[data-scope="' + name + '"][data-part="control"]')
          .first()
      const width = (node) =>
        node.evaluate((e) => e.getBoundingClientRect().width)
      const height = (node) =>
        node.evaluate((e) => e.getBoundingClientRect().height)
      const initial = product.getByRole("dialog", { name: "初始打开" })
      await initial.waitFor()
      const classFor = (family, part) => ".consumer-slot-" + family + "-" + part
      const assertSlots = async (scope, family, parts) => {
        for (const part of parts) {
          const slot = scope.locator(classFor(family, part))
          assert.ok((await slot.count()) > 0, fw + " " + family + " " + part)
          // Only explicitly declared className is routed; role stays primitive-owned.
          for (const role of await slot.evaluateAll((nodes) =>
            nodes.map((node) => node.getAttribute("role")),
          ))
            if (
              ![
                "trigger",
                "closeTrigger",
                "item",
                "clearTrigger",
                "decrementTrigger",
                "incrementTrigger",
                "itemDeleteTrigger",
                "addTrigger",
              ].includes(part) &&
              family !== "toggle"
            )
              assert.notEqual(role, "button", fw + " " + family + " " + part)
        }
      }
      await assertSlots(product, "dialog", [
        "trigger",
        "backdrop",
        "positioner",
        "content",
        "title",
        "description",
        "body",
        "closeTrigger",
      ])
      assert.equal(await initial.getAttribute("role"), "dialog")
      assert.equal(await width(initial), 320, fw + " small dialog")
      await initial.getByRole("button", { name: "嵌套尺寸" }).click()
      const nestedDialog = product.getByRole("dialog", { name: "嵌套面板" })
      await nestedDialog.waitFor()
      assert.equal(
        await width(nestedDialog),
        512,
        fw + " nested default dialog remains theme md",
      )
      await nestedDialog.locator(":focus").waitFor()
      await page.keyboard.press("Escape")
      await nestedDialog.waitFor({ state: "hidden" })
      await initial.waitFor()

      assert.ok(
        await product
          .locator(classFor("dialog", "trigger"))
          .evaluate((node) => node.classList.contains("rd-button")),
      )
      assert.ok(
        await product
          .locator(classFor("dialog", "body"))
          .evaluate((node) => node.classList.contains("rd-dialog-body")),
      )
      await initial.locator(":focus").waitFor()
      await page.keyboard.press("Escape")
      await initial.waitFor({ state: "hidden" })
      await product.getByText("接收更新", { exact: true }).waitFor()
      assert.equal(await width(control(product, "checkbox")), 16, fw)
      assert.equal(await width(control(product, "switch")), 32, fw)
      assert.equal(await width(control(nested, "checkbox")), 22, fw)
      assert.equal(await width(control(nested, "switch")), 42, fw)
      assert.equal(
        await width(control(page.locator("#unscoped"), "checkbox")),
        22,
        fw,
      )
      const hostStyle = await page
        .locator("#host-button")
        .evaluate((e) => [
          getComputedStyle(e).fontSize,
          getComputedStyle(e).backgroundColor,
          getComputedStyle(e).color,
        ])
      const border = await control(product, "checkbox").evaluate(
        (e) => getComputedStyle(e).borderColor,
      )
      assert.equal(border, "rgb(113, 113, 122)")
      const checkbox = product.getByRole("checkbox", { name: "接收更新" })
      await product.getByText("接收更新", { exact: true }).click()
      assert.equal(await checkbox.isChecked(), true)
      const sw = product.getByRole("switch", { name: "通知" })
      await product.getByText("通知", { exact: true }).click()
      assert.equal(await sw.isChecked(), true)
      const select = product
        .locator('[data-scope="select"][data-part="trigger"]')
        .first()
      assert.equal(await height(select), 36)
      await select.click()
      await product.getByRole("option", { name: "工作室" }).first().click()
      assert.match(await select.textContent(), /工作室/)
      await product.getByRole("button", { name: "打开对话框" }).click()
      const dialog = product.getByRole("dialog")
      await dialog.waitFor()
      assert.equal(
        await dialog.evaluate((e) => getComputedStyle(e).paddingTop),
        "24px",
      )
      await dialog.locator(":focus").waitFor()
      await page.keyboard.press("Escape")
      await dialog.waitFor({ state: "hidden" })
      await page.locator("#toggle-product-theme").click()
      assert.equal(await section.getAttribute("data-rd-theme"), "midnight")
      assert.equal(await width(control(product, "checkbox")), 22)
      assert.equal(await width(control(product, "switch")), 42)
      assert.equal(await checkbox.isChecked(), true)
      assert.equal(await sw.isChecked(), true)
      assert.match(await select.textContent(), /工作室/)
      await page.locator("#toggle-product-theme").click()
      assert.equal(await width(control(product, "checkbox")), 16)
      assert.equal(await checkbox.isChecked(), true)
      assert.deepEqual(
        await page
          .locator("#host-button")
          .evaluate((e) => [
            getComputedStyle(e).fontSize,
            getComputedStyle(e).backgroundColor,
            getComputedStyle(e).color,
          ]),
        hostStyle,
      )
      const form = product.locator("[data-defaults]")
      const formData = () =>
        form.evaluate((e) => Array.from(new FormData(e).entries()))
      const defaultCheck = form.getByRole("checkbox", { name: "默认同意" })
      const defaultSelect = form.locator(
        '[data-scope="select"][data-part="trigger"]',
      )
      assert.equal(await defaultCheck.isChecked(), true)
      assert.deepEqual(await formData(), [
        ["consent", "on"],
        ["space", "studio"],
      ])
      await form.getByText("默认同意", { exact: true }).click()
      await defaultSelect.click()
      await form.getByRole("option", { name: "个人空间" }).click()
      assert.deepEqual(await formData(), [["space", "personal"]])
      await form.getByRole("button", { name: "重置默认值" }).click()
      await page.waitForFunction(
        () =>
          JSON.stringify(
            Array.from(
              new FormData(
                document.querySelector("#shadcn [data-defaults]"),
              ).entries(),
            ),
          ) ===
          JSON.stringify([
            ["consent", "on"],
            ["space", "studio"],
          ]),
      )
      assert.equal(await defaultCheck.isChecked(), true)
      assert.match(await defaultSelect.textContent(), /工作室/)
      const boundary = product.locator("[data-boundary]")
      await page.waitForFunction(() => globalThis.__readyRefs?.length === 4)
      assert.deepEqual(
        (await page.evaluate(() => globalThis.__readyRefs)).sort(),
        ["checkbox:DIV", "dialog:DIV", "select:DIV", "switch:DIV"],
      )
      await page.waitForFunction(() => globalThis.__nativeRefs?.length === 4)
      assert.deepEqual(
        (await page.evaluate(() => globalThis.__nativeRefs)).sort(),
        ["checkbox:INPUT", "dialog:BUTTON", "select:BUTTON", "switch:INPUT"],
      )
      for (const family of ["checkbox", "switch", "select", "dialog"]) {
        assert.equal(
          await page.evaluate((family) => {
            const node = globalThis.__nativeNodes[family]
            node.focus()
            return document.activeElement === node && node.isConnected
          }, family),
          true,
          fw + " native focus " + family,
        )
      }
      for (const family of ["checkbox", "dialog", "select", "switch"]) {
        const wrapper = boundary.locator("#ready-root-" + family)
        assert.equal(
          await wrapper.getAttribute("class"),
          "rd-component consumer-root",
        )
        assert.equal(await wrapper.getAttribute("title"), "consumer-" + family)
        assert.equal(await wrapper.getAttribute("data-family"), family)
        assert.equal(await wrapper.getAttribute("data-enabled"), "false")
        for (const attr of [
          "data-scope",
          "data-part",
          "data-state",
          "data-rd-theme",
          "role",
        ])
          assert.equal(await wrapper.getAttribute(attr), null)
        assert.ok(
          (await wrapper.locator('[data-scope="' + family + '"]').count()) > 0,
          family,
        )
        assert.equal(
          await wrapper
            .locator('[data-scope="' + family + '"][data-family]')
            .count(),
          0,
        )
      }
      await assertSlots(boundary, "checkbox", [
        "root",
        "control",
        "indicator",
        "label",
        "description",
        "error",
      ])
      await assertSlots(boundary, "switch", [
        "root",
        "control",
        "thumb",
        "label",
        "description",
        "error",
      ])
      await assertSlots(boundary, "select", [
        "root",
        "control",
        "trigger",
        "valueText",
        "indicator",
        "label",
        "positioner",
        "content",
        "description",
        "empty",
        "error",
      ])
      for (const family of ["checkbox", "switch", "select"])
        for (const part of ["description", "error"])
          assert.ok(
            await boundary
              .locator(classFor(family, part))
              .evaluate(
                (node, part) => node.classList.contains("rd-" + part),
                part,
              ),
          )
      assert.ok(
        await boundary
          .locator(classFor("select", "empty"))
          .evaluate((node) => node.classList.contains("rd-empty")),
      )
      const recipeControls = [
        ["checkbox", "control", 14, 28],
        ["switch", "control", 28, 52],
        ["select", "trigger", 32, 52],
      ]
      for (const [family, part, sm] of recipeControls) {
        const wrapper = boundary.locator("#ready-root-" + family)
        assert.equal(await wrapper.getAttribute("data-rd-size"), "sm")
        assert.equal(await wrapper.getAttribute("data-rd-recipe"), family)
        const slot = wrapper.locator(
          '[data-scope="' + family + '"][data-part="' + part + '"]',
        )
        assert.equal(await slot.getAttribute("data-rd-size"), null)
        assert.equal(
          await (family === "select" ? height(slot) : width(slot)),
          sm,
          fw + " " + family + " small",
        )
      }
      assert.equal(
        await boundary
          .locator('#ready-root-switch [data-part="thumb"]')
          .evaluate((node) => node.getBoundingClientRect().width),
        12,
      )
      const data = () =>
        boundary.evaluate((e) => Object.fromEntries(new FormData(e)))
      const mounted = boundary.getByRole("checkbox", { name: "挂载默认" })
      const controlled = boundary.getByRole("checkbox", { name: "受控同意" })
      const pending = boundary
        .locator('[data-scope="select"][data-part="trigger"]')
        .first()
      const controlledSelect = boundary
        .locator('[data-scope="select"][data-part="trigger"]')
        .nth(1)
      assert.deepEqual(await data(), {
        mounted: "on",
        pending: "",
        controlledSpace: "",
      })
      await page.evaluate(() => globalThis.__nativeNodes.checkbox.focus())
      await page.keyboard.press("Space")
      await page.waitForFunction(
        () =>
          !new FormData(document.querySelector("#shadcn [data-boundary]")).has(
            "mounted",
          ),
      )
      await page.keyboard.press("Space")
      await page.waitForFunction(
        () =>
          new FormData(document.querySelector("#shadcn [data-boundary]")).get(
            "mounted",
          ) === "on",
      )
      assert.equal(await controlled.isChecked(), false)
      assert.equal(await boundary.getByRole("dialog").count(), 0)
      await boundary.getByRole("button", { name: "改变默认" }).click()
      assert.equal(
        await boundary.locator("#ready-root-checkbox").getAttribute("class"),
        "rd-component consumer-updated",
      )
      assert.equal(
        await boundary.locator(classFor("checkbox", "control")).count(),
        0,
      )
      assert.equal(
        await boundary
          .locator(classFor("checkbox", "control") + "-updated")
          .count(),
        1,
      )
      await page.waitForFunction(() => globalThis.__readyRefs?.length === 6)
      assert.deepEqual(
        await page.evaluate(() => globalThis.__readyRefs.slice(4)),
        [null, "secondary:checkbox:DIV"],
      )
      await page.waitForFunction(() => globalThis.__nativeRefs?.length === 6)
      assert.deepEqual(
        await page.evaluate(() => globalThis.__nativeRefs.slice(4)),
        [null, "secondary:INPUT"],
      )
      for (const [family, part, , lg] of recipeControls) {
        const wrapper = boundary.locator("#ready-root-" + family)
        assert.equal(await wrapper.getAttribute("data-rd-size"), "lg")
        const slot = wrapper.locator(
          '[data-scope="' + family + '"][data-part="' + part + '"]',
        )
        assert.equal(
          await (family === "select" ? height(slot) : width(slot)),
          lg,
          fw + " " + family + " large",
        )
      }
      assert.equal(
        await boundary
          .locator('#ready-root-switch [data-part="thumb"]')
          .evaluate((node) => node.getBoundingClientRect().width),
        22,
      )
      await page.locator("#toggle-product-theme").click()
      assert.equal(await section.getAttribute("data-rd-theme"), "midnight")
      for (const [family, part, , lg] of recipeControls) {
        const slot = boundary.locator(
          "#ready-root-" +
            family +
            ' [data-scope="' +
            family +
            '"][data-part="' +
            part +
            '"]',
        )
        assert.equal(
          await (family === "select" ? height(slot) : width(slot)),
          lg,
          fw + " " + family + " Midnight size",
        )
      }
      await page.locator("#toggle-product-theme").click()
      assert.equal(await section.getAttribute("data-rd-theme"), "shadcn")
      assert.equal(await mounted.isChecked(), true)
      await boundary.getByRole("button", { name: "加载选项" }).click()
      await page.waitForFunction(
        () =>
          new FormData(document.querySelector("#shadcn [data-boundary]")).get(
            "pending",
          ) === "studio",
      )
      assert.match(await pending.textContent(), /工作室/)
      await pending.click()
      await assertSlots(boundary, "select", [
        "item",
        "itemText",
        "itemIndicator",
      ])
      assert.equal(
        await boundary.locator(classFor("select", "item")).count(),
        2,
      )
      assert.equal(
        await boundary
          .locator(classFor("select", "item"))
          .first()
          .getAttribute("role"),
        "option",
      )
      await page.keyboard.press("Escape")
      await boundary.getByText("受控同意", { exact: true }).click()
      await controlledSelect.click()
      await boundary.getByRole("option", { name: "工作室" }).click()
      await boundary.getByRole("button", { name: "受控对话框" }).click()
      assert.equal(await boundary.getByRole("dialog").count(), 0)
      await page.waitForFunction(
        () =>
          new FormData(document.querySelector("#shadcn [data-boundary]")).get(
            "controlledSpace",
          ) === "",
      )
      assert.deepEqual(await data(), {
        mounted: "on",
        pending: "studio",
        controlledSpace: "",
      })
      await boundary.getByText("挂载默认", { exact: true }).click()
      await pending.click()
      await boundary.getByRole("option", { name: "个人空间" }).click()
      assert.deepEqual(await data(), {
        pending: "personal",
        controlledSpace: "",
      })
      await boundary.getByRole("button", { name: "还原边界" }).click()
      await page.waitForFunction(() => {
        const values = new FormData(
          document.querySelector("#shadcn [data-boundary]"),
        )
        return (
          values.get("pending") === "studio" && values.get("mounted") === "on"
        )
      })
      assert.deepEqual(await data(), {
        mounted: "on",
        pending: "studio",
        controlledSpace: "",
      })
      await product.getByRole("button", { name: "初始对话框" }).click()
      await initial.waitFor()
      assert.equal(await width(initial), 640, fw + " large dialog")
      await initial.locator(":focus").waitFor()
      await page.keyboard.press("Escape")
      await initial.waitFor({ state: "hidden" })
      await page.setViewportSize({ width: 360, height: 720 })
      await product.getByRole("button", { name: "初始对话框" }).click()
      await initial.waitFor()
      const rect = await initial.evaluate((node) => {
        const r = node.getBoundingClientRect()
        return { left: r.left, right: r.right, width: r.width }
      })
      assert.ok(
        rect.width <= 312 && rect.left >= 0 && rect.right <= 360,
        JSON.stringify(rect),
      )
      await initial.locator(":focus").waitFor()
      await page.keyboard.press("Escape")
      await initial.waitFor({ state: "hidden" })
      await page.setViewportSize({ width: 960, height: 720 })
      const expanded = product.locator("[data-expanded]")
      await page.waitForFunction(() => globalThis.__expandedRefs?.length === 3)
      assert.deepEqual(
        (await page.evaluate(() => globalThis.__expandedRefs)).sort(),
        ["combo:DIV", "number:DIV", "otp:DIV"],
      )
      for (const family of ["number", "combo", "otp"]) {
        const wrapper = expanded.locator("#ready-root-" + family)
        assert.ok(
          await wrapper.evaluate((node) =>
            node.classList.contains("rd-component"),
          ),
        )
        assert.equal(await wrapper.getAttribute("data-family"), family)
        assert.equal(await wrapper.locator("[data-family]").count(), 0)
      }
      await assertSlots(expanded, "number", [
        "root",
        "label",
        "control",
        "decrementTrigger",
        "input",
        "incrementTrigger",
        "description",
        "error",
      ])
      await assertSlots(expanded, "combo", [
        "root",
        "label",
        "control",
        "input",
        "clearTrigger",
        "trigger",
        "positioner",
        "content",
        "description",
      ])
      await assertSlots(expanded, "otp", ["root", "label", "control", "input"])
      await assertSlots(expanded, "radio", [
        "root",
        "label",
        "items",
        "item",
        "itemControl",
        "itemText",
      ])
      await assertSlots(expanded, "slider", [
        "root",
        "label",
        "controlWrap",
        "control",
        "track",
        "range",
        "thumb",
      ])
      assert.ok(
        await expanded
          .locator(classFor("radio", "root"))
          .evaluate((node) => node.classList.contains("rd-radio-group")),
      )
      assert.ok(
        await expanded
          .locator(classFor("slider", "root"))
          .evaluate((node) => node.classList.contains("rd-slider")),
      )
      assert.ok(
        await expanded
          .locator("#ready-root-combo")
          .evaluate((node) => node.classList.contains("rd-combobox")),
      )
      const number = expanded.getByRole("spinbutton", { name: "数量" })
      await number.focus()
      await page.keyboard.press("ArrowUp")
      await page.waitForFunction(() => document.activeElement?.value === "3")
      assert.equal(await number.inputValue(), "3")
      const combo = expanded.getByRole("combobox", { name: "检索空间" })
      assert.equal(await combo.inputValue(), "工作室")
      await combo.fill("不存在")
      await expanded.locator(classFor("combo", "empty")).waitFor()
      assert.equal(
        await expanded.locator(classFor("combo", "empty")).getAttribute("role"),
        "status",
      )
      await combo.fill("个人")
      await expanded.getByRole("option", { name: "个人空间" }).waitFor()
      await assertSlots(expanded, "combo", ["item", "itemText"])
      await expanded.getByRole("option", { name: "个人空间" }).click()
      assert.equal(await combo.inputValue(), "个人空间")
      const otp = expanded.locator(classFor("otp", "input"))
      assert.equal(await otp.count(), 3)
      assert.deepEqual(
        await otp.evaluateAll((nodes) => nodes.map((node) => node.value)),
        ["1", "2", "3"],
      )
      const radio = expanded.getByRole("radio", { name: "工作室" })
      await expanded.getByText("工作室", { exact: true }).last().click()
      assert.equal(await radio.isChecked(), true)
      const slider = expanded.getByRole("slider", { name: "音量" })
      await slider.focus()
      await page.keyboard.press("ArrowRight")
      assert.equal(await slider.getAttribute("aria-valuenow"), "21")
      const expandedData = await expanded.evaluate((node) =>
        Object.fromEntries(new FormData(node)),
      )
      assert.equal(expandedData.quantity, "3")
      assert.equal(expandedData.otp, "123")
      assert.equal(expandedData.radio, "studio")
      assert.equal(expandedData.level, "21")
      const layout = product.locator("[data-layout]")
      await page.waitForFunction(() => globalThis.__layoutRefs?.length === 2)
      assert.deepEqual(
        (await page.evaluate(() => globalThis.__layoutRefs)).sort(),
        ["breadcrumbs:DIV", "tabs:DIV"],
      )
      for (const [family, parts] of Object.entries({
        tabs: ["root", "list", "trigger", "content"],
        pagination: ["root", "prevTrigger", "item", "ellipsis", "nextTrigger"],
        collapsible: ["root", "trigger", "content"],
        progress: ["root", "label", "track", "range", "valueText"],
        breadcrumbs: ["root", "list", "item", "separator", "link"],
        avatar: ["root", "fallback"],
        separator: ["root"],
        aspect: ["root", "content"],
      })) {
        for (const part of parts)
          assert.ok(
            (await layout.locator(classFor(family, part)).count()) > 0,
            fw + " " + family + " " + part,
          )
      }
      const tablist = layout.getByRole("tablist", { name: "Settings" })
      assert.equal(await tablist.getAttribute("aria-orientation"), "vertical")
      await tablist.getByRole("tab", { name: "Overview" }).focus()
      await page.keyboard.press("ArrowDown")
      await page.waitForFunction(
        () =>
          document.activeElement?.textContent === "Details" &&
          document.activeElement?.getAttribute("aria-selected") === "true",
      )
      await layout.getByRole("button", { name: "Next", exact: true }).click()
      await layout
        .locator('[aria-current="page"]')
        .filter({ hasText: "2" })
        .waitFor()
      const disclosure = layout.getByRole("button", { name: "Disclosure" })
      await disclosure.click()
      await layout.getByText("Disclosure content", { exact: true }).waitFor()
      assert.equal(await disclosure.getAttribute("aria-expanded"), "true")
      assert.equal(
        await layout
          .getByRole("progressbar", { name: "Loading" })
          .getAttribute("aria-valuenow"),
        "30",
      )
      assert.equal(
        await layout.getByRole("link", { name: "Home" }).getAttribute("href"),
        "#home",
      )
      assert.equal(
        (
          await layout.getByRole("img", { name: "Ada Lovelace" }).textContent()
        ).trim(),
        "AL",
      )
      assert.equal(
        await layout.getByRole("separator").getAttribute("aria-orientation"),
        "vertical",
      )
      assert.ok(
        await layout
          .locator(classFor("aspect", "root"))
          .evaluate((e) => e.getBoundingClientRect().height > 0),
      )
      const collection = product.locator("[data-collection]")
      await page.waitForFunction(
        () => globalThis.__collectionRefs?.length === 4,
      )
      assert.deepEqual(
        (await page.evaluate(() => globalThis.__collectionRefs)).sort(),
        ["calendar:DIV", "collapse:DIV", "splitter:DIV", "tree:DIV"],
      )
      for (const [family, parts] of Object.entries({
        calendar: [
          "root",
          "view",
          "header",
          "month",
          "prevTrigger",
          "nextTrigger",
          "table",
          "tableHead",
          "tableRow",
          "tableHeader",
          "tableBody",
          "tableCell",
          "tableCellTrigger",
        ],
        carousel: [
          "root",
          "itemGroup",
          "item",
          "control",
          "prevTrigger",
          "indicatorGroup",
          "indicator",
          "nextTrigger",
          "status",
        ],
        collapse: [
          "root",
          "item",
          "heading",
          "itemTrigger",
          "itemIndicator",
          "itemContent",
        ],
        navigation: [
          "root",
          "list",
          "item",
          "trigger",
          "content",
          "panelLinks",
          "link",
        ],
        scroll: ["root", "viewport", "content"],
        splitter: ["root", "panel", "resizeTrigger"],
        steps: [
          "root",
          "primitiveRoot",
          "list",
          "item",
          "description",
          "actions",
          "prevTrigger",
          "nextTrigger",
          "status",
        ],
        tree: [
          "root",
          "label",
          "tree",
          "branch",
          "branchControl",
          "branchTrigger",
          "branchIndicator",
          "branchText",
          "branchContent",
          "item",
          "itemText",
          "itemIndicator",
        ],
      })) {
        for (const part of parts) {
          if (
            family === "navigation" &&
            ["content", "panelLinks"].includes(part)
          )
            continue
          assert.ok(
            (await collection.locator(classFor(family, part)).count()) > 0,
            fw + " " + family + " " + part,
          )
        }
      }
      const calendar = collection.locator("#ready-root-calendar")
      await calendar.locator(classFor("calendar", "nextTrigger")).click()
      await page.waitForFunction(() =>
        document
          .querySelector("#ready-root-calendar .consumer-slot-calendar-month")
          ?.textContent?.includes("December"),
      )
      const collapse = collection.locator("#ready-root-collapse")
      await collapse.getByRole("button", { name: "Panel A" }).click()
      await collapse.getByText("Panel body").waitFor()
      const nav = collection.getByRole("navigation", { name: "Navigation" })
      await nav.getByRole("button", { name: "Group" }).click()
      await nav.getByRole("link", { name: "Nested link" }).waitFor()
      assert.ok(await nav.locator(classFor("navigation", "panelLinks")).count())
      assert.equal(
        await nav.getByRole("link", { name: "Direct" }).getAttribute("href"),
        "#direct",
      )
      await nav.getByRole("link", { name: "Nested link" }).focus()
      await page.keyboard.press("Escape")
      await nav
        .getByRole("link", { name: "Nested link" })
        .waitFor({ state: "hidden" })
      const viewport = collection.getByRole("region", { name: "Scroll" })
      assert.ok(await viewport.evaluate((e) => e.scrollHeight > e.clientHeight))
      const flow = collection.getByRole("navigation", { name: "Workflow" })
      await flow.getByRole("button", { name: "Next" }).click()
      await flow
        .locator('[aria-current="step"]')
        .filter({ hasText: "Step B" })
        .waitFor()
      const tree = collection.getByRole("tree", { name: "Files" })
      await tree.getByRole("treeitem", { name: "Child" }).click()
      await tree
        .getByRole("treeitem", { name: "Child", selected: true })
        .waitFor()
      const overlays = product.locator("[data-overlays]")
      await page.waitForFunction(() => globalThis.__overlayRefs?.length === 5)
      assert.deepEqual(
        (await page.evaluate(() => globalThis.__overlayRefs)).sort(),
        ["floating:DIV", "popover:DIV", "toast:DIV", "tooltip:DIV", "tour:DIV"],
      )
      const verifyOverlay = async (family, parts) => {
        for (const part of parts)
          assert.ok(
            (await overlays.locator(classFor(family, part)).count()) > 0,
            fw + " " + family + " " + part,
          )
      }
      await overlays
        .getByRole("button", { name: "Floating", exact: true })
        .click()
      await overlays.getByRole("dialog", { name: "Floating title" }).waitFor()
      await verifyOverlay("floating", [
        "trigger",
        "positioner",
        "content",
        "header",
        "dragTrigger",
        "title",
        "closeTrigger",
        "body",
        "hint",
      ])
      await overlays.locator(classFor("floating", "closeTrigger")).click()
      await overlays
        .getByRole("dialog", { name: "Floating title" })
        .waitFor({ state: "hidden" })
      const hover = overlays.getByRole("link", { name: "Hover profile" })
      await hover.focus()
      await overlays.locator(classFor("hover", "content")).waitFor()
      await verifyOverlay("hover", [
        "root",
        "trigger",
        "positioner",
        "content",
        "title",
        "description",
      ])
      await page.keyboard.press("Escape")
      await overlays
        .locator(classFor("hover", "content"))
        .waitFor({ state: "hidden" })
      await overlays.getByRole("button", { name: "Actions" }).click()
      await overlays.getByRole("menuitem", { name: "Action" }).waitFor()
      await verifyOverlay("menu", [
        "root",
        "trigger",
        "positioner",
        "content",
        "item",
      ])
      await overlays.getByRole("menuitem", { name: "Action" }).click()
      await overlays.getByRole("menu").waitFor({ state: "hidden" })
      await overlays.getByRole("button", { name: "Open popover" }).click()
      await overlays.getByRole("dialog", { name: "Popover title" }).waitFor()
      await verifyOverlay("popover", [
        "trigger",
        "positioner",
        "content",
        "title",
        "description",
        "closeTrigger",
        "body",
      ])
      await overlays.getByRole("textbox", { name: "Popover input" }).focus()
      await page.waitForFunction(
        () =>
          document.activeElement?.getAttribute("aria-label") ===
          "Popover input",
      )
      await page.waitForTimeout(150)
      await page.keyboard.press("Escape")
      await overlays
        .getByRole("dialog", { name: "Popover title" })
        .waitFor({ state: "hidden" })
      await overlays.getByRole("button", { name: "Notify" }).click()
      await overlays.getByText("Notification", { exact: true }).waitFor()
      await verifyOverlay("toast", [
        "region",
        "root",
        "title",
        "description",
        "closeTrigger",
        "body",
      ])
      await overlays.locator(classFor("toast", "closeTrigger")).click()
      await overlays.getByRole("button", { name: "Tooltip trigger" }).hover()
      await overlays.locator(classFor("tooltip", "content")).waitFor()
      await verifyOverlay("tooltip", ["trigger", "positioner", "content"])
      await page.keyboard.press("Escape")
      await overlays
        .locator(classFor("tooltip", "content"))
        .waitFor({ state: "hidden" })
      await overlays.getByRole("button", { name: "Start tour" }).click()
      await overlays
        .getByRole("dialog")
        .filter({ hasText: "Tour one" })
        .waitFor()
      await verifyOverlay("tour", [
        "trigger",
        "content",
        "header",
        "progress",
        "closeTrigger",
        "title",
        "description",
        "actions",
        "backTrigger",
        "nextTrigger",
      ])
      await overlays.locator(classFor("tour", "nextTrigger")).click()
      await overlays.getByText("Tour two", { exact: true }).waitFor()
      await overlays.locator(classFor("tour", "nextTrigger")).click()
      await overlays
        .getByRole("dialog")
        .filter({ hasText: "Tour two" })
        .waitFor({ state: "hidden" })
      const final = product.locator("[data-final]")
      await page.waitForFunction(() => globalThis.__finalRefs?.length === 2)
      assert.deepEqual(
        (await page.evaluate(() => globalThis.__finalRefs)).sort(),
        ["clipboard:DIV", "timer:DIV"],
      )
      for (const [family, parts] of Object.entries({
        clipboard: [
          "root",
          "label",
          "control",
          "input",
          "copyTrigger",
          "status",
        ],
        color: [
          "root",
          "label",
          "control",
          "input",
          "valueSwatch",
          "swatchGroup",
          "swatchTrigger",
        ],
        edit: [
          "root",
          "label",
          "area",
          "preview",
          "input",
          "control",
          "editTrigger",
          "submitTrigger",
          "cancelTrigger",
        ],
        qr: ["root", "frame", "pattern"],
        signature: [
          "root",
          "label",
          "hint",
          "control",
          "guide",
          "segment",
          "actions",
          "status",
          "clearTrigger",
        ],
        timer: ["root", "area", "control", "actionTrigger", "resetTrigger"],
      })) {
        for (const part of parts)
          assert.ok(
            (await final.locator(classFor(family, part)).count()) > 0,
            fw + " " + family + " " + part,
          )
      }
      const copy = final.getByRole("textbox", { name: "Copy value" })
      assert.equal(await copy.inputValue(), "Synthetic sample")
      assert.ok(await copy.evaluate((e) => e.readOnly))
      const color = final.getByRole("textbox", { name: "Color hex value" })
      const colorTrigger = final.locator(
        '[data-scope="color-picker"][data-part="trigger"]',
      )
      await colorTrigger.click()
      await color.waitFor()
      await final.getByRole("button", { name: "Select #445566" }).click()
      await page.waitForFunction(
        () =>
          document.querySelector(".consumer-slot-color-input")?.value ===
          "#445566",
      )
      await color.fill("#BAD")
      await color.press("Enter")
      assert.equal(await color.inputValue(), "#445566")
      await final.getByRole("button", { name: "OK", exact: true }).click()
      await color.waitFor({ state: "hidden" })
      await colorTrigger.click()
      assert.equal(await color.inputValue(), "#445566")
      await color.press("Escape")
      await color.waitFor({ state: "hidden" })
      await final
        .getByRole("button", { name: "Edit Editable", exact: true })
        .click()
      await final.getByRole("textbox", { name: "Editable" }).fill("After")
      await final
        .getByRole("button", { name: "Save Editable", exact: true })
        .click()
      await final
        .locator(classFor("edit", "preview"))
        .filter({ hasText: "After" })
        .waitFor()
      assert.equal(
        await final
          .getByRole("img", { name: "Sample QR" })
          .getAttribute("width"),
        "128",
      )
      const sig = final.locator(classFor("signature", "control"))
      await sig.scrollIntoViewIfNeeded()
      const bounds = await sig.boundingBox()
      await page.mouse.move(bounds.x + 15, bounds.y + 15)
      await page.mouse.down()
      await page.mouse.move(bounds.x + 55, bounds.y + 30, { steps: 5 })
      await page.mouse.up()
      await final.locator(classFor("signature", "segmentPath")).waitFor()
      await final.getByRole("button", { name: "Clear Drawing" }).click()
      await final
        .locator(classFor("signature", "segmentPath"))
        .waitFor({ state: "detached" })
      const timer = final.getByRole("group", { name: "Stopwatch" })
      await timer.getByRole("button", { name: "Start" }).click()
      await timer.getByRole("button", { name: "Pause" }).waitFor()
      await timer.getByRole("button", { name: "Pause" }).click()
      await timer.getByRole("button", { name: "Resume" }).waitFor()
      await timer.getByRole("button", { name: "Reset" }).click()
      await timer.getByRole("button", { name: "Start" }).waitFor()
      const form2 = product.locator("[data-form2]")
      await page.waitForFunction(() => globalThis.__expanded2Refs?.length === 2)
      assert.deepEqual(
        (await page.evaluate(() => globalThis.__expanded2Refs)).sort(),
        ["toggle:DIV", "toggles:DIV"],
      )
      await assertSlots(form2, "field", [
        "root",
        "label",
        "input",
        "description",
        "error",
      ])
      await assertSlots(form2, "label", ["root"])
      await assertSlots(form2, "fieldset", ["root", "legend", "description"])
      await assertSlots(form2, "upload", ["root", "label", "trigger", "status"])
      await assertSlots(form2, "toggle", ["root"])
      await assertSlots(form2, "toggles", ["root", "item"])
      await assertSlots(form2, "dynamic", [
        "root",
        "label",
        "control",
        "item",
        "itemPreview",
        "itemText",
        "itemDeleteTrigger",
        "input",
        "clearTrigger",
        "addTrigger",
        "count",
        "hint",
        "error",
      ])
      const field = form2.getByRole("textbox", { name: "用户名" })
      assert.equal(await field.inputValue(), "Alice")
      assert.equal(await field.getAttribute("aria-invalid"), "true")
      await field.fill("Bob")
      const external = form2.locator("#external-input")
      await form2.getByText("外部标签", { exact: true }).click()
      assert.equal(
        await external.evaluate((e) => e === document.activeElement),
        true,
      )
      assert.equal(
        await form2
          .locator(classFor("fieldset", "root"))
          .evaluate((e) => e.tagName),
        "FIELDSET",
      )
      assert.ok(
        await form2
          .locator(classFor("field", "root"))
          .evaluate((e) => e.classList.contains("rd-field")),
      )
      const toggle = form2.getByRole("button", { name: "固定" })
      await toggle.click()
      assert.equal(await toggle.getAttribute("aria-pressed"), "true")
      const toggle1 = form2.getByRole("button", { name: "个人空间" })
      await toggle1.click()
      assert.equal(await toggle1.getAttribute("aria-pressed"), "true")
      const upload = form2.locator(classFor("upload", "root"))
      assert.equal(await upload.getAttribute("role"), "group")
      await upload.locator("input[type=file]").setInputFiles({
        name: "note.txt",
        mimeType: "text/plain",
        buffer: Buffer.from("example"),
      })
      await upload.getByText("note.txt", { exact: true }).waitFor()
      await assertSlots(form2, "upload", [
        "itemGroup",
        "item",
        "itemName",
        "itemDeleteTrigger",
      ])
      await upload.getByRole("button", { name: /Remove/ }).click()
      assert.equal(
        await upload.getByText("note.txt", { exact: true }).count(),
        0,
      )
      const tagInput = form2.locator(classFor("dynamic", "input"))
      await tagInput.fill("beta")
      await form2.locator(classFor("dynamic", "addTrigger")).click()
      await form2.getByText("beta", { exact: true }).waitFor()
      const form2Data = await form2.evaluate((node) =>
        Object.fromEntries(new FormData(node)),
      )
      assert.equal(form2Data.username, "Bob")
      assert.equal(form2Data.external, "base")
      assert.deepEqual(JSON.parse(form2Data.tags), ["alpha", "beta"])
      assert.equal(await page.evaluate(() => globalThis.__readyRefs.length), 6)
      await boundary.getByRole("button", { name: "卸载边界" }).click()
      await boundary.waitFor({ state: "detached" })
      await page.waitForFunction(() => globalThis.__readyRefs?.length === 10)
      assert.deepEqual(
        await page.evaluate(() => globalThis.__readyRefs.slice(6)),
        [null, null, null, null],
      )
      await page.waitForFunction(() => globalThis.__nativeRefs?.length === 10)
      assert.deepEqual(
        await page.evaluate(() => globalThis.__nativeRefs.slice(6)),
        [null, null, null, null],
      )
      assert.equal(
        await page.evaluate(() =>
          Object.values(globalThis.__nativeNodes).every(
            (node) => !node.isConnected,
          ),
        ),
        true,
      )
      await page.waitForFunction(() => globalThis.__expandedRefs?.length === 6)
      assert.deepEqual(
        await page.evaluate(() => globalThis.__expandedRefs.slice(3)),
        [null, null, null],
      )
      await page.waitForFunction(() => globalThis.__finalRefs?.length === 4)
      assert.deepEqual(
        await page.evaluate(() => globalThis.__finalRefs.slice(2)),
        [null, null],
      )
      await page.waitForFunction(() => globalThis.__overlayRefs?.length === 10)
      assert.deepEqual(
        await page.evaluate(() => globalThis.__overlayRefs.slice(5)),
        [null, null, null, null, null],
      )
      await page.waitForFunction(
        () => globalThis.__collectionRefs?.length === 8,
      )
      assert.deepEqual(
        await page.evaluate(() => globalThis.__collectionRefs.slice(4)),
        [null, null, null, null],
      )
      await page.waitForFunction(() => globalThis.__layoutRefs?.length === 4)
      assert.deepEqual(
        await page.evaluate(() => globalThis.__layoutRefs.slice(2)),
        [null, null],
      )
      await page.waitForFunction(() => globalThis.__expanded2Refs?.length === 4)
      assert.deepEqual(
        await page.evaluate(() => globalThis.__expanded2Refs.slice(2)),
        [null, null],
      )
      assert.deepEqual(errors, [])
      console.log(
        "PASS " +
          fw +
          ": packed CSS, scope geometry, nested isolation, contrast, value preservation, dialog keyboard dismissal, mount-only defaults, controlled veto, pending option and native reset",
      )
    } finally {
      await page.close()
    }
  }
} finally {
  await browser?.close()
  if (server.listening) await new Promise((resolve) => server.close(resolve))
  await rm(dir, { recursive: true, force: true })
}
