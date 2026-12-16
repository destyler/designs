import { validateAccessibleText } from "../../utils/accessible-text"
import type { CarouselItem } from "./types"

export function validateCarousel(
  label: string,
  items: readonly CarouselItem[],
) {
  validateAccessibleText(label, "Carousel", "label")
  const ids = new Set<string>()
  for (const item of items) {
    validateAccessibleText(item.id, "Carousel", "item.id")
    validateAccessibleText(item.label, "Carousel", "item.label")
    if (ids.has(item.id))
      throw new Error("Ready Carousel: item IDs must be unique.")
    ids.add(item.id)
  }
  return items
}

export function carouselPage(page: number, length: number) {
  return Math.max(0, Math.min(page, length - 1))
}

export function notifyCarouselPage(
  page: number,
  length: number,
  rootId: string,
  notify?: (page: number) => void,
) {
  if (!Number.isInteger(page) || page < 0 || page >= length) return
  // A swipe/scroll can change the slide while a link in the outgoing one owns
  // focus. Move that focus before rendering it inert; don't move control focus.
  if (typeof document !== "undefined") {
    let current = document.activeElement
    while (current?.shadowRoot?.activeElement)
      current = current.shadowRoot.activeElement
    let outgoing: Element | undefined
    for (; current; current = current.parentElement) {
      if (current.id === rootId) {
        if (
          outgoing?.getAttribute("data-index") != null &&
          Number(outgoing.getAttribute("data-index")) !== page
        ) {
          current
            .querySelector<HTMLElement>(
              `:scope > [data-part="control"] > [data-part="indicator-group"] > [data-index="${page}"]`,
            )
            ?.focus({ preventScroll: true })
          const active = (current.getRootNode() as Document | ShadowRoot)
            .activeElement
          if (
            current.hasAttribute("data-rd-motion") &&
            outgoing.contains(active)
          )
            current
              .querySelector<HTMLElement>(':scope > [data-part="item-group"]')
              ?.focus({ preventScroll: true })
        }
        break
      }
      if (current.matches('[data-scope="carousel"][data-part="item"]'))
        outgoing = current
    }
  }
  notify?.(page)
}

/** Keep the visible ordinal even when custom labels are repeated. */
export function slideLabel(item: CarouselItem, index: number, count: number) {
  return `${item.label} (${index + 1} of ${count})`
}

/** Translate two real slides, without cloning their DOM or changing snap geometry. */
const running = new WeakMap<Element, Animation[]>()

