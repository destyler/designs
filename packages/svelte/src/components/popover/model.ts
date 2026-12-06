import { validateAccessibleText } from "../../utils/accessible-text.js"

export function popoverText(
  trigger: string,
  title: string,
  closeLabel = "Close",
  description?: string,
) {
  return {
    trigger: validateAccessibleText(trigger, "Popover", "trigger"),
    title: validateAccessibleText(title, "Popover", "title"),
    closeLabel: validateAccessibleText(closeLabel, "Popover", "closeLabel"),
    description:
      typeof description === "string" && description.trim()
        ? description
        : undefined,
  }
}

export const popoverPositioning = {
  placement: "bottom",
  gutter: 4,
  overflowPadding: 5,
} as const
