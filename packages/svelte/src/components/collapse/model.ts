import type { CollapseItem } from "./types.js"

export function collapseItems(items: readonly CollapseItem[]) {
  const values = new Set<string>()
  for (const item of items) {
    if (
      typeof item.value !== "string" ||
      !item.value ||
      /\s/.test(item.value) ||
      values.has(item.value)
    ) {
      throw new Error(
        "Ready Collapse: item values must be unique, nonempty and contain no whitespace.",
      )
    }
    if (typeof item.label !== "string" || !item.label.trim()) {
      throw new Error(
        "Ready Collapse: item labels must contain non-whitespace text.",
      )
    }
    values.add(item.value)
  }
  return values
}

export function collapseValue(
  known: ReadonlySet<string>,
  multiple?: boolean,
  requested?: readonly string[],
): string[] | undefined {
  if (requested === undefined) return
  if (!multiple && requested.length > 1) {
    throw new Error(
      "Ready Collapse: single-open mode accepts at most one expanded item.",
    )
  }
  if (
    new Set(requested).size !== requested.length ||
    requested.some((value) => !known.has(value))
  ) {
    throw new Error(
      "Ready Collapse: the expanded values must name distinct items.",
    )
  }
  return [...requested]
}
