import { validateAccessibleText } from "../../utils/accessible-text.js"
import type { NavigationMenuLink, NavigationMenuItem } from "./types.js"

export function prepareNavigationMenu(
  label: string,
  items: readonly NavigationMenuItem[],
) {
  validateAccessibleText(label, "NavigationMenu", "label")
  function validateEntry(entry: NavigationMenuItem, ids: Set<string>) {
    validateAccessibleText(entry.label, "NavigationMenu", "item label")
    if (
      typeof entry.id !== "string" ||
      !entry.id ||
      /\s/.test(entry.id) ||
      ids.has(entry.id)
    ) {
      throw new Error(
        "Ready NavigationMenu: item IDs must be unique, nonempty and contain no whitespace.",
      )
    }
    ids.add(entry.id)
  }
  function validateLink(link: NavigationMenuLink) {
    if (typeof link.href !== "string" || !link.href.trim())
      throw new Error("Ready NavigationMenu: link href must be nonempty.")
    // Ignore control/space characters when detecting a scheme; leave ordinary
    // relative URLs, queries, fragments and permitted links completely intact.
    const scheme = link.href
      .replace(/[\u0000-\u0020]/g, "")
      .match(/^([a-z][a-z\d+.-]*):/i)?.[1]
      .toLowerCase()
    if (scheme && !["http", "https", "mailto", "tel"].includes(scheme)) {
      throw new Error("Ready NavigationMenu: unsupported link href scheme.")
    }
  }
  const topIds = new Set<string>()
  for (const item of items) {
    validateEntry(item, topIds)
    if ("href" in item) validateLink(item)
    else {
      if (!item.links.length)
        throw new Error(
          "Ready NavigationMenu: groups must contain at least one link.",
        )
      const linkIds = new Set<string>()
      for (const link of item.links) {
        validateEntry(link, linkIds)
        validateLink(link)
      }
    }
  }
  return items
}

type Disclosure = {
  value: string | null
  setValue: (value: string | null) => void
}

type KeyInput = Pick<
  KeyboardEvent,
  | "key"
  | "defaultPrevented"
  | "currentTarget"
  | "target"
  | "preventDefault"
  | "stopPropagation"
>

type FocusInput = Pick<FocusEvent, "currentTarget" | "relatedTarget">

type LinkInput = Pick<
  MouseEvent,
  | "button"
  | "altKey"
  | "ctrlKey"
  | "metaKey"
  | "shiftKey"
  | "defaultPrevented"
  | "currentTarget"
>

/** Escape closes a disclosure and takes focus out of the panel before it is hidden. */
export function navigationEscape(event: KeyInput, api: Disclosure) {
  if (event.key !== "Escape" || event.defaultPrevented || api.value == null)
    return
  event.preventDefault()
  event.stopPropagation()
  restoreNavigationFocus(event.target, api.value)
  api.setValue(null)
}

/** Let arrow/Home/End on real links retain browser behavior, not trigger roving. */
export function navigationLinkKeys(event: KeyInput) {
  if (
    ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(
      event.key,
    )
  )
    event.stopPropagation()
}

/** Tab can leave the nav naturally; closing never steals outside focus. */
export function navigationFocusOut(event: FocusInput, api: Disclosure) {
  if (!api.value || !(event.currentTarget instanceof HTMLElement)) return
  const list = event.currentTarget
  if (event.relatedTarget instanceof Node) {
    if (!list.contains(event.relatedTarget)) api.setValue(null)
    return
  }
  // A null relatedTarget can be a browser focus transition. Recheck after it settles.
  queueMicrotask(() => {
    if (list.isConnected && !list.contains(list.ownerDocument.activeElement))
      api.setValue(null)
  })
}

export function navigationLinkClick(
  event: LinkInput,
  api: Disclosure,
  select?: () => void,
) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.altKey ||
    event.ctrlKey ||
    event.metaKey ||
    event.shiftKey
  )
    return
  if (api.value != null) {
    restoreNavigationFocus(event.currentTarget, api.value)
    api.setValue(null)
  }
  select?.()
  // Do not prevent the browser's Space/Enter/click/modified-link behavior.
}

function restoreNavigationFocus(origin: EventTarget | null, value: string) {
  if (!(origin instanceof Element)) return
  const panel = origin.closest(
    '[data-scope="navigation-menu"][data-part="content"]',
  )
  if (!panel || !panel.contains(panel.ownerDocument.activeElement)) return
  const list = panel.closest('[data-scope="navigation-menu"][data-part="list"]')
  const trigger = Array.from(
    list?.querySelectorAll<HTMLButtonElement>(
      '[data-scope="navigation-menu"][data-part="trigger"]',
    ) ?? [],
  ).find(
    (candidate) => candidate.dataset.value === value && !candidate.disabled,
  )
  trigger?.focus({ preventScroll: true })
}

