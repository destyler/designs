import { validateAccessibleText } from "../../utils/accessible-text.js"
import type { AvatarGroupProps } from "./types.js"

export function resolveAvatarGroup({ label = "Avatars", items, max }: AvatarGroupProps) {
  validateAccessibleText(label, "AvatarGroup", "label")
  if (max !== undefined && (!Number.isSafeInteger(max) || max < 1))
    throw new RangeError("Ready AvatarGroup: max must be a positive integer.")
  const ids = new Set<string>()
  for (const item of items) {
    validateAccessibleText(item.id, "AvatarGroup", "item.id")
    validateAccessibleText(item.alt, "AvatarGroup", "item.alt")
    if (ids.has(item.id)) throw new Error("Ready AvatarGroup: item IDs must be unique.")
    ids.add(item.id)
  }
  return { label, visible: items.slice(0, max ?? items.length), remaining: Math.max(0, items.length - (max ?? items.length)) }
}
