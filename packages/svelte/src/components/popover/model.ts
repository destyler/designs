import { validateAccessibleText } from "../../utils/accessible-text.js"
import type { PopoverProps } from "./types.js"

export function popoverText(
  trigger: string,
  title: string | undefined,
  closeLabel = "Close",
  description?: string,
) {
  return {
    trigger: validateAccessibleText(trigger, "Popover", "trigger"),
    title:
      title === undefined
        ? undefined
        : validateAccessibleText(title, "Popover", "title"),
    closeLabel: validateAccessibleText(closeLabel, "Popover", "closeLabel"),
    description:
      typeof description === "string" && description.trim()
        ? description
        : undefined,
  }
}

export function popoverPositioning(
  placement: PopoverProps["placement"] = "bottom",
) {
  if (!/^(top|bottom|left|right)(-start|-end)?$/.test(placement))
    throw new Error("Ready Popover: invalid placement.")
  return { placement, gutter: 4, overflowPadding: 5 } as const
}

export function popoverWidth(width: number | undefined) {
  if (width === undefined) return undefined
  if (!Number.isFinite(width) || width <= 0)
    throw new RangeError("Ready Popover: width must be positive and finite.")
  return `min(${width}px, max(0px, var(--available-width, calc(100vw - 2rem))))`
}
