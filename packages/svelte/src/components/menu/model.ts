import { validateAccessibleText } from "../../utils/accessible-text.js"
import type { MenuItem } from "./types.js"

export function prepareMenu(
  trigger: string,
  items: readonly MenuItem[],
  id: string,
) {
  validateAccessibleText(trigger, "Menu", "trigger")
  const values = new Set<string>()
  return items.map((item) => {
    validateAccessibleText(item.label, "Menu", "item label")
    if (
      typeof item.value !== "string" ||
      !item.value.trim() ||
      values.has(item.value)
    ) {
      throw new Error("Ready Menu: item values must be nonblank and unique.")
    }
    values.add(item.value)
    // Primitive values are literal DOM IDs used by aria-activedescendant.
    // Scope them to the instance, and keep the callback's public values intact.
    const key = item.value
      .split("")
      .map((character) => character.charCodeAt(0).toString(16))
      .join("-")
    return { ...item, id: `rd-menu:${id}:item:${key}` }
  })
}

export function emitMenuSelection(
  items: ReturnType<typeof prepareMenu>,
  id: string,
  notify?: (value: string) => void,
) {
  const item = items.find((entry) => entry.id === id)
  if (item && !item.disabled) notify?.(item.value)
}

export const menuPosition = { placement: "bottom-start", gutter: 4 } as const

type MenuActions = { open: boolean; setHighlightedValue: (id: string) => void }

type ClickInput = Pick<
  MouseEvent,
  "target" | "currentTarget" | "button" | "defaultPrevented" | "stopPropagation"
>

/** Match AT/programmatic click to its actual action when there was no preceding pointerdown. */
export function matchMenuClick(event: ClickInput, api: MenuActions) {
  if (!api.open || event.defaultPrevented || !(event.target instanceof Element))
    return
  const item = event.target.closest<HTMLElement>(
    '[data-scope="menu"][data-part="item"]',
  )
  if (
    !item ||
    !(event.currentTarget instanceof Element) ||
    !event.currentTarget.contains(item)
  )
    return
  if (item.hasAttribute("data-disabled") || event.button !== 0) {
    event.stopPropagation()
    return
  }
  if (item.id) api.setHighlightedValue(item.id)
}

/** A flat action menu is nonmodal: leave native Tab order intact. */
export function allowMenuTab(
  event: Pick<KeyboardEvent, "key" | "target" | "stopPropagation">,
) {
  if (
    event.key === "Tab" &&
    event.target instanceof Element &&
    event.target.matches('[data-scope="menu"][data-part="content"]')
  ) {
    event.stopPropagation()
  }
}

export function preserveMenuOutsideFocus(
  event: Pick<Event, "currentTarget"> & { detail: { originalEvent: Event } },
) {
  const next = event.detail.originalEvent.target
  const content = event.currentTarget
  if (!(next instanceof HTMLElement) || !(content instanceof HTMLElement))
    return
  const doc = content.ownerDocument
  const trigger = doc.getElementById(
    content.getAttribute("aria-labelledby") ?? "",
  )
  if (doc.activeElement !== next || !trigger) return
  // The primitive schedules trigger focus on close, even for focus-out.
  // Preserve the chosen destination without changing Escape's focus return.
  queueMicrotask(() =>
    queueMicrotask(() => {
      if (next.isConnected && doc.activeElement === trigger)
        next.focus({ preventScroll: true })
    }),
  )
}

type HoverMenuActions = { open: boolean; setOpen: (open: boolean) => void }
type PointerInput = Pick<
  PointerEvent,
  "pointerType" | "currentTarget" | "target"
>
type HoverClick = Pick<
  MouseEvent,
  "target" | "currentTarget" | "detail" | "preventDefault"
> & { pointerType?: string }
type OutsideFocus = Pick<Event, "preventDefault"> & {
  detail: { originalEvent: Event }
}

