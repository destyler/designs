import assert from "node:assert/strict"
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import type { Browser } from "playwright"

const cases = [
  {
    family: "Field",
    role: "textbox",
    enabled: "Work email",
    disabled: "Disabled email",
    invalid: true,
  },
  {
    family: "Select",
    role: "combobox",
    enabled: "Workspace",
    disabled: "Disabled workspace",
    invalid: true,
  },
  {
    family: "Checkbox",
    role: "checkbox",
    enabled: "Enabled",
    disabled: "Disabled option",
    invalid: true,
  },
  {
    family: "Switch",
    role: "switch",
    enabled: "Notifications",
    disabled: "Disabled notifications",
    invalid: true,
  },
  {
    family: "RadioGroup",
    role: "radio",
    enabled: "Daily",
    disabled: "Weekly",
    invalid: false,
  },
  {
    family: "Slider",
    role: "slider",
    enabled: "Brightness",
    disabled: "Disabled brightness",
    invalid: false,
  },
  {
    family: "Tabs",
    role: "tab",
    enabled: "Overview",
    disabled: "Details",
    invalid: false,
  },
  {
    family: "Collapse",
    role: "button",
    enabled: "Introduction",
    disabled: "Setup",
    invalid: false,
  },
] as const

export async function runStateAudit(browser: Browser, origin: string) {
  const output = "artifacts/shadcn-state-audit"
  mkdirSync(output, { recursive: true })
  const results: Record<string, unknown>[] = []
  let failures = 0
  for (const width of [900, 360])
    for (const mode of ["light", "dark"]) {
      const context = await browser.newContext({
        viewport: { width, height: 680 },
        colorScheme: mode === "dark" ? "dark" : "light",
        hasTouch: width === 360,
      })
      try {
        for (const engine of ["upstream", "ready"])
          for (const spec of cases) {
            const page = await context.newPage()
            page.setDefaultTimeout(3500)
            const errors: string[] = []
            page.on("pageerror", (error) => errors.push(error.message))
            const prefix = [spec.family, width, mode, engine].join("-")
            const result: Record<string, unknown> = {
              family: spec.family,
              width,
              mode,
              engine,
            }
            try {
              await page.goto(origin + "/" + engine + "/")
              const section = page.locator('[data-audit="' + spec.family + '"]')
              await section.waitFor()
              await page.evaluate(
                ({ engine, mode, family }) => {
                  if (mode === "dark") {
                    if (engine === "upstream")
                      document.documentElement.classList.add("dark")
                    else document.documentElement.dataset.rdTheme = "dark"
                  }
                  document
                    .querySelectorAll<HTMLElement>("main > section")
                    .forEach((s) => {
                      if (s.dataset.audit !== family) s.style.display = "none"
                    })
                  document.querySelector("main")!.style.paddingTop = "80px"
                },
                { engine, mode, family: spec.family },
              )
              await page.evaluate(() => document.fonts.ready)
              const unnamedSource =
                engine === "upstream" &&
                ["Checkbox", "Switch", "RadioGroup", "Slider"].includes(
                  spec.family,
                )
              const candidates = section.getByRole(spec.role)
              if (unnamedSource) assert.equal(await candidates.count(), 2)
              const enabled = unnamedSource
                ? candidates.nth(0)
                : section.getByRole(spec.role, {
                    name: spec.enabled,
                    exact: true,
                  })
              const disabled = unnamedSource
                ? candidates.nth(1)
                : section.getByRole(spec.role, {
                    name: spec.disabled,
                    exact: true,
                  })
              assert.ok(
                await disabled.isDisabled(),
                spec.family + " disabled semantics",
              )
              if (spec.invalid)
                assert.equal(
                  await enabled.getAttribute("aria-invalid"),
                  "true",
                  spec.family + " invalid semantics",
                )
              if (spec.family === "Field")
                assert.equal(
                  await section
                    .getByRole("textbox", { name: "Read only email" })
                    .getAttribute("readonly"),
                  "",
                )
              await page.waitForTimeout(180)
              if (engine === "ready" && spec.invalid) {
                const visual = ["Checkbox", "Switch"].includes(spec.family)
                  ? section.locator('[data-part="control"]').first()
                  : enabled
                const style = await visual.evaluate((e) => ({
                  border: getComputedStyle(e).borderColor,
                  ring: getComputedStyle(e).boxShadow,
                }))
                assert.match(style.ring, /0px 0px 0px 3px/)
                assert.match(style.border, /oklch\([^)]*0\.(245|191)/)
                result.invalidStyle = style
              }
              await page.screenshot({
                path: join(output, prefix + "-default.png"),
                animations: "disabled",
              })
              await page.keyboard.press("Tab")
              assert.ok(
                await enabled.evaluate((e) => e === document.activeElement),
                spec.family + " keyboard focus",
              )
              await page.waitForTimeout(160)
              result.focus = await enabled.evaluate((e) => ({
                active: e === document.activeElement,
                focusVisible: e.matches(":focus-visible"),
                outline: getComputedStyle(e).outline,
                ring: getComputedStyle(e).boxShadow,
              }))
              await page.screenshot({
                path: join(output, prefix + "-focus.png"),
                animations: "disabled",
              })
              await page.keyboard.press("Tab")
              const disabledFocused = await disabled.evaluate(
                (e) => e === document.activeElement,
              )
              result.disabledFocused = disabledFocused
              if (
                engine === "upstream" &&
                spec.family === "Collapse" &&
                disabledFocused
              ) {
                // Base UI keeps aria-disabled Accordion triggers focusable.
                // They still must not activate.
                await page.keyboard.press("Space")
                await page.keyboard.press("Enter")
                assert.equal(
                  await disabled.getAttribute("aria-expanded"),
                  "false",
                )
              } else
                assert.equal(
                  disabledFocused,
                  false,
                  spec.family + " disabled skips keyboard focus",
                )
              result.disabled = await disabled.evaluate((e) => ({
                disabled:
                  e.hasAttribute("disabled") ||
                  e.getAttribute("aria-disabled") === "true",
                opacity: getComputedStyle(e).opacity,
                cursor: getComputedStyle(e).cursor,
              }))
              assert.deepEqual(errors, [])
            } catch (error) {
              result.problem = String(error)
              failures++
              await page
                .screenshot({
                  path: join(output, prefix + "-error.png"),
                  animations: "disabled",
                })
                .catch(() => {})
            } finally {
              results.push(result)
              writeFileSync(
                join(output, "results.json"),
                JSON.stringify(results, null, 2),
              )
              console.log(prefix, result.problem ?? "verified")
              await page.close()
            }
          }
      } finally {
        await context.close()
      }
    }
  assert.equal(failures, 0, "State audit failures; inspect " + output)
}
