import { validateAccessibleText } from "../../utils/accessible-text.js"
import type { ColorPickerProps } from "./types.js"

export function hex(value: string, showAlpha = false) {
  if (value === "") return ""
  if (value.length === 7 && /^#[0-9a-f]{6}$/i.test(value))
    return value.toUpperCase()
  if (showAlpha && value.length === 9 && /^#[0-9a-f]{8}$/i.test(value))
    return value.toUpperCase()
  return undefined
}

function requireHex(input: string, prop: string, showAlpha = false) {
  const parsed = typeof input === "string" ? hex(input, showAlpha) : undefined
  if (parsed === undefined || (parsed === "" && prop === "presets"))
    throw new TypeError(
      `Ready ColorPicker: ${prop} must be a valid hex color for the selected alpha mode.`,
    )
  return parsed
}

export function initialColor(defaultValue = "", showAlpha = false) {
  return requireHex(defaultValue, "defaultValue", showAlpha)
}

export function colorPickerModel(
  props: Omit<ColorPickerProps, "onValueChange">,
  local: string,
) {
  return {
    label: validateAccessibleText(props.label, "ColorPicker", "label"),
    color:
      props.value === undefined
        ? local
        : requireHex(props.value, "value", props.showAlpha),
    presets: [
      ...new Set(
        props.presets
          ?.map((value) => requireHex(value, "presets", props.showAlpha))
          .filter(Boolean),
      ),
    ],
  }
}

export function draftHex(input: string, current: string, showAlpha?: boolean) {
  return hex(input.trim(), showAlpha) || current
}

export function colorHex(
  value: { toString(format: "hex" | "hexa"): string },
  showAlpha?: boolean,
) {
  return value.toString(showAlpha ? "hexa" : "hex").toUpperCase()
}

/** Keep dismissal reliable even during the initial floating-position/layout frame. */
export function watchColorPickerOutside(
  input: HTMLInputElement,
  close: () => void,
) {
  const root = input.closest('[data-scope="color-picker"][data-part="root"]')
  if (!root) return () => {}
  const owner = input.ownerDocument
  function outside(event: Event) {
    if (!event.composedPath().includes(root!)) close()
  }
  owner.addEventListener("pointerdown", outside, true)
  return () => {
    owner.removeEventListener("pointerdown", outside, true)
  }
}

export function restoreColorPickerFocus(
  input: HTMLInputElement | undefined | null,
) {
  const root = input?.closest('[data-scope="color-picker"][data-part="root"]')
  const trigger = root?.querySelector<HTMLButtonElement>(
    '[data-part="trigger"]',
  )
  if (!root || !trigger) return
  requestAnimationFrame(() => {
    const owner = trigger.ownerDocument
    const focused = owner.activeElement
    if (
      trigger.isConnected &&
      !trigger.disabled &&
      (!focused || focused === owner.body || root.contains(focused))
    ) {
      trigger.focus({ preventScroll: true })
    }
  })
}
