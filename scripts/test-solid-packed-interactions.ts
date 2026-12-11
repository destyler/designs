/** Test compiled/package-installed Solid DOM, not source Storybook. */
import assert from "node:assert/strict"
import type { Page } from "playwright"

export const solidPackedCases = [
  "tooltip",
  "avatar",
  "clipboard",
  "floating-panel",
  "color-picker",
  "form-validity",
  "tour",
  "root-ref",
] as const

type Case = (typeof solidPackedCases)[number]

export async function checkSolidPackedInteraction(page: Page, test: Case) {
  const host = page.locator("[data-packed-solid]")
  await host.waitFor()
  if (test === "tooltip") {
    const trigger = host.getByRole("button", { name: "Packed hover help" })
    const tip = host
      .locator('[data-scope="tooltip"][data-part="content"]')
      .filter({ hasText: "Packed pointer tooltip" })
    await trigger.hover()
    await tip.waitFor({ state: "visible" })
    await page.keyboard.press("Escape")
    await tip.waitFor({ state: "hidden" })
  } else if (test === "avatar") {
    const avatar = host.getByRole("button", { name: "2 more people" })
    const tip = host.locator(".rd-avatar-group-overflow [data-part=content]")
    const keyboard = host.getByRole("button", { name: "Packed focus help" })
    const keyboardTip = host
      .locator('[data-scope="tooltip"][data-part="content"]')
      .filter({ hasText: "Packed keyboard tooltip" })
    await avatar.hover()
    await tip.waitFor({ state: "visible" })
    for (let i = 0; i < 16; ++i) {
      if (await keyboard.evaluate((node) => node === document.activeElement))
        break
      await page.keyboard.press("Tab")
    }
    await keyboardTip.waitFor({ state: "visible" })
    assert.ok(await tip.isVisible(), "Both installed-package tooltips visible")
    await page.keyboard.press("Escape")
    await keyboardTip.waitFor({ state: "hidden" })
    assert.ok(await tip.isVisible(), "Focused tooltip owns first Escape")
    await page.keyboard.press("Escape")
    await tip.waitFor({ state: "hidden" })
    assert.ok(
      await keyboard.evaluate((node) => node === document.activeElement),
      "Escape preserves keyboard focus",
    )
  } else if (test === "clipboard") {
    await page
      .context()
      .grantPermissions(["clipboard-read", "clipboard-write"], {
        origin: new URL(page.url()).origin,
      })
    await host.getByRole("button", { name: "Copy", exact: true }).click()
    await host.getByText("Copied to clipboard", { exact: true }).waitFor()
    assert.equal(
      await page.evaluate(() => navigator.clipboard.readText()),
      "packed-solid-copy",
    )
  } else if (test === "color-picker") {
    const trigger = host.locator(
      '[data-scope="color-picker"][data-part="trigger"]',
    )
    const panel = host.getByRole("dialog", { name: "Packed color color panel" })
    await trigger.click()
    const input = host.getByRole("textbox", { name: "Packed color hex value" })
    await input.fill("#123456")
    await host.locator('[data-rd-slot="color-picker-confirm-trigger"]').click()
    await page.waitForFunction(
      () =>
        document.querySelector("[data-packed-color]")?.textContent ===
        "#123456",
    )
    await panel.waitFor({ state: "hidden" })
    await trigger.click()
    assert.equal(await input.inputValue(), "#123456")
    await input.fill("#ABCDEF")
    await page.getByRole("button", { name: "Clear packed errors" }).click()
    await panel.waitFor({ state: "hidden" })
    assert.equal(
      await host.locator("[data-packed-color]").textContent(),
      "#123456",
    )
  } else if (test === "form-validity") {
    const inputs = [
      host.locator('[data-scope="number-input"][data-part="input"]'),
      host.locator('input[role="switch"]'),
    ]
    for (const input of inputs) {
      assert.equal(
        await input.evaluate(
          (element: HTMLInputElement) => element.validity.customError,
        ),
        true,
      )
      assert.equal(
        await input.evaluate(
          (element: HTMLInputElement) => element.validationMessage,
        ),
        "Packed error",
      )
    }
    await host.getByRole("button", { name: "Clear packed errors" }).click()
    for (const input of inputs) {
      assert.equal(
        await input.evaluate(
          (element: HTMLInputElement) => element.validity.customError,
        ),
        false,
      )
    }
  } else if (test === "tour") {
    const trigger = host.getByRole("button", { name: "Packed tour" })
    await trigger.click()
    const dialog = host.locator("dialog[open]")
    await dialog.waitFor({ state: "visible" })
    await dialog.getByRole("button", { name: "Finish" }).click()
    await page.waitForFunction(
      () =>
        document.querySelector("[data-packed-tour]")?.textContent ===
        "finished",
    )
    await dialog.waitFor({ state: "hidden" })
    await trigger.and(page.locator(":focus")).waitFor()
  } else if (test === "root-ref") {
    assert.equal(await host.locator("[data-packed-ref]").textContent(), "DIV")
    await host
      .getByRole("button", { name: "Unmount packed breadcrumb" })
      .click()
    assert.equal(await host.locator("[data-packed-ref]").textContent(), "null")
  } else {
    await page.setViewportSize({ width: 240, height: 300 })
    const trigger = host.getByRole("button", { name: "Packed open notes" })
    await trigger.click()
    const panel = host.locator(
      '[data-scope="floating-panel"][data-part="content"]',
    )
    await panel.waitFor({ state: "visible" })
    await panel.and(page.locator(":focus")).waitFor()
    await page.waitForTimeout(300)
    const box = await panel.boundingBox()
    assert.ok(box)
    assert.ok(
      Math.abs(box.width - 224) <= 1,
      "Native rectangle follows viewport",
    )
    assert.ok(box.x >= -1 && box.x + box.width <= 241)
    await page.keyboard.press("ArrowRight")
    await page.waitForTimeout(50)
    const moved = await panel.boundingBox()
    assert.ok(moved && moved.x >= 0 && moved.x + moved.width <= 241)
    await page.keyboard.press("Escape")
    await panel.waitFor({ state: "hidden" })
    await trigger.and(page.locator(":focus")).waitFor()
  }
}
