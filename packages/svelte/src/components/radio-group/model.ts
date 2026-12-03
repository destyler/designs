import { validateAccessibleText } from "../../utils/accessible-text.js"
import type { RadioGroupItem } from "./types.js"

export function validateRadioGroup(
  label: string,
  items: readonly RadioGroupItem[],
) {
  validateAccessibleText(label, "RadioGroup", "label")
  const seen = new Set<string>()
  for (const item of items) {
    if (
      typeof item.value !== "string" ||
      !item.value ||
      /\s/.test(item.value)
    ) {
      throw new Error(
        "Ready RadioGroup: item values must be nonempty and contain no whitespace.",
      )
    }
    if (seen.has(item.value))
      throw new Error("Ready RadioGroup: item values must be unique.")
    seen.add(item.value)
    validateAccessibleText(item.label, "RadioGroup", "item labels")
  }
  return items
}

/** Keep item/input/control/label namespaces disjoint even for values like "input:daily". */
export function radioItemIds(id: string) {
  const prefix = `rd-radio:${id}`
  return {
    item: (value: string) => `${prefix}:item:${value}`,
    itemLabel: (value: string) => `${prefix}:label:${value}`,
    itemControl: (value: string) => `${prefix}:control:${value}`,
    itemHiddenInput: (value: string) => `${prefix}:input:${value}`,
  }
}