/** Enter a horizontal disclosure with Down/Up without toggling an open panel. */
export function navigationTriggerDirection(event: KeyInput, api: Disclosure) {
  if (
    event.defaultPrevented ||
    (event.key !== "ArrowDown" && event.key !== "ArrowUp")
  )
    return
  const trigger = event.target
  if (
    !(trigger instanceof HTMLButtonElement) ||
    trigger.disabled ||
    !trigger.matches('[data-scope="navigation-menu"][data-part="trigger"]')
  )
    return
  const id = trigger.dataset.value
  if (!id) return
  event.preventDefault()
  event.stopPropagation()
  if (api.value !== id) api.setValue(id)
  trigger.ownerDocument.defaultView?.requestAnimationFrame(() => {
    if (
      trigger.getAttribute("aria-expanded") !== "true" ||
      !trigger.matches(":focus")
    )
      return
    const panelId = trigger.getAttribute("aria-controls")
    const links =
      panelId &&
      (trigger.getRootNode() as Document | ShadowRoot)
        .getElementById(panelId)
        ?.querySelectorAll<HTMLAnchorElement>("a[href]")
    if (!links || !links.length) return
    links[event.key === "ArrowDown" ? 0 : links.length - 1]?.focus({
      preventScroll: true,
    })
  })
}

export function navigationActiveLinks(items: readonly NavigationMenuItem[]) {
  return items.flatMap((item) => ("href" in item ? [item] : item.links))
}

/** Only opt-in active selection requires globally unique leaf IDs. */
export function navigationActiveTracking(
  items: readonly NavigationMenuItem[],
  activeId: string | null | undefined,
  defaultActiveId: string | null | undefined,
) {
  const enabled = activeId !== undefined || defaultActiveId !== undefined
  if (enabled) {
    const ids = navigationActiveLinks(items).map((link) => link.id)
    if (new Set(ids).size !== ids.length)
      throw new Error(
        "Ready NavigationMenu: active selection requires unique link IDs.",
      )
  }
  return enabled
}

export function initialNavigationActive(
  items: readonly NavigationMenuItem[],
  defaultActiveId: string | null | undefined,
) {
  return defaultActiveId !== undefined
    ? defaultActiveId
    : (navigationActiveLinks(items).find((link) => link.current)?.id ?? null)
}

export function navigationLinkCurrent(
  link: NavigationMenuLink,
  tracking: boolean,
  current: string | null,
) {
  return (tracking ? link.id === current : link.current)
    ? ("page" as const)
    : undefined
}

type HoverPointer = Pick<
  PointerEvent,
  "target" | "relatedTarget" | "currentTarget" | "pointerType"
>
type HoverClick = Pick<MouseEvent, "target" | "detail" | "preventDefault"> & {
  pointerType?: string
}

/** Horizontal disclosure hover with cancellable 300ms intent, matching the reference interaction. */
export function createNavigationHoverIntent() {
  let hover = false
  let timer: ReturnType<typeof setTimeout> | undefined
  let pointerType = ""
  function cancel() {
    if (timer !== undefined) clearTimeout(timer)
    timer = undefined
  }
  function group(root: Element, target: EventTarget | null) {
    if (!(target instanceof Element) || !root.contains(target)) return undefined
    const element = target.closest<HTMLElement>(
      '[data-scope="navigation-menu"][data-part="trigger"],[data-scope="navigation-menu"][data-part="content"]',
    )
    if (
      !element ||
      !root.contains(element) ||
      element.hasAttribute("data-disabled") ||
      element.matches(":disabled")
    )
      return undefined
    return element.dataset.value
  }
  function close(root: HTMLElement, api: Disclosure) {
    cancel()
    if (api.value === null) return
    timer = setTimeout(() => {
      if (
        hover &&
        root.isConnected &&
        !root.contains(root.ownerDocument.activeElement)
      )
        api.setValue(null)
    }, 300)
  }
  return {
    mode(next: "click" | "hover" | undefined) {
      hover = next === "hover"
      cancel()
    },
    over(event: HoverPointer, api: Disclosure) {
      if (
        !hover ||
        event.pointerType !== "mouse" ||
        !(event.currentTarget instanceof HTMLElement)
      )
        return
      const root = event.currentTarget
      const next = group(root, event.target)
      if (next === group(root, event.relatedTarget)) return
      cancel()
      if (!next) {
        close(root, api)
        return
      }
      if (api.value === next) return
      timer = setTimeout(() => {
        if (!hover || !root.isConnected) return
        // Never hide a different disclosure under a keyboard-focused link.
        const focused = root.ownerDocument.activeElement
        const focusedPanel = focused?.closest<HTMLElement>(
          '[data-scope="navigation-menu"][data-part="content"]',
        )
        if (
          focusedPanel &&
          root.contains(focusedPanel) &&
          focusedPanel.dataset.value !== next
        )
          return
        api.setValue(next)
      }, 300)
    },
    out(event: HoverPointer, api: Disclosure) {
      if (
        !hover ||
        event.pointerType !== "mouse" ||
        !(event.currentTarget instanceof HTMLElement)
      )
        return
      const root = event.currentTarget
      const previous = group(root, event.target)
      if (!previous || previous === group(root, event.relatedTarget)) return
      close(root, api)
    },
    pointerDown(event: Pick<PointerEvent, "pointerType">) {
      pointerType = event.pointerType
    },
    click(event: HoverClick) {
      if (!hover) return
      if (
        event.detail > 0 &&
        (event.pointerType || pointerType) === "mouse" &&
        event.target instanceof Element &&
        event.target.closest(
          '[data-scope="navigation-menu"][data-part="trigger"]',
        )
      ) {
        event.preventDefault()
        return
      }
      cancel()
    },
    keyboard: cancel,
    changed: cancel,
    dispose: cancel,
  }
}
