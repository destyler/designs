import { validateAccessibleText } from "../../utils/accessible-text.js"
import type { ToastMessage, ToastController } from "./types.js"

const MAX_VISIBLE = 3

const controllers = new WeakMap<ToastController, { host?: ToastHost }>()

const mountedHosts = new WeakMap<Document, HTMLElement>()

type ToastOptions = ReturnType<typeof readyToastOptions>

type ToastHost = {
  create: (options: ToastOptions) => string | undefined
  dismiss: (id: string) => void
  isVisible: (id: string) => boolean
  getCount: () => number
  pause: () => void
  resume: () => void
}

function readyToastOptions({
  title,
  description,
  tone,
  duration = 6000,
}: ToastMessage) {
  validateAccessibleText(title, "Toast", "title")
  if (description !== undefined)
    validateAccessibleText(description, "Toast", "description")
  if (tone !== undefined && tone !== "info" && tone !== "success")
    throw new Error("Ready Toast: tone must be info or success.")
  if (!Number.isSafeInteger(duration) || duration < 1000 || duration > 30_000) {
    throw new RangeError(
      "Ready Toast: duration must be a whole number from 1000 to 30000 milliseconds.",
    )
  }
  // Text metadata works across React/Vue/Solid nodes and Svelte Snippet types.
  return { type: tone ?? "info", duration, meta: { title, description, tone } }
}

export function createToastController(): ToastController {
  const binding: { host?: ToastHost } = {}
  const controller: ToastController = {
    show(message) {
      const options = readyToastOptions(message)
      const host = binding.host
      if (!host || host.getCount() >= MAX_VISIBLE) return undefined
      const id = host.create(options)
      return id && host.isVisible(id) ? id : undefined
    },
    dismiss(id) {
      if (typeof id === "string" && id && binding.host?.isVisible(id))
        binding.host.dismiss(id)
    },
  }
  controllers.set(controller, binding)
  return Object.freeze(controller)
}

export const readyToastGroup = {
  placement: "bottom-end" as const,
  max: MAX_VISIBLE,
  gap: 14,
  removeDelay: 300,
  pauseOnPageIdle: true,
  // v0.0.5 hard-wires a document listener; [] matches every event, so use a
  // sentinel that no native KeyboardEvent.code can produce instead.
  hotkey: ["ReadyToastNoDocumentShortcut"],
}

