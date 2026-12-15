/** Actual Storybook and the pinned upstream controls: overflow tooltip and OTP entry policy. */
import assert from "node:assert/strict"
import { createHash } from "node:crypto"
import { execFileSync } from "node:child_process"
import { existsSync } from "node:fs"
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { createServer } from "node:http"
import type { AddressInfo } from "node:net"
import { extname, resolve, sep } from "node:path"
import { chromium, type Page, type Locator } from "playwright"

const storybook = resolve(process.env.STORYBOOK_DIR ?? "artifacts/storybook")
const output = resolve("artifacts/avatar-otp-behavior")
await mkdir(output, { recursive: true })
const upstream = resolve("artifacts/element-plus-reference/package")
const source = JSON.parse(
  await readFile("packages/presets/element-plus/UPSTREAM.json", "utf8"),
)
const upstreamRoot = resolve("artifacts/element-plus-reference")
if (!process.argv.includes("--skip-upstream")) {
  await mkdir(upstreamRoot, { recursive: true })
  const archive = resolve(
    upstreamRoot,
    "element-plus-" + source.version + ".tgz",
  )
  if (!existsSync(archive))
    execFileSync(
      "npm",
      [
        "pack",
        "element-plus@" + source.version,
        "--ignore-scripts",
        "--pack-destination",
        upstreamRoot,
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
    upstreamRoot,
    "package/dist/index.full.min.js",
    "package/dist/index.css",
    "package/theme-chalk/dark/css-vars.css",
  ])
}
const routeMode = process.argv.includes("--route")
const mime: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
}
const upstreamHtml = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><link rel="stylesheet" href="/upstream.css"><link rel="stylesheet" href="/upstream-dark.css"><div id="app" style="margin:120px;font-family:Arial,sans-serif"></div><script src="/vue.js"></script><script src="/upstream.js"></script><script>
const {h,createApp} = Vue; const E = ElementPlus;
const names = ['Ada Lovelace','Grace Hopper','Katherine Johnson','Alan Turing','Margaret Hamilton']
const initials = ['AL','GH','KJ','AT','MH'];
window.mountAvatar = () => createApp({setup(){return ()=>h(E.ElAvatarGroup,{collapseAvatars:true,maxCollapseAvatars:2,collapseAvatarsTooltip:true},()=>names.map((name,i)=>h(E.ElAvatar,{'aria-label':name},()=>initials[i])))}}).use(E).mount('#app')
window.mountOtp = () => createApp({setup(){return ()=>h(E.ElInputOtp,{modelValue:'123',length:6,inputmode:'numeric',validator:v=>/^\\d?$/.test(v)})}}).use(E).mount('#app')
</script>`
const paths: Record<string, string> = {
  "/vue.js": resolve("node_modules/vue/dist/vue.global.prod.js"),
  "/upstream.js": resolve(upstream, "dist/index.full.min.js"),
  "/upstream.css": resolve(upstream, "dist/index.css"),
  "/upstream-dark.css": resolve(upstream, "theme-chalk/dark/css-vars.css"),
}
async function asset(url: string) {
  const pathname = new URL(url, "http://127.0.0.1").pathname
  if (pathname === "/upstream")
    return { body: upstreamHtml, contentType: mime[".html"] }
  const path = paths[pathname] ?? resolve(storybook, "." + pathname)
  if (!paths[pathname] && !path.startsWith(storybook + sep))
    throw new Error("Invalid path")
  return {
    body: await readFile(path),
    contentType: mime[extname(path)] ?? "application/octet-stream",
  }
}
const server = createServer(async (req, res) => {
  try {
    const { body, contentType } = await asset(req.url ?? "/")
    res.writeHead(200, { "Content-Type": contentType }).end(body)
  } catch {
    res.writeHead(404).end()
  }
})
if (!routeMode)
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done))
const origin =
  "http://127.0.0.1:" +
  (routeMode ? 8765 : (server.address() as AddressInfo).port)
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
})
const errors: string[] = []
const results: string[] = []
let referenceAvatar:
  | { countWidth: number; countHeight: number; width: number; height: number }
  | undefined
async function pageFor(path: string, width = 320, touch = false) {
  const page = await browser.newPage({
    viewport: { width, height: 420 },
    hasTouch: touch,
  })
  page.on("pageerror", (error) => errors.push(path + ": " + error.message))
  if (routeMode)
    await page.route(origin + "/**", async (route) => {
      try {
        await route.fulfill({
          status: 200,
          ...(await asset(route.request().url())),
        })
      } catch {
        await route.abort()
      }
    })
  await page.goto(origin + path)
  return page
}
async function story(
  framework: string,
  preset: string,
  id: string,
  theme = "light",
  touch = false,
) {
  const page = await pageFor(
    `/iframe.html?id=${framework}-${id}&viewMode=story&globals=readyPreset:${preset};readyTheme:${theme}`,
    320,
    touch,
  )
  await page
    .locator('[data-ready-story][data-status="ready"] [data-rd-recipe]')
    .first()
    .waitFor()
  return page
}
async function animationSettled(node: Locator) {
  await node.waitFor({ state: "visible" })
  await node.evaluate(async (element) => {
    await new Promise<void>((done) =>
      requestAnimationFrame(() => requestAnimationFrame(() => done())),
    )
    await Promise.allSettled(
      element
        .getAnimations()
        .filter((a) => a.effect?.getComputedTiming().iterations !== Infinity)
        .map((a) => a.finished),
    )
  })
}
async function fields(page: Page) {
  return page.locator('[data-scope="otp-input"][data-part="input"]')
}
async function values(inputs: Locator) {
  return inputs.evaluateAll((nodes) =>
    nodes.map((x) => (x as HTMLInputElement).value),
  )
}
async function expectValues(inputs: Locator, expected: string[]) {
  await inputs.first().evaluate(
    (node, expected) =>
      new Promise<void>((done, fail) => {
        const start = performance.now()
        function check() {
          const actual = Array.from(
            node
              .closest('[role="group"]')!
              .querySelectorAll<HTMLInputElement>('[data-part="input"]'),
          ).map((x) => x.value)
          if (JSON.stringify(actual) === JSON.stringify(expected)) done()
          else if (performance.now() - start > 2000)
            fail(
              new Error(
                "OTP mismatch " +
                  JSON.stringify(actual) +
                  " vs " +
                  JSON.stringify(expected),
              ),
            )
          else requestAnimationFrame(check)
        }
        check()
      }),
    expected,
  )
}
async function expectFocus(node: Locator) {
  await node.evaluate(
    (element) =>
      new Promise<void>((done, fail) => {
        const start = performance.now()
        function check() {
          if (document.activeElement === element) done()
          else if (performance.now() - start > 1500)
            fail(new Error("Focus mismatch"))
          else requestAnimationFrame(check)
        }
        check()
      }),
  )
}
try {
  if (!process.argv.includes("--skip-upstream")) {
    const page = await pageFor("/upstream", 600)
    try {
      await page.evaluate(() =>
        (window as unknown as { mountAvatar: () => void }).mountAvatar(),
      )
      const visible = page.locator(".el-avatar-group > .el-avatar")
      assert.equal(await visible.count(), 3)
      await visible.last().hover()
      const panel = page.locator(".el-avatar-group__collapse-avatars")
      await animationSettled(panel.locator(".."))
      assert.equal(await panel.locator(".el-avatar").count(), 3)
      const gap = await panel
        .locator(".el-avatar")
        .evaluateAll(
          (nodes) =>
            nodes[1].getBoundingClientRect().left -
            nodes[0].getBoundingClientRect().right,
        )
      assert.ok(Math.abs(gap - 4) < 1, "upstream hidden avatars 4px gap")
      const countBounds = await visible.last().boundingBox()
      const popupBounds = await panel.locator("..").boundingBox()
      assert.ok(countBounds && popupBounds)
      referenceAvatar = {
        countWidth: countBounds.width,
        countHeight: countBounds.height,
        width: popupBounds.width,
        height: popupBounds.height,
      }
      await page.screenshot({
        path: resolve(output, "upstream-avatar-light.png"),
      })
      console.log("upstream avatar geometry", referenceAvatar)
      results.push("upstream/avatar-overflow")
    } finally {
      await page.close()
    }
    const otp = await pageFor("/upstream", 600)
    try {
      await otp.evaluate(() =>
        (window as unknown as { mountOtp: () => void }).mountOtp(),
      )
      const inputs = otp.locator(".el-input-otp input")
      await inputs.nth(1).click()
      await otp.waitForTimeout(50)
      await otp.keyboard.press("Delete")
      assert.deepEqual(await values(inputs), ["1", "", "3", "", "", ""])
      await inputs.nth(2).click()
      await otp.waitForTimeout(50)
      await otp.keyboard.insertText("8")
      assert.deepEqual(await values(inputs), ["1", "8", "3", "", "", ""])
      assert.equal(
        await inputs.nth(2).evaluate((node) => node === document.activeElement),
        true,
      )
      results.push("upstream/otp-earlier-gap")
    } finally {
      await otp.close()
    }
  }
  for (const framework of ["react", "vue", "solid", "svelte"]) {
    if (
      process.argv.some((arg) => arg.startsWith("--framework=")) &&
      !process.argv.includes("--framework=" + framework)
    )
      continue
    for (const preset of ["element-plus", "shadcn"]) {
      if (
        process.argv.some((arg) => arg.startsWith("--preset=")) &&
        !process.argv.includes("--preset=" + preset)
      )
        continue
      const key = framework + "/" + preset
      if (!process.argv.includes("--otp-only")) {
        for (const theme of ["light", "dark"]) {
          const page = await story(
            framework,
            preset,
            "avatargroup--overflow-tooltip",
            theme,
          )
          try {
            const group = page.getByRole("group", { name: "Design team" })
            const count = group.getByRole("button", { name: "3 more people" })
            const tooltip = group.locator(
              '[data-scope="tooltip"][data-part="content"]',
            )
            await tooltip.waitFor({ state: "hidden" })
            assert.equal(await group.getByRole("img").count(), 2)
            await count.hover()
            await animationSettled(tooltip)
            assert.equal(await tooltip.getByRole("img").count(), 3)
            for (const name of [
              "Katherine Johnson",
              "Alan Turing",
              "Margaret Hamilton",
            ])
              assert.equal(await tooltip.getByRole("img", { name }).count(), 1)
            const bounds = await tooltip.boundingBox()
            const countBounds = await count.boundingBox()
            assert.ok(countBounds)
            if (preset === "element-plus" && referenceAvatar && bounds) {
              assert.ok(
                Math.abs(countBounds.width - referenceAvatar.countWidth) <= 2,
                key + ": count width differs",
              )
              assert.ok(
                Math.abs(countBounds.height - referenceAvatar.countHeight) <= 2,
                key + ": count height differs",
              )
              assert.ok(
                Math.abs(bounds.width - referenceAvatar.width) <= 2,
                key +
                  ": tooltip width differs " +
                  JSON.stringify([bounds.width, referenceAvatar.width]),
              )
              assert.ok(
                Math.abs(bounds.height - referenceAvatar.height) <= 2,
                key +
                  ": tooltip height differs " +
                  JSON.stringify([bounds.height, referenceAvatar.height]),
              )
            }
            await page.screenshot({
              path: resolve(
                output,
                key.replace("/", "-") + "-" + theme + ".png",
              ),
            })
            assert.ok(
              bounds &&
                bounds.x >= 0 &&
                bounds.x + bounds.width <= 321 &&
                bounds.y >= 0 &&
                bounds.y + bounds.height <= 421,
              key + ": tooltip outside viewport",
            )
            assert.equal(
              await count.getAttribute("aria-describedby"),
              await tooltip.getAttribute("id"),
            )
            const gap = await tooltip
              .getByRole("img")
              .evaluateAll(
                (nodes) =>
                  nodes[1].getBoundingClientRect().left -
                  nodes[0].getBoundingClientRect().right,
              )
            assert.ok(Math.abs(gap - 4) < 1, key + ": hidden avatar gap")
            await tooltip.hover()
            await page.waitForTimeout(300)
            assert.equal(await tooltip.isVisible(), true)
            await page.mouse.move(3, 3)
            await tooltip.waitFor({ state: "hidden" })
            await count.focus()
            await animationSettled(tooltip)
            await page.keyboard.press("Escape")
            await tooltip.waitFor({ state: "hidden" })
            await expectFocus(count)
            results.push(key + "/avatar-" + theme)
          } finally {
            await page.close()
          }
        }
        const compact = await story(framework, preset, "avatargroup--compact")
        try {
          const group = compact.getByRole("group", { name: "Design team" })
          assert.equal(
            await group.getByRole("img", { name: "3 more people" }).count(),
            1,
          )
          assert.equal(await group.getByRole("button").count(), 0)
          assert.equal(await group.getByRole("tooltip").count(), 0)
          results.push(key + "/avatar-default-static")
        } finally {
          await compact.close()
        }
        const touch = await story(
          framework,
          preset,
          "avatargroup--overflow-tooltip",
          "light",
          true,
        )
        try {
          const count = touch.getByRole("button", { name: "3 more people" })
          const tooltip = touch.locator(
            '[data-scope="tooltip"][data-part="content"]',
          )
          await count.tap()
          await animationSettled(tooltip)
          await count.tap()
          await tooltip.waitFor({ state: "hidden" })
          results.push(key + "/avatar-touch")
        } finally {
          await touch.close()
        }
      }
      if (!process.argv.includes("--avatar-only")) {
        for (const [variant, controlled, positional] of [
          ["first-empty", false, false],
          ["first-empty-controlled", true, false],
          ["positional-gap", false, true],
        ] as const) {
          const page = await story(framework, preset, "otpinput--" + variant)
          try {
            const inputs = await fields(page)
            await expectValues(inputs, ["1", "", "3", "", "", ""])
            await inputs.nth(2).click()
            if (!controlled && !positional) {
              await inputs.nth(2).evaluate((node) =>
                node.dispatchEvent(
                  new InputEvent("beforeinput", {
                    data: "8",
                    inputType: "insertCompositionText",
                    isComposing: true,
                    bubbles: true,
                    cancelable: true,
                  }),
                ),
              )
              await expectValues(inputs, ["1", "", "3", "", "", ""])
            }
            await page.keyboard.insertText("8")
            const expected = controlled
              ? ["1", "", "3", "", "", ""]
              : positional
                ? ["1", "", "8", "", "", ""]
                : ["1", "8", "3", "", "", ""]
            await expectValues(inputs, expected)
            if (!positional) await expectFocus(inputs.nth(2))
            await page.keyboard.insertText("x")
            await expectValues(inputs, expected)
            if (controlled) {
              await inputs.nth(3).click()
              await inputs.nth(3).evaluate((node) => {
                const data = new DataTransfer()
                data.setData("text/plain", "45")
                node.dispatchEvent(
                  new ClipboardEvent("paste", {
                    clipboardData: data,
                    bubbles: true,
                    cancelable: true,
                  }),
                )
              })
              await expectValues(inputs, expected)
            }
            if (!controlled && !positional) {
              // A filled cell remains directly editable when there is no earlier gap.
              await inputs.nth(1).click()
              await page.keyboard.insertText("9")
              await expectValues(inputs, ["1", "9", "3", "", "", ""])
            }
            results.push(key + "/otp-" + variant)
          } finally {
            await page.close()
          }
        }
        const paste = await story(framework, preset, "otpinput--first-empty")
        try {
          const inputs = await fields(paste)
          await inputs.nth(3).click()
          await inputs.nth(3).evaluate((node) => {
            const data = new DataTransfer()
            data.setData("text/plain", "4x5")
            node.dispatchEvent(
              new ClipboardEvent("paste", {
                clipboardData: data,
                bubbles: true,
                cancelable: true,
              }),
            )
          })
          await expectValues(inputs, ["1", "", "3", "", "", ""])
          await inputs.nth(3).evaluate((node) => {
            const data = new DataTransfer()
            data.setData("text/plain", "45")
            node.dispatchEvent(
              new ClipboardEvent("paste", {
                clipboardData: data,
                bubbles: true,
                cancelable: true,
              }),
            )
          })
          await expectValues(inputs, ["1", "4", "5", "", "", ""])
          await expectFocus(inputs.nth(3))
          results.push(key + "/otp-paste-gap")
        } finally {
          await paste.close()
        }
      }
      console.log(key, "avatar/otp behavior passed")
    }
  }
  assert.deepEqual(errors, [])
  await writeFile(
    resolve(output, "results.json"),
    JSON.stringify(results, null, 2),
  )
  console.log(
    "AvatarGroup and OTPInput behavior checks passed:",
    results.length,
  )
} finally {
  await browser.close()
  if (server.listening)
    await new Promise<void>((done) => server.close(() => done()))
}