/** Delayed mouse hover is opt-in, independent of the visual preset. */
export function createMenuHoverIntent() {
  let mode: "click" | "hover" = "click"
  let root: HTMLElement | null = null
  let timer: ReturnType<typeof setTimeout> | undefined
  let pointerInside = false
  let hoverOnly = false
  let pointerSelection = false
  let pointerType = ""
  let restore:
    | { target: Element | null; part: "content" | "trigger" }
    | undefined
  function cancel() {
    if (timer !== undefined) clearTimeout(timer)
    timer = undefined
  }
  function keyboard() {
    cancel()
    hoverOnly = false
    pointerSelection = false
    restore = undefined
  }
  return {
    mode(next: "click" | "hover" | undefined) {
      if (mode === (next ?? "click")) return
      mode = next ?? "click"
      keyboard()
      pointerInside = false
    },
    enter(event: PointerInput, api: HoverMenuActions) {
      if (mode !== "hover" || event.pointerType !== "mouse") return
      if (!(event.currentTarget instanceof HTMLElement)) return
      root = event.currentTarget
      pointerInside = true
      cancel()
      if (
        api.open ||
        root.querySelector<HTMLButtonElement>('[data-part="trigger"]')?.disabled
      )
        return
      timer = setTimeout(() => {
        if (!pointerInside || !root?.isConnected) return
        hoverOnly = true
        restore = { target: root.ownerDocument.activeElement, part: "content" }
        api.setOpen(true)
      }, 150)
    },
    leave(event: PointerInput, api: HoverMenuActions) {
      if (mode !== "hover" || event.pointerType !== "mouse") return
      pointerInside = false
      cancel()
      if (!api.open) return
      timer = setTimeout(() => {
        if (
          pointerInside ||
          !root?.isConnected ||
          root.contains(root.ownerDocument.activeElement)
        )
          return
        api.setOpen(false)
      }, 150)
    },
    pointerDown(event: PointerInput) {
      pointerType = event.pointerType
      if (mode !== "hover" || !(event.target instanceof Element)) return
      const item = event.target.closest('[data-scope="menu"][data-part="item"]')
      // Pointer selection is intentional interaction, not passive hover.
      // Let the primitive return focus to its trigger after an enabled action.
      if (item && item.getAttribute("aria-disabled") !== "true") keyboard()
    },
    click(event: HoverClick) {
      if (mode !== "hover") return
      if (!(event.target instanceof Element)) return
      const mouse =
        event.detail > 0 && (event.pointerType || pointerType) === "mouse"
      if (
        mouse &&
        event.target.closest('[data-scope="menu"][data-part="trigger"]')
      ) {
        // Hover mode does not toggle on mouse click; keyboard/touch still do.
        event.preventDefault()
        return
      }
      if (!mouse) keyboard()
      else {
        const item = event.target.closest(
          '[data-scope="menu"][data-part="item"]',
        )
        pointerSelection =
          !!item && item.getAttribute("aria-disabled") !== "true"
      }
    },
    keyboard,
    /** The primitive focuses on open/close. Mouse hover must not steal ambient focus. */
    focus(event: Pick<FocusEvent, "target">) {
      if (
        mode !== "hover" ||
        !restore ||
        !(event.target instanceof HTMLElement)
      )
        return
      const node = event.target
      if (!node.matches(`[data-scope="menu"][data-part="${restore.part}"]`))
        return
      const target = restore.target
      const returnFocus = () => {
        if (target === node || !node.isConnected) return
        if (
          target instanceof HTMLElement &&
          target.isConnected &&
          target !== node.ownerDocument.body
        ) {
          target.focus({ preventScroll: true })
        } else node.blur()
      }
      if (restore.part === "trigger") {
        // Avoid reentrant machine focus/blur transitions on close. The
        // primitive can enqueue trigger focus multiple times in one turn.
        restore = undefined
        queueMicrotask(() =>
          queueMicrotask(() => {
            if (node.ownerDocument.activeElement === node) returnFocus()
          }),
        )
        return
      }
      returnFocus()
    },
    outside(event: OutsideFocus) {
      // Interact-outside defers its focus event until an animation frame.
      // Identify the restoration by its native event's relatedTarget, not a
      // microtask marker that would expire before that callback.
      const original = event.detail.originalEvent as FocusEvent
      if (
        hoverOnly &&
        restore?.part === "content" &&
        original.target === restore.target &&
        original.relatedTarget instanceof Element &&
        original.relatedTarget.matches(
          '[data-scope="menu"][data-part="content"]',
        ) &&
        root?.contains(original.relatedTarget)
      ) {
        event.preventDefault()
        return true
      }
      return false
    },
    changed(open: boolean) {
      cancel()
      if (!open) {
        if (pointerSelection && root) {
          const owner = root
          owner.ownerDocument.defaultView?.requestAnimationFrame(() => {
            if (!owner.isConnected) return
            const active = owner.ownerDocument.activeElement
            // Native pointer default may leave body focused after selection.
            // Never override another control the consumer intentionally focused.
            if (active === owner.ownerDocument.body || owner.contains(active)) {
              owner
                .querySelector<HTMLButtonElement>(
                  '[data-scope="menu"][data-part="trigger"]',
                )
                ?.focus({ preventScroll: true })
            }
          })
        }
        pointerSelection = false
        if (
          mode === "hover" &&
          hoverOnly &&
          root &&
          !root.contains(root.ownerDocument.activeElement)
        )
          restore = {
            target: root.ownerDocument.activeElement,
            part: "trigger",
          }
        else restore = undefined
        hoverOnly = false
      }
    },
    dispose() {
      cancel()
      root = null
      pointerSelection = false
      restore = undefined
    },
  }
}