export function bindToastHost(
  controller: ToastController,
  host: ToastHost,
  element: HTMLElement,
) {
  const binding = controllers.get(controller)
  if (!binding)
    throw new Error(
      "Ready Toast: use createToastController() for the controller.",
    )
  const doc = element.ownerDocument
  if (mountedHosts.has(doc) || binding.host) {
    throw new Error(
      "Ready Toast: mount one host per document and bind a controller to one host.",
    )
  }
  mountedHosts.set(doc, element)
  binding.host = host
  let previousFocus: HTMLElement | undefined
  // Keep Kit's measured stack geometry; the Nova preset can collapse only
  // its presentation. Expand on hover, keyboard focus or touch, never hide
  // a focused notification or interfere with the controller's timer.
  let pointerInside = false
  let touchExpanded = false
  let focusInside = false
  const syncExpanded = () => {
    const region = element.querySelector(
      '[data-scope="toast"][data-part="group"]',
    )
    region?.toggleAttribute(
      "data-rd-toast-expanded",
      pointerInside || touchExpanded || focusInside,
    )
  }
  const pointerOver = (event: PointerEvent) => {
    if (event.pointerType === "touch") return
    pointerInside = true
    syncExpanded()
  }
  const pointerOut = (event: PointerEvent) => {
    if (
      event.relatedTarget instanceof Node &&
      element.contains(event.relatedTarget)
    )
      return
    pointerInside = false
    syncExpanded()
  }
  const pointerDown = (event: PointerEvent) => {
    if (event.pointerType !== "touch") return
    touchExpanded =
      event.target instanceof Node && element.contains(event.target)
    syncExpanded()
  }
  const focusIn = (event: FocusEvent) => {
    // Avoid the primitive group's blur behavior moving focus back on ordinary Tab.
    event.stopPropagation()
    focusInside = true
    syncExpanded()
    if (
      event.relatedTarget instanceof HTMLElement &&
      !element.contains(event.relatedTarget)
    ) {
      previousFocus = event.relatedTarget
    }
    host.pause()
  }
  const focusOut = (event: FocusEvent) => {
    event.stopPropagation()
    if (
      event.relatedTarget instanceof Node &&
      element.contains(event.relatedTarget)
    )
      return
    focusInside = false
    syncExpanded()
    if (doc.visibilityState !== "hidden") host.resume()
  }
  const dismissFocus = (event: MouseEvent | KeyboardEvent) => {
    if (!(event.target instanceof Element) || event.defaultPrevented) return
    const isClose =
      "key" in event
        ? event.key === "Escape" && !event.isComposing
        : !!event.target.closest(
            '[data-scope="toast"][data-part="close-trigger"]',
          )
    if (!isClose) return
    const notice = event.target.closest(
      '[data-scope="toast"][data-part="root"]',
    )
    const restore = previousFocus
    if (!notice?.contains(doc.activeElement) || !restore?.isConnected) return
    queueMicrotask(() => {
      if (
        (notice.contains(doc.activeElement) ||
          doc.activeElement === doc.body) &&
        restore.isConnected
      ) {
        restore.focus({ preventScroll: true })
      }
    })
  }
  // Measure layout sizes rather than translated paint bounds. The rendering
  // recipe can use the overflow state to offer a scrollable stack; no
  // notification is dismissed or hidden just because the viewport is short.
  const view = doc.defaultView
  const regionSelector = '[data-scope="toast"][data-part="group"]'
  const rootSelector = '[data-scope="toast"][data-part="root"]'
  const measured = new Set<HTMLElement>()
  let frame: number | undefined
  const measureStack = () => {
    frame = undefined
    const region = element.querySelector<HTMLElement>(regionSelector)
    if (!region || !view) return
    const roots = [...region.querySelectorAll<HTMLElement>(rootSelector)]
    // A classical scrollbar occupies layout space, unlike an overlay
    // scrollbar. Expose its actual gutter so a recipe can preserve the
    // normal card width and inline-end alignment in either environment.
    const scrollbar = Math.max(0, region.offsetWidth - region.clientWidth)
    const gutter = `${scrollbar}px`
    if (region.style.getPropertyValue("--rd-toast-scrollbar-width") !== gutter)
      region.style.setProperty("--rd-toast-scrollbar-width", gutter)
    const style = view.getComputedStyle(region)
    const rowGap = Number.parseFloat(style.rowGap)
    const gap = Number.isFinite(rowGap) ? rowGap : readyToastGroup.gap
    const bottom = Number.parseFloat(style.bottom) || 0
    const top =
      Number.parseFloat(style.getPropertyValue("--rd-toast-stack-top-inset")) ||
      0
    const required =
      roots.reduce((height, root) => height + root.offsetHeight, 0) +
      Math.max(0, roots.length - 1) * gap
    const available = Math.max(0, view.innerHeight - bottom - top)
    const overflow = roots.length > 0 && required > available + 0.5
    if (region.hasAttribute("data-rd-toast-overflow") !== overflow) {
      region.toggleAttribute("data-rd-toast-overflow", overflow)
      // The scrollbar only exists after the overflow recipe takes effect.
      scheduleMeasure()
    }
  }
  const scheduleMeasure = () => {
    if (view && frame === undefined)
      frame = view.requestAnimationFrame(measureStack)
  }
  const resizeObserver =
    typeof ResizeObserver === "undefined"
      ? undefined
      : new ResizeObserver(scheduleMeasure)
  const syncMeasuredRoots = () => {
    const next = new Set(element.querySelectorAll<HTMLElement>(rootSelector))
    for (const root of measured) {
      if (!next.has(root)) {
        resizeObserver?.unobserve(root)
        measured.delete(root)
      }
    }
    for (const root of next) {
      if (!measured.has(root)) {
        resizeObserver?.observe(root)
        measured.add(root)
      }
    }
    scheduleMeasure()
  }
  const observer = new MutationObserver(() => {
    syncMeasuredRoots()
    if (element.querySelector(rootSelector)) return
    pointerInside = false
    touchExpanded = false
    focusInside = false
    syncExpanded()
  })
  observer.observe(element, { childList: true, subtree: true })
  syncMeasuredRoots()
  view?.addEventListener("resize", scheduleMeasure)
  element.addEventListener("pointerover", pointerOver, true)
  element.addEventListener("pointerout", pointerOut, true)
  doc.addEventListener("pointerdown", pointerDown, true)
  element.addEventListener("focusin", focusIn, true)
  element.addEventListener("focusout", focusOut, true)
  element.addEventListener("click", dismissFocus, true)
  element.addEventListener("keydown", dismissFocus, true)
  return () => {
    delete binding.host
    if (mountedHosts.get(doc) === element) mountedHosts.delete(doc)
    observer.disconnect()
    resizeObserver?.disconnect()
    if (frame !== undefined) view?.cancelAnimationFrame(frame)
    view?.removeEventListener("resize", scheduleMeasure)
    const region = element.querySelector<HTMLElement>(regionSelector)
    region?.removeAttribute("data-rd-toast-overflow")
    region?.style.removeProperty("--rd-toast-scrollbar-width")
    element.removeEventListener("pointerover", pointerOver, true)
    element.removeEventListener("pointerout", pointerOut, true)
    doc.removeEventListener("pointerdown", pointerDown, true)
    element.removeEventListener("focusin", focusIn, true)
    element.removeEventListener("focusout", focusOut, true)
    element.removeEventListener("click", dismissFocus, true)
    element.removeEventListener("keydown", dismissFocus, true)
  }
}

export function toastMessageView(
  id?: string,
  metadata?: Record<string, unknown>,
) {
  const title = typeof metadata?.title === "string" ? metadata.title : ""
  const description =
    typeof metadata?.description === "string" ? metadata.description : undefined
  return {
    title,
    description,
    tone:
      metadata?.tone === "success" || metadata?.tone === "info"
        ? metadata.tone
        : undefined,
    titleId: `toast:${id}:title`,
    descriptionId: description ? `toast:${id}:description` : undefined,
    closeLabel: `Dismiss ${title}`,
  }
}
