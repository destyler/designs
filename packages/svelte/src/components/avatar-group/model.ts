import { validateAccessibleText } from "../../utils/accessible-text.js"
import type { AvatarGroupProps } from "./types.js"

export function resolveAvatarGroup({
  label = "Avatars",
  items,
  max,
}: AvatarGroupProps) {
  validateAccessibleText(label, "AvatarGroup", "label")
  if (max !== undefined && (!Number.isSafeInteger(max) || max < 1))
    throw new RangeError("Ready AvatarGroup: max must be a positive integer.")
  const ids = new Set<string>()
  for (const item of items) {
    validateAccessibleText(item.id, "AvatarGroup", "item.id")
    validateAccessibleText(item.alt, "AvatarGroup", "item.alt")
    if (ids.has(item.id))
      throw new Error("Ready AvatarGroup: item IDs must be unique.")
    ids.add(item.id)
  }
  return {
    label,
    visible: items.slice(0, max ?? items.length),
    hidden: items.slice(max ?? items.length),
    remaining: Math.max(0, items.length - (max ?? items.length)),
  }
}

export const avatarOverflowPositioning = {
  placement: "top" as const,
  gutter: 4,
  overflowPadding: 8,
}

/** The Kit tooltip supplies collision positioning and description association.
 * This policy also supports touch, retains keyboard focus and makes the
 * noninteractive list hoverable without turning it into a menu. */
export function attachAvatarOverflowPolicy(
  root: HTMLElement,
  update: (open: boolean) => void,
) {
  const trigger = root.querySelector<HTMLButtonElement>(
    '[data-scope="tooltip"][data-part="trigger"]',
  )
  const content = root.querySelector<HTMLElement>(
    '[data-scope="tooltip"][data-part="content"]',
  )
  if (!trigger || !content) return
  const doc = root.ownerDocument
  let showing = false
  let focused = false
  let overTrigger = false
  let overContent = false
  let tapped = false
  let dismissed = false
  let pointerType = ""
  let timer: ReturnType<typeof setTimeout> | undefined
  function cancel() {
    clearTimeout(timer)
    timer = undefined
  }
  function set(next: boolean) {
    if (showing === next) return
    showing = next
    update(next)
  }
  function reconcile() {
    const active = focused || overTrigger || overContent || tapped
    cancel()
    if (!active) dismissed = false
    if (dismissed) return
    if (active) set(true)
    else if (showing) timer = setTimeout(() => set(false), 250)
  }
  function dismiss() {
    cancel()
    tapped = false
    overContent = false
    dismissed = focused || overTrigger
    set(false)
  }
  const enterTrigger = (event: PointerEvent) => {
    if (event.pointerType === "touch") return
    overTrigger = true
    reconcile()
  }
  const leaveTrigger = () => {
    overTrigger = false
    reconcile()
  }
  const enterContent = (event: PointerEvent) => {
    if (!showing || event.pointerType === "touch") return
    overContent = true
    reconcile()
  }
  const leaveContent = () => {
    overContent = false
    reconcile()
  }
  const focus = () => {
    focused = trigger.matches(":focus-visible")
    reconcile()
  }
  const blur = () => {
    focused = false
    tapped = false
    reconcile()
  }
  const down = (event: PointerEvent) => {
    pointerType = event.pointerType
  }
  const click = (event: MouseEvent) => {
    if (event.detail === 0 || pointerType === "touch") {
      if (showing && tapped) dismiss()
      else {
        dismissed = false
        tapped = true
        reconcile()
      }
    }
  }
  const outside = (event: PointerEvent) => {
    if (
      showing &&
      tapped &&
      event.target instanceof Node &&
      !root.contains(event.target)
    )
      dismiss()
  }
  const escape = (event: KeyboardEvent) => {
    if (
      !showing ||
      event.key !== "Escape" ||
      event.isComposing ||
      event.defaultPrevented
    )
      return
    event.preventDefault()
    event.stopPropagation()
    dismiss()
  }
  trigger.addEventListener("pointerenter", enterTrigger)
  trigger.addEventListener("pointerleave", leaveTrigger)
  trigger.addEventListener("pointercancel", leaveTrigger)
  trigger.addEventListener("pointerdown", down)
  trigger.addEventListener("click", click)
  trigger.addEventListener("focus", focus)
  trigger.addEventListener("blur", blur)
  content.addEventListener("pointerenter", enterContent)
  content.addEventListener("pointerleave", leaveContent)
  content.addEventListener("pointercancel", leaveContent)
  doc.addEventListener("keydown", escape, true)
  doc.addEventListener("pointerdown", outside, true)
  return () => {
    cancel()
    trigger.removeEventListener("pointerenter", enterTrigger)
    trigger.removeEventListener("pointerleave", leaveTrigger)
    trigger.removeEventListener("pointercancel", leaveTrigger)
    trigger.removeEventListener("pointerdown", down)
    trigger.removeEventListener("click", click)
    trigger.removeEventListener("focus", focus)
    trigger.removeEventListener("blur", blur)
    content.removeEventListener("pointerenter", enterContent)
    content.removeEventListener("pointerleave", leaveContent)
    content.removeEventListener("pointercancel", leaveContent)
    doc.removeEventListener("keydown", escape, true)
    doc.removeEventListener("pointerdown", outside, true)
  }
}