export function slideTo(
  origin: HTMLElement,
  page: number,
  target: number,
  direction: number,
) {
  const group = origin
    .closest('[data-scope="carousel"][data-part="root"]')
    ?.querySelector<HTMLElement>(':scope > [data-part="item-group"]')
  if (!group) return
  running.get(group)?.forEach((animation) => animation.cancel())
  running.delete(group)
  const view = group.ownerDocument.defaultView
  if (view?.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return
  const slide = (index: number) =>
    group.querySelector<HTMLElement>(
      ':scope > [data-part="item"][data-index="' + index + '"]',
    )
  const from = slide(page)
  const to = slide(target)
  if (!from?.animate || !to?.animate) return
  const side =
    view?.getComputedStyle(group).direction === "rtl" ? -direction : direction
  const animate = (node: HTMLElement, start: number, end: number) =>
    node.animate(
      [
        { transform: `translateX(${start}%)`, visibility: "visible" },
        { transform: `translateX(${end}%)`, visibility: "visible" },
      ],
      { duration: 400, easing: "ease-in-out", fill: "both" },
    )
  const pair = [animate(from, 0, -side * 100), animate(to, side * 100, 0)]
  running.set(group, pair)
  pair[1]!.onfinish = () => {
    if (running.get(group) !== pair) return
    pair.forEach((animation) => animation.cancel())
    running.delete(group)
  }
}

export function carouselStep(
  page: number,
  count: number,
  delta: number,
  loop: boolean,
) {
  return loop
    ? (page + delta + count) % count
    : carouselPage(page + delta, count)
}

export function carouselKey(
  event: KeyboardEvent,
  group: HTMLElement,
  count: number,
): { delta: number } | { target: number } | undefined {
  const node = event.target
  if (
    event.defaultPrevented ||
    !(node instanceof HTMLElement) ||
    !node.matches('[data-part="indicator"]') ||
    node.parentElement !== group
  )
    return
  const rtl =
    group.ownerDocument.defaultView?.getComputedStyle(group).direction === "rtl"
  if (event.key === "ArrowRight") return { delta: rtl ? -1 : 1 }
  if (event.key === "ArrowLeft") return { delta: rtl ? 1 : -1 }
  if (event.key === "Home") return { target: 0 }
  if (event.key === "End") return { target: count - 1 }
}

export function createCarouselSwipe() {
  let start: { id: number; x: number; y: number } | undefined
  return {
    down(event: PointerEvent) {
      start = undefined
      if (
        event.defaultPrevented ||
        event.pointerType !== "touch" ||
        !event.isPrimary
      )
        return
      const node = event.target
      if (
        node instanceof Element &&
        node.closest("a,button,input,select,textarea,[contenteditable]")
      )
        return
      start = { id: event.pointerId, x: event.clientX, y: event.clientY }
    },
    up(event: PointerEvent, group: HTMLElement) {
      const from = start
      start = undefined
      if (!from || from.id !== event.pointerId || event.defaultPrevented) return
      const x = event.clientX - from.x
      const y = event.clientY - from.y
      if (Math.abs(x) < 40 || Math.abs(x) <= Math.abs(y)) return
      const rtl =
        group.ownerDocument.defaultView?.getComputedStyle(group).direction ===
        "rtl"
      return (x < 0 ? 1 : -1) * (rtl ? -1 : 1)
    },
    cancel() {
      start = undefined
    },
  }
}

export const slideTrack = {
  display: "grid",
  overflow: "hidden",
  touchAction: "pan-y",
} as const

export function slideStyle(active: boolean) {
  return {
    gridArea: "1 / 1",
    visibility: active ? "visible" : "hidden",
  } as const
}

function createPointerThrottle() {
  const delay = 300
  let timer: number | undefined
  let view: Window | null | undefined
  let pending: (() => void) | undefined
  let lastCall: number | undefined
  let lastInvoke = 0
  const clear = () => {
    if (timer !== undefined) view?.clearTimeout(timer)
    timer = undefined
    pending = undefined
    lastCall = undefined
    lastInvoke = 0
    view = undefined
  }
  const mayInvoke = (now: number) =>
    lastCall === undefined ||
    now - lastCall >= delay ||
    now - lastInvoke >= delay
  const invoke = (now: number) => {
    const action = pending
    pending = undefined
    if (action) {
      lastInvoke = now
      action()
    }
  }
  const release = () => {
    if (!view) return
    const now = view.performance.now()
    if (!mayInvoke(now)) {
      timer = view.setTimeout(
        release,
        Math.min(delay - (now - lastCall!), delay - (now - lastInvoke)),
      )
      return
    }
    timer = undefined
    invoke(now)
  }
  return {
    clear,
    run(origin: HTMLElement, action: () => void) {
      const nextView = origin.ownerDocument.defaultView
      if (!nextView) {
        action()
        return
      }
      if (view !== nextView) clear()
      view = nextView
      const now = view.performance.now()
      const runNow = mayInvoke(now)
      lastCall = now
      pending = action
      if (runNow) {
        // Like upstream, a new burst after an idle gap can lead immediately,
        // even if the previous burst just delivered a trailing callback.
        if (timer !== undefined) view.clearTimeout(timer)
        timer = view.setTimeout(release, delay)
        invoke(now)
      } else if (timer === undefined) {
        timer = view.setTimeout(release, delay)
      }
    },
  }
}

export function createCarouselNavigation(options: {
  page: () => number
  count: () => number
  loop: () => boolean
  change: (page: number, automatic: boolean) => void
  resetRotation?: () => void
  throttleNavigation?: () => boolean
}) {
  const { page, count, loop, change } = options
  const arrows = createPointerThrottle()
  const indicators = createPointerThrottle()
  const swipe = createCarouselSwipe()
  const navigate = (
    origin: HTMLElement,
    target: number,
    direction?: number,
    automatic = false,
  ) => {
    const current = page()
    if (target === current || target < 0 || target >= count()) return
    slideTo(origin, current, target, direction ?? Math.sign(target - current))
    change(target, automatic)
  }
  const step = (origin: HTMLElement, delta: number, automatic = false) =>
    navigate(
      origin,
      carouselStep(page(), count(), delta, loop()),
      delta,
      automatic,
    )
  const manualStep = (origin: HTMLElement, delta: number) => {
    step(origin, delta)
    options.resetRotation?.()
  }
  const arrow = (
    event: {
      currentTarget: HTMLElement
      defaultPrevented: boolean
      detail?: number
    },
    delta: number,
  ) => {
    if (event.defaultPrevented) return
    const origin = event.currentTarget
    if (!options.throttleNavigation?.() || event.detail === 0) {
      manualStep(origin, delta)
      return
    }
    // Capture the requested index now, not a relative step after the delay.
    const requested = page() + delta
    arrows.run(origin, () => {
      if (!origin.isConnected || !options.throttleNavigation?.() || count() < 2)
        return
      const length = count()
      const target = loop()
        ? requested < 0
          ? length - 1
          : requested >= length
            ? 0
            : requested
        : carouselPage(requested, length)
      navigate(origin, target, delta)
      options.resetRotation?.()
    })
  }
  return {
    dispose: () => {
      arrows.clear()
      indicators.clear()
    },
    hover: (event: { currentTarget: HTMLElement }, target: number) => {
      const origin = event.currentTarget
      if (!options.throttleNavigation?.()) navigate(origin, target)
      else
        indicators.run(origin, () => {
          if (origin.isConnected && options.throttleNavigation?.())
            navigate(origin, target)
        })
    },
    advance: (origin: HTMLElement) => step(origin, 1, true),
    slide: (event: { currentTarget: HTMLElement }, target: number) =>
      navigate(event.currentTarget, target),
    prev: (event: Parameters<typeof arrow>[0]) => arrow(event, -1),
    next: (event: Parameters<typeof arrow>[0]) => arrow(event, 1),
    key: (event: KeyboardEvent, origin: HTMLElement) => {
      const key = carouselKey(event, origin, count())
      if (!key) return
      event.preventDefault()
      const target =
        "delta" in key
          ? carouselStep(page(), count(), key.delta, loop())
          : key.target
      navigate(origin, target, "delta" in key ? key.delta : undefined)
      options.resetRotation?.()
      origin
        .querySelector<HTMLElement>(':scope > [data-index="' + target + '"]')
        ?.focus({ preventScroll: true })
    },
    pointerDown: swipe.down,
    pointerCancel: swipe.cancel,
    pointerUp: (event: PointerEvent, origin: HTMLElement) => {
      const delta = swipe.up(event, origin)
      if (delta) manualStep(origin, delta)
    },
  }
}
